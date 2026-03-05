/**
 * 主应用逻辑
 * 协调所有模块，控制整体流程
 */

class App {
    constructor() {
        this.currentRecord = null;  // 当前生成的记录
        this.isGenerating = false;  // 是否正在生成
        this.init();
    }

    /**
     * 初始化应用
     */
    async init() {
        console.log('应用初始化...');

        // 绑定事件
        this.bindEvents();

        // 加载历史记录
        await this.loadHistory();

        console.log('应用初始化完成');
    }

    /**
     * 绑定所有事件
     */
    bindEvents() {
        // 表单提交
        const form = document.getElementById('generateForm');
        form.addEventListener('submit', (e) => this.handleGenerate(e));

        // 配置按钮
        const configBtn = document.getElementById('configBtn');
        configBtn.addEventListener('click', () => this.openConfigModal());

        // 模态框关闭
        const closeModalsBtns = [
            'closeModalBtn',
            'cancelConfigBtn',
            'closeImageModalBtn'
        ];
        closeModalsBtns.forEach(id => {
            const btn = document.getElementById(id);
            if (btn) {
                btn.addEventListener('click', () => this.closeModals());
            }
        });

        // 点击模态框外部关闭
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModals();
                }
            });
        });

        // 保存配置
        const saveConfigBtn = document.getElementById('saveConfigBtn');
        saveConfigBtn.addEventListener('click', () => this.saveConfig());

        // 查看结果按钮
        const viewResultBtn = document.getElementById('viewResultBtn');
        viewResultBtn.addEventListener('click', () => this.viewResult());

        // 下载按钮
        const downloadBtn = document.getElementById('downloadBtn');
        downloadBtn.addEventListener('click', () => this.downloadResult());

        // 清空全部按钮
        const clearAllBtn = document.getElementById('clearAllBtn');
        clearAllBtn.addEventListener('click', () => this.clearAllHistory());

        // Toast关闭按钮
        const closeToastBtn = document.getElementById('closeToastBtn');
        closeToastBtn.addEventListener('click', () => window.Utils.closeToast());
    }

    /**
     * 处理生成操作
     */
    async handleGenerate(event) {
        event.preventDefault();

        if (this.isGenerating) {
            window.Utils.showToast('正在生成中，请稍候...', 'info');
            return;
        }

        try {
            this.isGenerating = true;

            // 获取用户输入
            const theme = document.getElementById('themeInput').value.trim();
            const title = document.getElementById('titleInput').value.trim();

            // 验证输入
            if (!window.Utils.isValidTheme(theme)) {
                window.Utils.showToast('请输入有效的主题（至少2个字符）', 'error');
                return;
            }
            if (!window.Utils.isValidTitle(title)) {
                window.Utils.showToast('请输入有效的标题（至少2个字符）', 'error');
                return;
            }

            // 获取API Key
            const nanoBananaKey = await window.IndexedDBService.getNanoBananaApiKey();
            if (!nanoBananaKey) {
                window.Utils.showToast('请先配置Nano Banana Pro API Key', 'error');
                this.openConfigModal();
                return;
            }

            const openaiKey = await window.IndexedDBService.getOpenAIApiKey();

            // 设置按钮状态
            const generateBtn = document.getElementById('generateBtn');
            window.Utils.setButtonLoading(generateBtn, true, '⏳ 生成中...');

            // 显示进度区
            window.Utils.showElement('#progressSection');

            // 重置进度步骤
            this.resetProgress();

            // ===== 步骤1: 生成词汇 =====
            window.Utils.updateProgressStep('step1', 'waiting', 'AI正在根据主题生成15-20个词汇...');

            let words;
            try {
                words = await window.AiWordsGenerator.generateWords(theme, title, openaiKey);
                console.log('生成词汇成功:', words.length, '个');

                if (words.length < 10) {
                    throw new Error('生成的词汇数量不足，请重试');
                }

                window.Utils.updateProgressStep('step1', 'success', `成功生成 ${words.length} 个词汇`);
            } catch (error) {
                window.Utils.updateProgressStep('step1', 'error', error.message);
                throw error;
            }

            // ===== 步骤2: 构建提示词并生成图片 =====
            window.Utils.updateProgressStep('step2', 'waiting', '正在生成图片，请耐心等待...');

            // 构建完整提示词
            const prompt = window.AiWordsGenerator.buildPrompt(theme, title, words);
            console.log('提示词长度:', prompt.length);

            let imageResult;
            try {
                // 调用API生成图片
                imageResult = await window.NanoBananaApiService.generateImage(prompt, nanoBananaKey, {
                    onProgress: (attempts, result) => {
                        // 更新轮询次数
                        const pollCount = document.getElementById('pollCount');
                        if (pollCount) {
                            pollCount.textContent = attempts;
                        }
                    }
                });

                console.log('图片生成成功:', imageResult);

                if (!imageResult.imageUrl) {
                    throw new Error('未获取到图片URL');
                }

                window.Utils.updateProgressStep('step2', 'success', `图片生成成功 (耗时: ${Math.round(imageResult.costTime / 1000)}秒)`);
            } catch (error) {
                window.Utils.updateProgressStep('step2', 'error', error.message);
                throw error;
            }

            // ===== 步骤3: 保存到数据库 =====
            window.Utils.updateProgressStep('step3', 'waiting', '正在保存...');

            try {
                const record = {
                    theme: theme,
                    title: title,
                    words: words,
                    prompt: prompt,
                    imageUrl: imageResult.imageUrl,
                    taskId: imageResult.taskId,
                    completeTime: Date.now()
                };

                const id = await window.IndexedDBService.saveHistory(record);
                console.log('保存成功, ID:', id);

                this.currentRecord = { ...record, id };

                window.Utils.updateProgressStep('step3', 'success', '生成完成！');

                // 显示结果按钮
                window.Utils.showElement('#viewResultBtn');
                window.Utils.showElement('#downloadBtn');

                window.Utils.showToast('🎉 生成成功！', 'success');

            } catch (error) {
                window.Utils.updateProgressStep('step3', 'error', error.message);
                throw error;
            }

            // 重新加载历史记录
            await this.loadHistory();

        } catch (error) {
            console.error('生成失败:', error);
            window.Utils.handleApiError(error, '生成失败，请重试');
        } finally {
            this.isGenerating = false;

            // 恢复按钮状态
            const generateBtn = document.getElementById('generateBtn');
            window.Utils.setButtonLoading(generateBtn, false);
        }
    }

    /**
     * 加载历史记录
     */
    async loadHistory() {
        try {
            const history = await window.IndexedDBService.getHistory();
            this.renderHistory(history);
        } catch (error) {
            console.error('加载历史记录失败:', error);
        }
    }

    /**
     * 渲染历史记录
     */
    renderHistory(history) {
        const grid = document.getElementById('historyGrid');
        const countEl = document.getElementById('historyCount');
        const clearAllBtn = document.getElementById('clearAllBtn');

        // 更新计数
        countEl.textContent = `(${history.length})`;

        // 显示/隐藏清空按钮
        if (history.length > 0) {
            clearAllBtn.classList.remove('hidden');
        } else {
            clearAllBtn.classList.add('hidden');
        }

        // 清空现有内容
        grid.innerHTML = '';

        // 如果没有历史记录
        if (history.length === 0) {
            grid.innerHTML = '<p class="empty-state">暂无历史记录，快去创建第一个小报吧！</p>';
            return;
        }

        // 渲染历史记录卡片
        history.forEach(record => {
            const card = this.createHistoryCard(record);
            grid.appendChild(card);
        });
    }

    /**
     * 创建历史记录卡片
     */
    createHistoryCard(record) {
        const card = document.createElement('div');
        card.className = 'history-card';
        card.dataset.id = record.id;

        const imageUrl = record.imageUrl || '';
        const theme = record.theme || '';
        const title = record.title || '';
        const time = window.Utils.formatRelativeTime(record.createTime);

        card.innerHTML = `
            <div class="card-image">
                ${imageUrl ? `<img src="${imageUrl}" alt="${title}" loading="lazy">` : '<div style="font-size: 3rem;">📄</div>'}
                <div class="card-overlay">
                    <button class="btn-sm" onclick="app.viewHistoryById(${record.id})">🔍 查看</button>
                    <button class="btn-sm" onclick="app.downloadById(${record.id})">⬇️ 下载</button>
                    <button class="btn-sm btn-danger" onclick="app.deleteById(${record.id})">🗑️ 删除</button>
                </div>
            </div>
            <div class="card-info">
                <h4>${this.escapeHtml(title)}</h4>
                <p class="theme">主题: ${this.escapeHtml(theme)}</p>
                <p class="date">${time}</p>
            </div>
        `;

        return card;
    }

    /**
     * 查看当前生成结果
     */
    viewResult() {
        if (!this.currentRecord) {
            window.Utils.showToast('没有可查看的结果', 'info');
            return;
        }
        this.openImageModal(this.currentRecord);
    }

    /**
     * 下载当前生成结果
     */
    downloadResult() {
        if (!this.currentRecord) {
            window.Utils.showToast('没有可下载的结果', 'info');
            return;
        }
        const filename = `${this.currentRecord.title}_${this.currentRecord.theme}.png`;
        window.Utils.downloadImage(this.currentRecord.imageUrl, filename);
    }

    /**
     * 根据ID查看历史记录
     */
    viewHistoryById(id) {
        window.IndexedDBService.getHistoryById(id).then(record => {
            if (record) {
                this.openImageModal(record);
            } else {
                window.Utils.showToast('记录不存在', 'error');
            }
        });
    }

    /**
     * 根据ID下载
     */
    downloadById(id) {
        window.IndexedDBService.getHistoryById(id).then(record => {
            if (record) {
                const filename = `${record.title}_${record.theme}.png`;
                window.Utils.downloadImage(record.imageUrl, filename);
            } else {
                window.Utils.showToast('记录不存在', 'error');
            }
        });
    }

    /**
     * 根据ID删除
     */
    async deleteById(id) {
        if (!confirm('确定要删除这条记录吗？')) {
            return;
        }

        try {
            await window.IndexedDBService.deleteHistory(id);
            window.Utils.showToast('删除成功', 'success');
            await this.loadHistory();
        } catch (error) {
            window.Utils.handleApiError(error, '删除失败');
        }
    }

    /**
     * 清空所有历史记录
     */
    async clearAllHistory() {
        if (!confirm('确定要清空所有历史记录吗？此操作不可恢复！')) {
            return;
        }

        try {
            await window.IndexedDBService.clearAllHistory();
            window.Utils.showToast('清空成功', 'success');
            await this.loadHistory();
        } catch (error) {
            window.Utils.handleApiError(error, '清空失败');
        }
    }

    /**
     * 打开图片预览模态框
     */
    openImageModal(record) {
        const modal = document.getElementById('imageModal');
        const title = document.getElementById('imageModalTitle');
        const image = document.getElementById('previewImage');
        const info = document.getElementById('imageInfo');

        title.textContent = record.title;
        image.src = record.imageUrl;

        info.innerHTML = `
            <p><strong>主题：</strong>${this.escapeHtml(record.theme)}</p>
            <p><strong>标题：</strong>${this.escapeHtml(record.title)}</p>
            <p><strong>词汇数量：</strong>${record.words ? record.words.length : 0} 个</p>
            <p><strong>生成时间：</strong>${window.Utils.formatDateTime(record.createTime || record.completeTime)}</p>
            <p><strong>任务ID：</strong>${record.taskId || 'N/A'}</p>
        `;

        modal.classList.remove('hidden');
    }

    /**
     * 打开配置模态框
     */
    async openConfigModal() {
        const modal = document.getElementById('configModal');
        const nanoBananaInput = document.getElementById('nanoBananaKey');
        const openaiInput = document.getElementById('openaiKey');

        // 加载已保存的API Key
        const nanoBananaKey = await window.IndexedDBService.getNanoBananaApiKey();
        const openaiKey = await window.IndexedDBService.getOpenAIApiKey();

        nanoBananaInput.value = nanoBananaKey || '';
        openaiInput.value = openaiKey || '';

        modal.classList.remove('hidden');
    }

    /**
     * 保存配置
     */
    async saveConfig() {
        const nanoBananaKey = document.getElementById('nanoBananaKey').value.trim();
        const openaiKey = document.getElementById('openaiKey').value.trim();

        try {
            // 验证Nano Banana Pro API Key
            if (nanoBananaKey) {
                if (!window.Utils.isValidApiKey(nanoBananaKey)) {
                    window.Utils.showToast('Nano Banana Pro API Key格式不正确', 'error');
                    return;
                }
                await window.IndexedDBService.saveNanoBananaApiKey(nanoBananaKey);
            }

            // 保存OpenAI API Key（可选）
            if (openaiKey) {
                if (!window.Utils.isValidApiKey(openaiKey)) {
                    window.Utils.showToast('OpenAI API Key格式不正确', 'error');
                    return;
                }
                await window.IndexedDBService.saveOpenAIApiKey(openaiKey);
            }

            window.Utils.showToast('配置保存成功', 'success');
            this.closeModals();

        } catch (error) {
            console.error('保存配置失败:', error);
            window.Utils.handleApiError(error, '保存配置失败');
        }
    }

    /**
     * 关闭所有模态框
     */
    closeModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.add('hidden');
        });
    }

    /**
     * 重置进度步骤
     */
    resetProgress() {
        window.Utils.updateProgressStep('step1', 'waiting', 'AI正在根据主题生成15-20个词汇...');
        window.Utils.updateProgressStep('step2', 'waiting', '正在生成图片，请耐心等待...');
        window.Utils.updateProgressStep('step3', 'waiting', '正在保存...');
        window.Utils.hideElement('#viewResultBtn');
        window.Utils.hideElement('#downloadBtn');
    }

    /**
     * 转义HTML特殊字符
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// 初始化应用
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new App();
});

// 暴露到全局作用域（用于HTML中的onclick）
window.app = app;
