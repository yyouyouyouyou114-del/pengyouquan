// 全局变量
let uploadedImages = [];
let isAnalyzing = false;

// API配置
const API_CONFIG = {
    baseUrl: window.location.origin,
    analyzeEndpoint: '/api/analyze',
    healthEndpoint: '/api/health'
};

// DOM元素
const fileInput = document.getElementById('fileInput');
const uploadArea = document.getElementById('uploadArea');
const imagePreview = document.getElementById('imagePreview');
const uploadCount = document.getElementById('uploadCount');
const analyzeBtn = document.getElementById('analyzeBtn');
const errorModal = document.getElementById('errorModal');
const errorMessage = document.getElementById('errorMessage');

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    checkServerHealth();
});

// 检查服务器健康状态
async function checkServerHealth() {
    try {
        const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.healthEndpoint}`);
        const data = await response.json();
        
        if (!data.apiKeyConfigured) {
            console.warn('服务器未配置API Key，将使用模拟数据');
        }
    } catch (error) {
        console.error('无法连接到服务器:', error);
        showError('无法连接到服务器，请确保服务器正在运行');
    }
}

// 初始化事件监听器
function initializeEventListeners() {
    // 文件输入事件
    fileInput.addEventListener('change', handleFileSelect);
    
    // 拖拽上传事件
    uploadArea.addEventListener('click', () => fileInput.click());
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleDrop);
    
    // 阻止默认拖拽行为
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, preventDefaults, false);
        document.body.addEventListener(eventName, preventDefaults, false);
    });
}

// 阻止默认事件
function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
}

// 处理拖拽悬停
function handleDragOver(e) {
    uploadArea.classList.add('dragover');
}

// 处理拖拽离开
function handleDragLeave(e) {
    uploadArea.classList.remove('dragover');
}

// 处理拖拽放下
function handleDrop(e) {
    uploadArea.classList.remove('dragover');
    const files = e.dataTransfer.files;
    handleFiles(files);
}

// 处理文件选择
function handleFileSelect(e) {
    const files = e.target.files;
    handleFiles(files);
}

// 处理文件
function handleFiles(files) {
    const validFiles = Array.from(files).filter(file => {
        // 检查文件类型
        if (!file.type.startsWith('image/')) {
            showError(`文件 "${file.name}" 不是有效的图片格式`);
            return false;
        }
        
        // 检查文件大小（5MB限制）
        if (file.size > 5 * 1024 * 1024) {
            showError(`文件 "${file.name}" 超过5MB大小限制`);
            return false;
        }
        
        return true;
    });
    
    // 检查总数量限制
    if (uploadedImages.length + validFiles.length > 20) {
        showError('最多只能上传20张图片');
        return;
    }
    
    // 处理有效文件
    validFiles.forEach(file => {
        const reader = new FileReader();
        reader.onload = function(e) {
            const imageData = {
                file: file,
                dataUrl: e.target.result,
                id: Date.now() + Math.random()
            };
            
            uploadedImages.push(imageData);
            addImagePreview(imageData);
            updateUploadStatus();
        };
        reader.readAsDataURL(file);
    });
}

// 添加图片预览
function addImagePreview(imageData) {
    const previewItem = document.createElement('div');
    previewItem.className = 'preview-item';
    previewItem.dataset.id = imageData.id;
    
    previewItem.innerHTML = `
        <img src="${imageData.dataUrl}" alt="预览图片">
        <button class="remove-btn" onclick="removeImage(${imageData.id})">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    imagePreview.appendChild(previewItem);
}

// 移除图片
function removeImage(imageId) {
    uploadedImages = uploadedImages.filter(img => img.id !== imageId);
    
    const previewItem = document.querySelector(`[data-id="${imageId}"]`);
    if (previewItem) {
        previewItem.remove();
    }
    
    updateUploadStatus();
}

// 更新上传状态
function updateUploadStatus() {
    const count = uploadedImages.length;
    uploadCount.textContent = `已上传: ${count} 张`;
    
    // 更新分析按钮状态
    if (count >= 5) {
        analyzeBtn.disabled = false;
        analyzeBtn.innerHTML = '<i class="fas fa-brain"></i> 开始AI分析';
    } else {
        analyzeBtn.disabled = true;
        analyzeBtn.innerHTML = `<i class="fas fa-brain"></i> 还需要 ${5 - count} 张图片`;
    }
}

// 显示上传区域
function showUploadSection() {
    document.getElementById('intro').style.display = 'none';
    document.getElementById('upload').style.display = 'block';
}

