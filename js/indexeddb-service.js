/**
 * IndexedDB存储服务
 * 使用Dexie.js简化操作
 */

// 创建数据库实例
const db = new Dexie('ChildrenLiteracyDB');

// 定义数据库schema
db.version(1).stores({
    history: '++id, theme, createTime, title',  // 历史记录表
    config: 'key, value'                        // 配置表
});

/**
 * IndexedDB服务类
 */
class IndexedDBService {
    /**
     * 保存生成历史记录
     * @param {Object} record - 记录对象
     * @returns {Promise<number>} 记录ID
     */
    static async saveHistory(record) {
        try {
            const id = await db.history.add({
                ...record,
                createTime: Date.now()
            });
            console.log('历史记录保存成功, ID:', id);
            return id;
        } catch (error) {
            console.error('保存历史记录失败:', error);
            throw new Error('保存历史记录失败');
        }
    }

    /**
     * 获取历史记录列表（按时间倒序）
     * @param {number} limit - 限制数量
     * @returns {Promise<Array>} 历史记录数组
     */
    static async getHistory(limit = 50) {
        try {
            const records = await db.history
                .orderBy('createTime')
                .reverse()
                .limit(limit)
                .toArray();

            console.log(`获取到 ${records.length} 条历史记录`);
            return records;
        } catch (error) {
            console.error('获取历史记录失败:', error);
            throw new Error('获取历史记录失败');
        }
    }

    /**
     * 根据ID获取单条历史记录
     * @param {number} id - 记录ID
     * @returns {Promise<Object|null>} 记录对象
     */
    static async getHistoryById(id) {
        try {
            const record = await db.history.get(id);
            return record || null;
        } catch (error) {
            console.error('获取历史记录失败:', error);
            return null;
        }
    }

    /**
     * 删除单条历史记录
     * @param {number} id - 记录ID
     * @returns {Promise<boolean>} 是否成功
     */
    static async deleteHistory(id) {
        try {
            await db.history.delete(id);
            console.log('历史记录删除成功, ID:', id);
            return true;
        } catch (error) {
            console.error('删除历史记录失败:', error);
            throw new Error('删除历史记录失败');
        }
    }

    /**
     * 清空所有历史记录
     * @returns {Promise<boolean>} 是否成功
     */
    static async clearAllHistory() {
        try {
            await db.history.clear();
            console.log('所有历史记录已清空');
            return true;
        } catch (error) {
            console.error('清空历史记录失败:', error);
            throw new Error('清空历史记录失败');
        }
    }

    /**
     * 获取历史记录总数
     * @returns {Promise<number>} 总数
     */
    static async getHistoryCount() {
        try {
            const count = await db.history.count();
            return count;
        } catch (error) {
            console.error('获取历史记录总数失败:', error);
            return 0;
        }
    }

    /**
     * 保存配置项
     * @param {string} key - 配置键
     * @param {any} value - 配置值
     * @returns {Promise<boolean>} 是否成功
     */
    static async saveConfig(key, value) {
        try {
            await db.config.put({ key, value });
            console.log('配置保存成功:', key);
            return true;
        } catch (error) {
            console.error('保存配置失败:', error);
            throw new Error('保存配置失败');
        }
    }

    /**
     * 获取配置项
     * @param {string} key - 配置键
     * @returns {Promise<any>} 配置值，不存在返回null
     */
    static async getConfig(key) {
        try {
            const item = await db.config.get(key);
            return item ? item.value : null;
        } catch (error) {
            console.error('获取配置失败:', error);
            return null;
        }
    }

    /**
     * 删除配置项
     * @param {string} key - 配置键
     * @returns {Promise<boolean>} 是否成功
     */
    static async deleteConfig(key) {
        try {
            await db.config.delete(key);
            console.log('配置删除成功:', key);
            return true;
        } catch (error) {
            console.error('删除配置失败:', error);
            return false;
        }
    }

    /**
     * 保存Nano Banana Pro API Key（加密）
     * @param {string} apiKey - API Key
     * @returns {Promise<boolean>} 是否成功
     */
    static async saveNanoBananaApiKey(apiKey) {
        if (!window.Utils) {
            console.error('Utils未加载');
            return false;
        }
        const encrypted = window.Utils.encryptApiKey(apiKey);
        return await this.saveConfig('nano_banana_api_key', encrypted);
    }

    /**
     * 获取Nano Banana Pro API Key（解密）
     * @returns {Promise<string|null>} API Key
     */
    static async getNanoBananaApiKey() {
        if (!window.Utils) {
            console.error('Utils未加载');
            return null;
        }
        const encrypted = await this.getConfig('nano_banana_api_key');
        return encrypted ? window.Utils.decryptApiKey(encrypted) : null;
    }

    /**
     * 保存OpenAI API Key（用于词汇生成）
     * @param {string} apiKey - API Key
     * @returns {Promise<boolean>} 是否成功
     */
    static async saveOpenAIApiKey(apiKey) {
        if (!window.Utils) {
            console.error('Utils未加载');
            return false;
        }
        const encrypted = window.Utils.encryptApiKey(apiKey);
        return await this.saveConfig('openai_api_key', encrypted);
    }

    /**
     * 获取OpenAI API Key（解密）
     * @returns {Promise<string|null>} API Key
     */
    static async getOpenAIApiKey() {
        if (!window.Utils) {
            console.error('Utils未加载');
            return null;
        }
        const encrypted = await this.getConfig('openai_api_key');
        return encrypted ? window.Utils.decryptApiKey(encrypted) : null;
    }

    /**
     * 导出所有数据为JSON
     * @returns {Promise<string>} JSON字符串
     */
    static async exportData() {
        try {
            const history = await db.history.toArray();
            const data = {
                version: '1.0',
                exportTime: new Date().toISOString(),
                history: history
            };
            return JSON.stringify(data, null, 2);
        } catch (error) {
            console.error('导出数据失败:', error);
            throw new Error('导出数据失败');
        }
    }

    /**
     * 从JSON导入数据
     * @param {string} jsonString - JSON字符串
     * @returns {Promise<boolean>} 是否成功
     */
    static async importData(jsonString) {
        try {
            const data = JSON.parse(jsonString);

            if (!data.history || !Array.isArray(data.history)) {
                throw new Error('无效的数据格式');
            }

            // 清空现有数据
            await db.history.clear();

            // 导入新数据
            await db.history.bulkAdd(data.history);

            console.log(`成功导入 ${data.history.length} 条记录`);
            return true;
        } catch (error) {
            console.error('导入数据失败:', error);
            throw new Error('导入数据失败');
        }
    }
}

// 将服务暴露到全局作用域
window.IndexedDBService = IndexedDBService;
