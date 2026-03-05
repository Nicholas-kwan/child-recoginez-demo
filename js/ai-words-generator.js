/**
 * AI词汇生成服务
 * 根据主题生成15-20个适合儿童的词汇（拼音+汉字）
 */

// 预设场景词汇库（备选方案，不使用API时使用）
const PRESET_WORDS = {
    '超市': [
        { pinyin: 'shōu yín yuán', chinese: '收银员' },
        { pinyin: 'huò jià', chinese: '货架' },
        { pinyin: 'gòu wù chē', chinese: '购物车' },
        { pinyin: 'píng guǒ', chinese: '苹果' },
        { pinyin: 'niú nǎi', chinese: '牛奶' },
        { pinyin: 'miàn bāo', chinese: '面包' },
        { pinyin: 'shuǐ guǒ', chinese: '水果' },
        { pinyin: 'shū cài', chinese: '蔬菜' },
        { pinyin: 'rù kǒu', chinese: '入口' },
        { pinyin: 'chū kǒu', chinese: '出口' },
        { pinyin: 'dòng xiāng', chinese: '冰箱' },
        { pinyin: 'jù yóu', chinese: '橘柚' },
        { pinyin: 'jī dàn', chinese: '鸡蛋' },
        { pinyin: 'miàn tiáo', chinese: '面条' },
        { pinyin: 'wèi shēng zhǐ', chinese: '卫生纸' },
        { pinyin: 'yá gāo', chinese: '牙膏' },
        { pinyin: 'shā fā', chinese: '沙发' },
        { pinyin: 'dēng', chinese: '灯' }
    ],
    '医院': [
        { pinyin: 'yī shēng', chinese: '医生' },
        { pinyin: 'hù shì', chinese: '护士' },
        { pinyin: 'bìng chuáng', chinese: '病床' },
        { pinyin: 'yào', chinese: '药' },
        { pinyin: 'tǐ wēn jì', chinese: '体温计' },
        { pinyin: 'kǒu zhào', chinese: '口罩' },
        { pinyin: 'zhēn tóu', chinese: '针头' },
        { pinyin: 'shǒu shù shì', chinese: '手术室' },
        { pinyin: 'guà hào', chinese: '挂号' },
        { pinyin: 'mén zhěn', chinese: '门诊' },
        { pinyin: 'jí zhěn', chinese: '急诊' },
        { pinyin: 'yào fáng', chinese: '药房' },
        { pinyin: 'jiǔ jīng', chinese: '酒精' },
        { pinyin: 'mián qiú', chinese: '棉球' },
        { pinyin: 'yī liáo', chinese: '医疗' },
        { pinyin: 'bào gào', chinese: '报告' },
        { pinyin: 'dēng', chinese: '灯' }
    ],
    '公园': [
        { pinyin: 'huā', chinese: '花' },
        { pinyin: 'shù', chinese: '树' },
        { pinyin: 'cǎo', chinese: '草' },
        { pinyin: 'niǎo', chinese: '鸟' },
        { pinyin: 'hú', chinese: '湖' },
        { pinyin: 'qiáo', chinese: '桥' },
        { pinyin: 'pái zǐ', chinese: '牌子' },
        { pinyin: 'cháng yǐ', chinese: '长椅' },
        { pinyin: 'ér tóng', chinese: '儿童' },
        { pinyin: 'yuè liang', chinese: '月亮' },
        { pinyin: 'yáng guāng', chinese: '阳光' },
        { pinyin: 'qīng wā', chinese: '青蛙' },
        { pinyin: 'hú dié', chinese: '蝴蝶' },
        { pinyin: 'lù dēng', chinese: '路灯' },
        { pinyin: 'dēng', chinese: '灯' }
    ],
    '学校': [
        { pinyin: 'lǎo shī', chinese: '老师' },
        { pinyin: 'xué sheng', chinese: '学生' },
        { pinyin: 'jiǎng tái', chinese: '讲台' },
        { pinyin: 'hēi bǎn', chinese: '黑板' },
        { pinyin: 'kè zhuō', chinese: '课桌' },
        { pinyin: 'yǐ zi', chinese: '椅子' },
        { pinyin: 'shū bāo', chinese: '书包' },
        { pinyin: 'qiān bǐ', chinese: '铅笔' },
        { pinyin: 'xiàng pí', chinese: '橡皮' },
        { pinyin: 'shū', chinese: '书' },
        { pinyin: 'běn zi', chinese: '本子' },
        { pinyin: 'jiào shì', chinese: '教室' },
        { pinyin: 'cāo chǎng', chinese: '操场' },
        { pinyin: 'qí', chinese: '旗' },
        { pinyin: 'dēng', chinese: '灯' }
    ],
    '图书馆': [
        { pinyin: 'tú shū', chinese: '图书' },
        { pinyin: 'guǎn yuán', chinese: '馆员' },
        { pinyin: 'shū jià', chinese: '书架' },
        { pinyin: 'yì zi', chinese: '椅子' },
        { pinyin: 'zhuō zi', chinese: '桌子' },
        { pinyin: 'jiè shū kǎ', chinese: '借书卡' },
        { pinyin: 'wén ju', chinese: '文具' },
        { pinyin: 'bǐ', chinese: '笔' },
        { pinyin: 'běn', chinese: '本' },
        { pinyin: 'bào zhǐ', chinese: '报纸' },
        { pinyin: 'zá zhì', chinese: '杂志' },
        { pinyin: 'jìng', chinese: '静' },
        { pinyin: 'dēng', chinese: '灯' },
        { pinyin: 'mén', chinese: '门' },
        { pinyin: 'chuāng', chinese: '窗' }
    ]
};

