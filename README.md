# 🎨 儿童识字小报生成器

一个纯前端、本地运行的儿童识字小报生成工具，帮助5-9岁儿童通过看图识字学习新场景词汇。

![儿童识字小报生成器](https://img.shields.io/badge/版本-1.0.0-blue)
![纯前端](https://img.shields.io/badge/技术-纯前端-green)
![零依赖](https://img.shields.io/badge/依赖-零依赖-orange)

## ✨ 功能特点

- 🚀 **一键生成**：输入主题和标题，自动生成专业的小报图片
- 🤖 **AI驱动**：使用Nano Banana Pro AI生成高质量图像
- 📚 **智能词汇**：AI自动生成15-20个适合儿童的场景词汇（含拼音）
- 💾 **本地存储**：所有历史记录保存在浏览器本地，保护隐私
- 🔒 **安全可靠**：API Key加密存储在本地，不会上传到任何服务器
- 🎯 **简单易用**：双击HTML文件即可运行，无需安装任何软件

## 🎯 适用场景

- 家庭教育：家长为孩子生成识字学习材料
- 幼儿园/小学：老师制作教学海报
- 印刷打印：生成高清小报供打印使用

## 📦 项目结构

```
儿童识字小报生成器/
├── index.html              # 主入口文件
├── css/
│   └── style.css          # 样式文件
├── js/
│   ├── app.js             # 主应用逻辑
│   ├── api-service.js     # Nano Banana Pro API封装
│   ├── ai-words-generator.js  # AI词汇生成服务
│   ├── indexeddb-service.js   # 本地存储服务
│   └── utils.js           # 工具函数
├── ai-docs/               # API文档
│   ├── prompt.md
│   └── api-nano-bana-pro.md
└── README.md              # 使用说明
```

## 🚀 快速开始

### 方法一：直接使用（推荐）

1. **下载项目**
   - 下载整个项目文件夹到本地

2. **打开应用**
   - 双击 `index.html` 文件
   - 浏览器会自动打开应用

3. **配置API Key**
   - 点击「🔑 配置API Key」按钮
   - 输入你的Nano Banana Pro API Key
   - （可选）输入OpenAI API Key用于生成词汇
   - 点击保存

4. **开始生成**
   - 输入主题（如：超市、医院、公园）
   - 输入标题（如：《走进超市》《快乐医院》）
   - 点击「🚀 开始生成」
   - 等待1-2分钟即可生成小报图片

### 方法二：本地服务器（可选）

如果遇到跨域问题，可以使用本地服务器：

```bash
# 使用Python
python -m http.server 8000

# 使用Node.js
npx http-server

# 访问 http://localhost:8000
```

## 🔑 获取API Key

### Nano Banana Pro API Key（必需）

1. 访问：https://kie.ai/api-key
2. 注册/登录账号
3. 获取API Key
4. 复制并粘贴到应用配置中

### OpenAI API Key（可选）

- 用于AI生成场景词汇
- 不配置会使用预设词汇库
- 获取地址：https://platform.openai.com/api-keys

## 📖 使用指南

### 基本使用流程

1. **配置API Key**（首次使用）
   - 点击「🔑 配置API Key」
   - 输入Nano Banana Pro API Key
   - （可选）输入OpenAI API Key
   - 点击保存

2. **生成小报**
   - 在「主题/场景」输入框输入主题（如：超市、医院）
   - 在「大标题」输入框输入标题（如：《走进超市》）
   - 点击「🚀 开始生成」

3. **查看结果**
   - 生成完成后会显示在进度区
   - 点击「🔍 查看大图」预览
   - 点击「⬇️ 下载图片」保存到本地

4. **查看历史**
   - 所有生成记录保存在底部「历史记录」区
   - 点击卡片上的按钮可以查看、下载或删除

### 推荐的主题

- 日常场景：超市、医院、公园、学校、图书馆
- 交通出行：公交车、地铁、火车站、机场
- 公共设施：银行、邮局、警察局、消防局
- 自然环境：森林、海洋、沙漠、草原

### 标题建议

- 走进[主题]：《走进超市》《走进医院》
- 快乐[主题]：《快乐公园》《快乐学校》
- 认识[主题]：《认识动物》《认识植物》
- [主题]之旅：《超市之旅》《公园之旅》

## 🎨 技术栈

- **前端**：HTML5 + CSS3 + 原生JavaScript (ES6+)
- **存储**：IndexedDB (使用Dexie.js简化操作)
- **AI生成**：Nano Banana Pro API
- **词汇生成**：OpenAI API 或 预设词汇库

## 🔒 隐私与安全

- **API Key加密存储**：所有API Key使用Base64加密后存储在浏览器本地
- **数据本地化**：所有历史记录保存在IndexedDB中，不会上传到任何服务器
- **无追踪**：应用不收集任何用户数据
- **开源透明**：所有代码开源，可以自行审查

## 💡 常见问题

### Q: 为什么生成的图片很慢？

A: 图片生成需要1-2分钟，这是正常的。AI生成高质量图片需要时间，请耐心等待。

### Q: API Key如何收费？

A:
- Nano Banana Pro API：按使用量计费，具体请查看官网定价
- OpenAI API：按使用量计费，不配置可使用免费的预设词汇库

### Q: 可以离线使用吗？

A:
- 查看历史记录可以离线
- 生成新图片需要联网（调用API）

### Q: 支持哪些浏览器？

A: 支持所有现代浏览器：
- Chrome（推荐）
- Firefox
- Safari
- Edge

### Q: 数据会丢失吗？

A:
- 历史记录保存在浏览器IndexedDB中
- 清除浏览器数据会导致记录丢失
- 建议定期下载图片备份

### Q: 可以生成其他格式吗？

A: 目前支持PNG和JPG格式，默认生成PNG格式的高清图片。

## 📝 开发说明

### 修改预设词汇库

编辑 `js/ai-words-generator.js` 中的 `PRESET_WORDS` 对象：

```javascript
const PRESET_WORDS = {
    '你的主题': [
        { pinyin: 'pīn yīn', chinese: '汉字' },
        // ... 更多词汇
    ]
};
```

### 自定义样式

编辑 `css/style.css` 文件中的CSS变量：

```css
:root {
    --primary-color: #4A90E2;  /* 主色调 */
    --secondary-color: #FF9500;  /* 辅助色 */
    /* ... 更多样式 */
}
```

## 📄 许可证

MIT License - 自由使用、修改和分发

## 🤝 贡献

欢迎提交Issue和Pull Request！

## 📧 联系方式

如有问题或建议，请通过以下方式联系：
- 提交Issue
- 发送邮件

---

**享受使用儿童识字小报生成器！** 🎉
