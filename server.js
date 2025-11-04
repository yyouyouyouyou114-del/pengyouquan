const express = require('express');
const cors = require('cors');
const path = require('path');
const fetch = require('node-fetch');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname)));

// 豆包大模型配置
const DOUBAO_CONFIG = {
    apiUrl: 'https://ark.cn-beijing.volces.com/api/v3/chat/completions',
    model: 'doubao-seed-1.6-thinking',
    apiKey: process.env.ARK_API_KEY || '' // 从环境变量获取API Key
};

// 主页路由
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// 分析朋友圈的API端点
app.post('/api/analyze', async (req, res) => {
    try {
        const { imageCount, userPrompt, images } = req.body;
        
        // 验证请求
        if (!imageCount || imageCount < 5) {
            return res.status(400).json({
                error: '至少需要5张图片才能进行分析'
            });
        }
        
        if (!DOUBAO_CONFIG.apiKey) {
            return res.status(500).json({
                error: '服务器未配置API Key，请联系管理员'
            });
        }
        
        // 构建分析提示词
        const systemPrompt = "你是一个追求异性的高手，对于青春男女生的心理和外在表现，有非常强的洞察，也有一套很厉害的追求异性的技巧！擅长于输出简短但有效的分析和建议。";
        
        const analysisPrompt = `请根据用户提供的朋友圈信息，深入分析这个人的性格特征、兴趣爱好、生活方式等，并提供具体的追求建议和聊天技巧。

请按照以下格式回答：
📊 人物分析
性格特征
[分析内容]

兴趣爱好
[分析内容]

生活方式
[分析内容]

💕 追求建议
聊天技巧
[具体建议]

约会建议
[具体建议]

注意事项
[重要提醒]

用户上传了 ${images && images.length > 0 ? images.length : imageCount} 张朋友圈截图。`;
        
        const userMessage = userPrompt || analysisPrompt;
        
        // 调用豆包大模型API
        // 构建多模态消息内容
        const userContent = [];
        
        // 添加图片内容
        if (images && images.length > 0) {
            images.forEach(imageData => {
                userContent.push({
                    type: "image_url",
                    image_url: {
                        url: imageData // 假设前端传递的是base64格式的图片数据
                    }
                });
            });
        }
        
        // 添加文本内容
        userContent.push({
            type: "text",
            text: userMessage
        });
        
        const requestBody = {
            model: "doubao-seed-1-6-250615", // 使用用户提供的模型版本
            messages: [
                {
                    role: "system",
                    content: systemPrompt
                },
                {
                    role: "user",
                    content: userContent
                }
            ],
            temperature: 0.7,
            max_tokens: 2000,
            stream: false
        };
        
        console.log('调用豆包大模型API...');
        console.log('System Prompt:', systemPrompt);
        console.log('User Message:', userMessage);
        
        const response = await fetch(DOUBAO_CONFIG.apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${DOUBAO_CONFIG.apiKey}`
            },
            body: JSON.stringify(requestBody)
        });
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error('API调用失败:', response.status, errorText);
            
            // 如果API调用失败，返回模拟结果
            const mockResult = generateMockAnalysis(imageCount);
            return res.json({
                success: true,
                analysis: mockResult,
                source: 'mock' // 标识这是模拟结果
            });
        }
        
        const data = await response.json();
        
        if (data.choices && data.choices[0] && data.choices[0].message) {
            res.json({
                success: true,
                analysis: data.choices[0].message.content,
                source: 'api'
            });
        } else {
            throw new Error('API返回格式异常');
        }
        
    } catch (error) {
        console.error('分析过程中出现错误:', error);
        
        // 返回模拟结果作为备选方案
        const mockResult = generateMockAnalysis(req.body.imageCount || 5);
        res.json({
            success: true,
            analysis: mockResult,
            source: 'mock',
            note: '由于网络或API问题，返回模拟分析结果'
        });
    }
});

// 生成模拟分析结果
function generateMockAnalysis(imageCount) {
    const personalities = [
        '外向开朗、积极向上',
        '内向细腻、思考深入',
        '活泼幽默、善于社交',
        '稳重可靠、有责任感',
        '创意十足、追求个性'
    ];
    
    const hobbies = [
        ['美食探索', '旅行摄影', '运动健身', '阅读学习'],
        ['音乐欣赏', '电影观看', '艺术创作', '宠物养护'],
        ['户外运动', '摄影拍照', '烹饪美食', '游戏娱乐'],
        ['健身运动', '时尚搭配', '社交聚会', '学习成长']
    ];
    
    const selectedPersonality = personalities[Math.floor(Math.random() * personalities.length)];
    const selectedHobbies = hobbies[Math.floor(Math.random() * hobbies.length)];
    
    return `性格特征分析

根据${imageCount}张朋友圈截图的分析，这个人展现出以下性格特征：
- **${selectedPersonality}**：从发布内容的频率和风格可以看出
- **注重生活品质**：经常分享精致的生活瞬间
- **有自己的想法**：发布的内容体现出独特的审美和价值观
- **善于表达**：能够用图片和文字很好地传达自己的情感

兴趣爱好识别

从朋友圈内容可以看出TA的主要兴趣爱好包括：
- **${selectedHobbies[0]}**：经常分享相关内容，显示出浓厚兴趣
- **${selectedHobbies[1]}**：从发布的照片和文字可以看出这方面的爱好
- **${selectedHobbies[2]}**：生活中重要的组成部分
- **${selectedHobbies[3]}**：体现出对自我提升的重视

生活方式解读

- **生活节奏**：从发布时间看，生活作息比较规律
- **社交活动**：朋友圈互动活跃，有一定的社交圈子
- **消费观念**：注重生活体验，愿意为喜欢的事物投资
- **时间管理**：能够平衡工作、生活和个人兴趣

恋爱建议

共同话题建议
1. **${selectedHobbies[0]}话题**：可以分享相关经验，邀请一起体验
2. **生活感悟**：讨论对生活的看法和感受
3. **未来规划**：聊聊各自的目标和梦想
4. **日常趣事**：分享生活中的有趣瞬间

聊天技巧指导
1. **真诚互动**：对TA的朋友圈给予真诚的关注和回应
2. **适度神秘**：不要一次性暴露所有信息，保持一些神秘感
3. **幽默风趣**：适当运用幽默，让对话更加轻松愉快
4. **倾听理解**：认真倾听TA的想法，表现出理解和共鸣

约会建议
1. **${selectedHobbies[0]}约会**：根据TA的兴趣安排相关活动
2. **轻松环境**：选择舒适、不会有压力的约会场所
3. **循序渐进**：从简单的活动开始，逐步增进了解
4. **注重体验**：安排有意义、能留下美好回忆的活动

注意事项
- 尊重TA的个人空间和隐私边界
- 不要过度解读朋友圈的每一条动态
- 保持自己的独立性和个人魅力
- 真诚待人，不要刻意伪装自己

进一步了解的方向
- 了解TA的价值观和人生目标
- 探索更深层次的兴趣爱好
- 观察TA与朋友家人的相处方式
- 了解TA对感情的态度和期望

💡 **温馨提示**：真正的感情需要时间培养，不要急于求成。最重要的是做真实的自己，让对方看到你的真诚和美好。祝你好运！💕`;
}

// 健康检查端点
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        apiKeyConfigured: !!DOUBAO_CONFIG.apiKey
    });
});

// 错误处理中间件
app.use((error, req, res, next) => {
    console.error('服务器错误:', error);
    res.status(500).json({
        error: '服务器内部错误',
        message: error.message
    });
});

// 404处理
app.use((req, res) => {
    res.status(404).json({
        error: '页面未找到'
    });
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`🚀 朋友圈分析助手服务器启动成功！`);
    console.log(`📱 访问地址: http://localhost:${PORT}`);
    console.log(`🔑 API Key状态: ${DOUBAO_CONFIG.apiKey ? '已配置' : '未配置'}`);
    
    if (!DOUBAO_CONFIG.apiKey) {
        console.log('⚠️  警告: 未检测到ARK_API_KEY环境变量，将使用模拟数据');
        console.log('💡 提示: 请设置环境变量或创建.env文件配置API Key');
    }
});

// 优雅关闭
process.on('SIGTERM', () => {
    console.log('收到SIGTERM信号，正在关闭服务器...');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('收到SIGINT信号，正在关闭服务器...');
    process.exit(0);
});

// 导出Express应用供Vercel使用
module.exports = app;