/**
 * AI词汇生成服务类
 */
class AiWordsGenerator {
    /**
     * 使用OpenAI API生成词汇
     * @param {string} theme - 主题/场景
     * @param {string} title - 标题
     * @param {string} apiKey - OpenAI API Key
     * @returns {Promise<Array>} 词汇数组
     */
    static async generateWordsWithOpenAI(theme, title, apiKey) {
        try {
            const systemPrompt = `你是一位儿童教育专家。根据用户提供的主题，生成该场景下15-20个适合5-9岁儿童认知的名词。

要求：
1. 每个词汇必须包含拼音（带声调）和汉字
2. 格式：pinyin chinese（如：shōu yín yuán 收银员）
3. 每行一个词汇
4. 词汇要涵盖：人物、物品、设施、环境
5. 只返回词汇列表，不要其他文字

词汇分类参考：
- 核心3-5个：主要角色/设施
- 常用5-8个：常见物品/工具
- 环境3-5个：环境装饰/指示`;

            const userPrompt = `主题：${theme}\n标题：${title}\n\n请生成${theme}场景下的15-20个词汇：`;

            console.log('调用OpenAI API生成词汇...');

            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: 'gpt-3.5-turbo',
                    messages: [
                        { role: 'system', content: systemPrompt },
                        { role: 'user', content: userPrompt }
                    ],
                    temperature: 0.7,
                    max_tokens: 1000
                })
            });

            const data = await response.json();

            // 检查错误
            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error('OpenAI API Key无效');
                } else if (response.status === 429) {
                    throw new Error('OpenAI API配额不足');
                }
                throw new Error(data.error?.message || '调用OpenAI API失败');
            }

            // 解析返回的词汇
            const content = data.choices?.[0]?.message?.content;
            if (!content) {
                throw new Error('未获取到词汇数据');
            }

            const words = this.parseWords(content);
            console.log('OpenAI生成词汇成功:', words.length, '个');
            return words;

        } catch (error) {
            console.error('使用OpenAI生成词汇失败:', error);
            throw error;
        }
    }

    /**
     * 使用预设词汇库（备选方案）
     * @param {string} theme - 主题/场景
     * @returns {Array} 词汇数组
     */
    static getWordsFromPreset(theme) {
        // 查找完全匹配
        if (PRESET_WORDS[theme]) {
            console.log(`使用预设词汇库: ${theme}`);
            return [...PRESET_WORDS[theme]];
        }

        // 查找部分匹配
        for (const key in PRESET_WORDS) {
            if (theme.includes(key) || key.includes(theme)) {
                console.log(`使用预设词汇库（部分匹配）: ${key}`);
                return [...PRESET_WORDS[key]];
            }
        }

        // 没有匹配，返回通用词汇
        console.log('使用通用预设词汇');
        return [
            { pinyin: 'rén', chinese: '人' },
            { pinyin: 'wù', chinese: '物' },
            { pinyin: 'dì fāng', chinese: '地方' },
            { pinyin: 'shí jiān', chinese: '时间' },
            { pinyin: 'dōng xi', chinese: '东西' },
            { pinyin: 'péng you', chinese: '朋友' },
            { pinyin: 'jiā rén', chinese: '家人' },
            { pinyin: 'lǎo shī', chinese: '老师' },
            { pinyin: 'xué sheng', chinese: '学生' },
            { pinyin: 'hái zi', chinese: '孩子' },
            { pinyin: 'shū', chinese: '书' },
            { pinyin: 'bǐ', chinese: '笔' },
            { pinyin: 'zhuō zi', chinese: '桌子' },
            { pinyin: 'yǐ zi', chinese: '椅子' },
            { pinyin: 'dēng', chinese: '灯' }
        ];
    }

    /**
     * 解析AI返回的词汇文本
     * @param {string} text - 词汇文本
     * @returns {Array} 词汇数组
     */
    static parseWords(text) {
        const words = [];
        const lines = text.split('\n');

        for (const line of lines) {
            const trimmedLine = line.trim();
            if (!trimmedLine) continue;

            // 尝试匹配 "pinyin chinese" 格式
            // 支持多种格式：shōu yín yuán 收银员、shōu yín yuán  收银员、shōu yín yuán  收银员
            const match = trimmedLine.match(/^([a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ\s]+)\s+(.+)$/);

            if (match) {
                words.push({
                    pinyin: match[1].trim(),
                    chinese: match[2].trim()
                });
            }
        }

        return words;
    }

    /**
     * 生成词汇（主方法，自动选择方案）
     * @param {string} theme - 主题/场景
     * @param {string} title - 标题
     * @param {string} openaiApiKey - OpenAI API Key（可选）
     * @returns {Promise<Array>} 词汇数组
     */
    static async generateWords(theme, title, openaiApiKey = null) {
        // 如果有OpenAI API Key，尝试使用
        if (openaiApiKey && openaiApiKey.trim()) {
            try {
                return await this.generateWordsWithOpenAI(theme, title, openaiApiKey);
            } catch (error) {
                console.warn('OpenAI生成失败，使用预设词汇库:', error.message);
                // 失败后使用预设词汇库
            }
        }

        // 使用预设词汇库
        return this.getWordsFromPreset(theme);
    }

    /**
     * 构建完整的绘图提示词（基于prompt.md模板）
     * @param {string} theme - 主题/场景
     * @param {string} title - 标题
     * @param {Array} words - 词汇数组
     * @returns {string} 完整提示词
     */
    static buildPrompt(theme, title, words) {
        // 分类词汇
        const coreWords = words.slice(0, 5);    // 核心角色与设施
        const commonWords = words.slice(5, 13); // 常见物品/工具
        const envWords = words.slice(13, 18);   // 环境与装饰

        // 格式化词汇列表
        const formatWords = (wordList) => {
            return wordList.map(w => `${w.pinyin} ${w.chinese}`).join(', ');
        };

        // 构建提示词
        const prompt = `请生成一张儿童识字小报《${theme}》，竖版 A4，学习小报版式，适合 5–9 岁孩子 认字与看图识物。

# 一、小报标题区（顶部）

**顶部居中大标题**：《${title}》
* **风格**：十字小报 / 儿童学习报感
* **文本要求**：大字、醒目、卡通手写体、彩色描边
* **装饰**：周围添加与 ${theme} 相关的贴纸风装饰，颜色鲜艳

# 二、小报主体（中间主画面）

画面中心是一幅 **卡通插画风的「${theme}」场景**：
* **整体气氛**：明亮、温暖、积极
* **构图**：物体边界清晰，方便对应文字，不要过于拥挤。

**场景分区与核心内容**
1.  **核心区域 A（主要对象）**：表现 ${theme} 的核心活动。
2.  **核心区域 B（配套设施）**：展示相关的工具或物品。
3.  **核心区域 C（环境背景）**：体现环境特征（如墙面、指示牌等）。

**主题人物**
* **角色**：1 位可爱卡通人物（职业/身份：与 ${theme} 匹配）。
* **动作**：正在进行与场景相关的自然互动。

# 三、必画物体与识字清单（Generated Content）

**请务必在画面中清晰绘制以下物体，并为其预留贴标签的位置：**

**1. 核心角色与设施：**
${formatWords(coreWords)}

**2. 常见物品/工具：**
${formatWords(commonWords)}

**3. 环境与装饰：**
${formatWords(envWords)}

*(注意：画面中的物体数量不限于此，但以上列表必须作为重点描绘对象)*

# 四、识字标注规则

对上述清单中的物体，贴上中文识字标签：
* **格式**：两行制（第一行拼音带声调，第二行简体汉字）。
* **样式**：彩色小贴纸风格，白底黑字或深色字，清晰可读。
* **排版**：标签靠近对应的物体，不遮挡主体。

# 五、画风参数
* **风格**：儿童绘本风 + 识字小报风
* **色彩**：高饱和、明快、温暖 (High Saturation, Warm Tone)
* **质量**：8k resolution, high detail, vector illustration style, clean lines.`;

        return prompt;
    }
}

// 将服务暴露到全局作用域
window.AiWordsGenerator = AiWordsGenerator;
window.PRESET_WORDS = PRESET_WORDS;
