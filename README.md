# 朋友圈分析助手 💕

一个基于豆包大模型的AI恋爱指导工具，通过分析朋友圈截图为用户提供个性化的交友建议。

## ✨ 功能特色

- 🖼️ **智能图片上传**: 支持拖拽上传，最多20张图片
- 🧠 **AI深度分析**: 基于豆包大模型的专业心理分析
- 💡 **个性化建议**: 提供具体的聊天技巧和约会建议
- 📱 **响应式设计**: 完美适配手机和电脑端
- 🔒 **隐私保护**: 图片仅用于分析，不会被存储
- 🎨 **现代UI**: 温馨的恋爱主题界面设计

## 🚀 快速开始

### 环境要求

- Node.js 14.0.0 或更高版本
- npm 6.0.0 或更高版本
- 豆包大模型API Key

### 安装步骤

1. **克隆项目**
```bash
git clone <repository-url>
cd 朋友圈五宫格
```

2. **安装依赖**
```bash
npm install
```

3. **配置环境变量**
```bash
# 复制环境变量模板
copy .env.example .env

# 编辑.env文件，填入你的API Key
# ARK_API_KEY=your_doubao_api_key_here
```

4. **获取豆包大模型API Key**
   - 访问 [火山方舟控制台](https://console.volcengine.com/ark/region:ark+cn-beijing/apiKey)
   - 登录并创建API Key
   - 将API Key填入`.env`文件

5. **启动服务**
```bash
# 开发模式（自动重启）
npm run dev

# 生产模式
npm start
```

6. **访问应用**
   - 打开浏览器访问: http://localhost:3000
   - 开始使用朋友圈分析功能！

## 📖 使用指南

### 基本使用流程

1. **上传截图**: 选择或拖拽5张以上的朋友圈截图
2. **开始分析**: 点击"开始AI分析"按钮
3. **等待结果**: AI正在深度分析中（约30-60秒）
4. **查看建议**: 获取详细的性格分析和恋爱建议

### 分析维度

- 🎯 **性格特征分析**: 外向程度、情感表达方式等
- 🎨 **兴趣爱好识别**: 运动、美食、旅行、文艺等
- 🏠 **生活方式解读**: 作息规律、社交活跃度等
- 💝 **恋爱建议**: 聊天技巧、约会建议、注意事项

### 高级功能

- **调试模式**: 访问 `http://localhost:3000?debug=true` 查看服务器状态
- **重新分析**: 可以上传新的图片重新进行分析
- **结果分享**: 支持分享分析结果（隐私安全）

## 🛠️ 技术架构

### 前端技术
- **HTML5 + CSS3**: 现代响应式界面
- **Vanilla JavaScript**: 轻量级交互逻辑
- **Font Awesome**: 图标库
- **渐变设计**: 温馨的视觉效果

### 后端技术
- **Node.js + Express**: 服务器框架
- **豆包大模型API**: AI分析核心
- **CORS支持**: 跨域请求处理
- **环境变量**: 安全的配置管理

### API集成
- **模型**: `doubao-seed-1.6-thinking`
- **端点**: `https://ark.cn-beijing.volces.com/api/v3/chat/completions`
- **认证**: Bearer Token
- **备选方案**: 模拟数据（API不可用时）

## 📁 项目结构

```
朋友圈五宫格/
├── index.html          # 主页面
├── style.css           # 样式文件
├── script.js           # 前端逻辑
├── server.js           # 后端服务器
├── package.json        # 项目配置
├── .env.example        # 环境变量模板
├── .env                # 环境变量（需要创建）
├── PRD.md              # 产品需求文档
└── README.md           # 使用说明
```

## 🔧 配置说明

### 环境变量

| 变量名 | 说明 | 必需 | 默认值 |
|--------|------|------|--------|
| `ARK_API_KEY` | 豆包大模型API Key | 是 | - |
| `PORT` | 服务器端口 | 否 | 3000 |
| `NODE_ENV` | 运行环境 | 否 | development |

### API配置

```javascript
// 豆包大模型配置
const DOUBAO_CONFIG = {
    apiUrl: 'https://ark.cn-beijing.volces.com/api/v3/chat/completions',
    model: 'doubao-seed-1.6-thinking',
    apiKey: process.env.ARK_API_KEY
};
```

## 🚨 注意事项

### 隐私安全
- ✅ 图片仅用于分析，不会被存储
- ✅ API Key通过环境变量安全管理
- ✅ 不会收集用户个人信息
- ⚠️ 请勿上传涉及他人隐私的敏感内容

### 使用限制
- 📸 最少需要5张图片才能开始分析
- 📏 单张图片大小限制：5MB
- 🔢 最多支持20张图片
- ⏱️ 分析时间：30-60秒

### 免责声明
- 🤖 本工具仅供娱乐和参考使用
- 📊 AI分析结果不保证绝对准确性
- 💭 请理性对待分析建议，避免过度依赖
- 🤝 真正的感情需要真诚的交流和了解

## 🐛 故障排除

### 常见问题

**Q: 无法连接到服务器**
```bash
# 检查服务器是否启动
npm start

# 检查端口是否被占用
netstat -ano | findstr :3000
```

**Q: API调用失败**
```bash
# 检查API Key是否正确配置
echo %ARK_API_KEY%

# 检查网络连接
ping ark.cn-beijing.volces.com
```

**Q: 图片上传失败**
- 检查图片格式（支持JPG、PNG、WEBP）
- 检查图片大小（不超过5MB）
- 检查浏览器是否支持File API

### 调试模式

访问 `http://localhost:3000?debug=true` 启用调试功能：
- 查看服务器状态
- 检查API Key配置
- 查看详细错误信息

## 🔄 更新日志

### v1.0.0 (2024-01-XX)
- ✨ 初始版本发布
- 🖼️ 支持图片上传和预览
- 🧠 集成豆包大模型分析
- 📱 响应式界面设计
- 🔒 隐私保护机制

## 🤝 贡献指南

欢迎提交Issue和Pull Request！

1. Fork本项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 📞 联系方式

- 📧 Email: your-email@example.com
- 🐛 Issues: [GitHub Issues](https://github.com/your-username/moments-analyzer/issues)
- 📖 文档: [项目Wiki](https://github.com/your-username/moments-analyzer/wiki)

---

💡 **提示**: 这个工具旨在帮助用户更好地了解他人，但真正的感情建立需要真诚、尊重和时间。祝你好运！💕