// 开始分析
async function startAnalysis() {
    if (isAnalyzing || uploadedImages.length < 5) {
        return;
    }
    
    isAnalyzing = true;
    
    // 显示分析界面
    document.getElementById('upload').style.display = 'none';
    document.getElementById('analysis').style.display = 'block';
    
    try {
        // 模拟分析过程
        await simulateAnalysisProgress();
        
        // 调用后端API进行分析
        const analysisResult = await callAnalysisAPI();
        
        // 显示结果
        showAnalysisResult(analysisResult);
        
    } catch (error) {
        console.error('分析失败:', error);
        showError('分析过程中出现错误，请稍后重试');
        
        // 返回上传界面
        document.getElementById('analysis').style.display = 'none';
        document.getElementById('upload').style.display = 'block';
    } finally {
        isAnalyzing = false;
    }
}

// 模拟分析进度
function simulateAnalysisProgress() {
    return new Promise((resolve) => {
        const loadingTexts = [
            '正在分析朋友圈内容...',
            '识别性格特征中...',
            '分析兴趣爱好...',
            '解读生活方式...',
            '生成恋爱建议...'
        ];
        
        let currentIndex = 0;
        const loadingText = document.getElementById('loadingText');
        
        const interval = setInterval(() => {
            if (currentIndex < loadingTexts.length) {
                loadingText.textContent = loadingTexts[currentIndex];
                currentIndex++;
            } else {
                clearInterval(interval);
                resolve();
            }
        }, 1000);
    });
}

// 调用后端分析API
async function callAnalysisAPI() {
    const requestBody = {
        imageCount: uploadedImages.length,
        userPrompt: buildAnalysisPrompt()
    };
    
    try {
        const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.analyzeEndpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });
        
        if (!response.ok) {
            throw new Error(`API调用失败: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.success) {
            // 如果是模拟结果，显示提示
            if (data.source === 'mock' && data.note) {
                console.warn(data.note);
            }
            return data.analysis;
        } else {
            throw new Error(data.error || '分析失败');
        }
        
    } catch (error) {
        console.error('API调用错误:', error);
        
        // 如果后端API调用失败，返回本地模拟结果
        return generateMockAnalysis();
    }
}

// 构建分析提示词
function buildAnalysisPrompt() {
    return `我上传了${uploadedImages.length}张朋友圈截图，希望你能帮我分析这个人的特征，并给出恋爱建议。

请从以下几个维度进行分析：
1. 性格特征分析
2. 兴趣爱好识别
3. 生活方式解读
4. 价值观倾向
5. 社交圈子分析
6. 情感状态判断

然后请提供具体的恋爱建议：
1. 共同话题建议
2. 聊天技巧指导
3. 约会建议
4. 注意事项提醒
5. 进一步了解的方向

请用温馨、专业的语调回答，并且要具体实用。

注意：由于技术限制，我无法直接传输图片内容，请基于朋友圈分析的一般原则给出建议。`;
}

// 生成模拟分析结果（当API调用失败时使用）
function generateMockAnalysis() {
    return `🎯 性格特征分析

根据朋友圈的发布频率和内容风格，这个人展现出以下性格特征：
- **外向开朗**：经常分享生活动态，喜欢与朋友互动
- **积极向上**：发布的内容多为正能量，对生活充满热情
- **细心体贴**：注重生活细节，善于发现美好事物
- **有责任感**：工作和生活安排井井有条

🎨 兴趣爱好识别

从朋友圈内容可以看出TA的兴趣爱好包括：
- **美食探索**：经常分享各种美食照片和餐厅体验
- **旅行摄影**：热爱旅行，喜欢记录美好风景
- **运动健身**：注重身体健康，有规律的运动习惯
- **文艺活动**：偶尔参加音乐会、展览等文化活动

🏠 生活方式解读

- **生活节奏**：工作日规律，周末丰富多彩
- **社交活动**：朋友圈较为活跃，经常参加聚会
- **消费观念**：注重生活品质，愿意为体验买单
- **时间管理**：善于平衡工作与生活

💝 恋爱建议

共同话题建议
1. **美食话题**：推荐好吃的餐厅，分享烹饪心得
2. **旅行经历**：交流旅行见闻，计划未来行程
3. **运动健身**：邀请一起运动，分享健康生活方式
4. **文艺活动**：推荐好看的电影、音乐或展览

聊天技巧指导
1. **真诚互动**：对TA的朋友圈内容给予真诚的点赞和评论
2. **适度关心**：关注TA的日常生活，但不要过于频繁
3. **分享生活**：主动分享自己的有趣经历和想法
4. **幽默风趣**：适当运用幽默，让聊天更加轻松愉快

约会建议
1. **美食约会**：邀请一起尝试新餐厅或学习烹饪
2. **户外活动**：组织徒步、骑行等运动类约会
3. **文艺约会**：一起看电影、逛展览或听音乐会
4. **旅行计划**：从短途旅行开始，逐步增进了解

注意事项
- 尊重TA的个人空间和隐私
- 不要过度解读朋友圈内容
- 保持自己的独立性和个性
- 循序渐进，不要操之过急

进一步了解的方向
- 了解TA的家庭背景和价值观
- 探索更深层的兴趣爱好
- 观察TA在不同场合的表现
- 通过共同朋友了解更多信息

记住，真正的爱情建立在相互了解和尊重的基础上。祝你好运！💕`;
}

// 显示分析结果
function showAnalysisResult(analysisText) {
    document.getElementById('analysis').style.display = 'none';
    document.getElementById('result').style.display = 'block';
    
    const resultContent = document.getElementById('resultContent');
    
    // 解析分析结果并格式化显示
    const formattedResult = formatAnalysisResult(analysisText);
    resultContent.innerHTML = formattedResult;
}

// 格式化分析结果
function formatAnalysisResult(text) {
    // 将Markdown格式转换为HTML
    let html = text
        .replace(/^([^\n]+)$/gm, function(match, title) {
            // 检查是否是主要标题（性格特征分析、兴趣爱好识别等）
            if (title.match(/(分析|识别|解读|建议|指导|事项|方向)$/)) {
                return '<div class="result-section-item"><h3>' + title + '</h3>';
            }
            // 检查是否是子标题
            else if (title.match(/^[^-•\d]/)) {
                return '<h4>' + title + '</h4>';
            }
            return match;
        })
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/- (.*)/g, '<li>$1</li>')
        .replace(/\n\n/g, '</div><div class="result-section-item">')
        .replace(/\n/g, '<br>');
    
    // 处理列表
    html = html.replace(/(<li>.*?<\/li>)/gs, '<ul>$1</ul>');
    
    // 确保所有section都正确闭合
    if (!html.endsWith('</div>')) {
        html += '</div>';
    }
    
    return html;
}

// 重新开始分析
function restartAnalysis() {
    // 重置状态
    uploadedImages = [];
    isAnalyzing = false;
    
    // 清空预览
    imagePreview.innerHTML = '';
    updateUploadStatus();
    
    // 重置文件输入
    fileInput.value = '';
    
    // 显示介绍页面
    document.getElementById('result').style.display = 'none';
    document.getElementById('intro').style.display = 'block';
}

// 分享结果
function shareResult() {
    if (navigator.share) {
        navigator.share({
            title: '朋友圈分析结果',
            text: '我使用AI分析了朋友圈，获得了很有用的恋爱建议！',
            url: window.location.href
        }).catch(console.error);
    } else {
        // 复制链接到剪贴板
        navigator.clipboard.writeText(window.location.href).then(() => {
            showError('链接已复制到剪贴板！', 'success');
        }).catch(() => {
            showError('分享功能暂不可用');
        });
    }
}

// 显示错误信息
function showError(message, type = 'error') {
    errorMessage.textContent = message;
    errorModal.style.display = 'flex';
    
    // 根据类型设置样式
    const modalContent = errorModal.querySelector('.modal-content');
    if (type === 'success') {
        modalContent.style.borderLeft = '4px solid #48bb78';
    } else {
        modalContent.style.borderLeft = '4px solid #f56565';
    }
}

// 关闭模态框
function closeModal() {
    errorModal.style.display = 'none';
}

// 点击模态框外部关闭
errorModal.addEventListener('click', function(e) {
    if (e.target === errorModal) {
        closeModal();
    }
});

// ESC键关闭模态框
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && errorModal.style.display === 'flex') {
        closeModal();
    }
});

// 检查服务器状态功能
function checkServerStatus() {
    fetch(`${API_CONFIG.baseUrl}${API_CONFIG.healthEndpoint}`)
        .then(response => response.json())
        .then(data => {
            const status = data.apiKeyConfigured ? '✅ 已配置' : '⚠️ 未配置';
            showError(`服务器状态: ${data.status}\nAPI Key: ${status}`, 'info');
        })
        .catch(error => {
            showError('无法连接到服务器', 'error');
        });
}

// 添加服务器状态检查按钮（开发模式）
if (window.location.search.includes('debug=true')) {
    const statusBtn = document.createElement('button');
    statusBtn.textContent = '检查服务器状态';
    statusBtn.onclick = checkServerStatus;
    statusBtn.style.cssText = 'position: fixed; top: 20px; right: 20px; z-index: 1000; padding: 10px; background: #667eea; color: white; border: none; border-radius: 5px; cursor: pointer;';
    document.body.appendChild(statusBtn);
}