// 全局变量
let todayCount = 0;
let monthCount = 0;
let historyData = [];

// DOM 元素
const generateBtn = document.getElementById('generateBtn');
const refreshBtn = document.getElementById('refreshBtn');
const recommendCountSelect = document.getElementById('recommendCount');
const algorithmTypeSelect = document.getElementById('algorithmType');
const resultsContainer = document.getElementById('resultsContainer');
const historyContainer = document.getElementById('historyContainer');
const lastUpdateSpan = document.getElementById('lastUpdate');
const loadingOverlay = document.getElementById('loadingOverlay');
const todayCountSpan = document.getElementById('todayCount');
const monthCountSpan = document.getElementById('monthCount');
const winRateSpan = document.getElementById('winRate');

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    loadHistory();
    updateStats();
    setupEventListeners();
});

// 设置事件监听器
function setupEventListeners() {
    generateBtn.addEventListener('click', generateNumbers);
    refreshBtn.addEventListener('click', generateNumbers);
    
    // 添加键盘快捷键
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey && e.key === 'Enter') {
            generateNumbers();
        }
    });
}

// 梅花算法核心函数
function plumAlgorithm(count) {
    const numbers = [];
    const maxNumber = 30; // 刮刮乐尾号范围 000-030
    
    // 获取当前时间信息
    const now = new Date();
    const hour = now.getHours();
    const minute = now.getMinutes();
    const second = now.getSeconds();
    const day = now.getDate();
    const month = now.getMonth() + 1;
    
    // 梅花算法核心计算
    // 基于时间、日期、方位等因素的综合计算
    const timeSeed = (hour * 3600 + minute * 60 + second) % 100;
    const dateSeed = (day * month) % 100;
    const positionSeed = Math.floor(Math.random() * 100);
    
    // 梅花易数理论：天干地支、五行相生相克
    const plumSeed = (timeSeed + dateSeed + positionSeed) % 31;
    
    // 生成推荐号码
    for (let i = 0; i < count; i++) {
        let number;
        
        // 使用梅花算法的不同变体
        switch (i % 4) {
            case 0: // 天干算法
                number = (plumSeed + i * 7) % (maxNumber + 1);
                break;
            case 1: // 地支算法
                number = (plumSeed + i * 11 + 13) % (maxNumber + 1);
                break;
            case 2: // 五行算法
                number = (plumSeed + i * 5 + 17) % (maxNumber + 1);
                break;
            case 3: // 八卦算法
                number = (plumSeed + i * 3 + 23) % (maxNumber + 1);
                break;
        }
        
        // 确保号码在有效范围内
        number = Math.max(0, Math.min(maxNumber, number));
        
        // 避免重复号码
        if (!numbers.includes(number)) {
            numbers.push(number);
        } else {
            // 如果重复，使用备用算法
            let backupNumber;
            do {
                backupNumber = Math.floor(Math.random() * (maxNumber + 1));
            } while (numbers.includes(backupNumber));
            numbers.push(backupNumber);
        }
    }
    
    return numbers.slice(0, count);
}

// 随机算法
function randomAlgorithm(count) {
    const numbers = [];
    const maxNumber = 30;
    
    while (numbers.length < count) {
        const number = Math.floor(Math.random() * (maxNumber + 1));
        if (!numbers.includes(number)) {
            numbers.push(number);
        }
    }
    
    return numbers;
}

// 热门号码算法
function hotNumberAlgorithm(count) {
    // 模拟热门号码（基于历史数据统计）
    const hotNumbers = [0, 3, 7, 8, 12, 15, 18, 22, 25, 28, 30];
    const numbers = [];
    
    // 从热门号码中随机选择
    while (numbers.length < count && hotNumbers.length > 0) {
        const randomIndex = Math.floor(Math.random() * hotNumbers.length);
        const number = hotNumbers.splice(randomIndex, 1)[0];
        numbers.push(number);
    }
    
    // 如果热门号码不够，补充随机号码
    while (numbers.length < count) {
        const number = Math.floor(Math.random() * 31);
        if (!numbers.includes(number)) {
            numbers.push(number);
        }
    }
    
    return numbers.slice(0, count);
}

// 生成推荐号码
async function generateNumbers() {
    const count = parseInt(recommendCountSelect.value);
    const algorithmType = algorithmTypeSelect.value;
    
    // 显示加载动画
    showLoading();
    
    // 模拟计算延迟
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    let numbers;
    
    // 根据算法类型生成号码
    switch (algorithmType) {
        case 'plum':
            numbers = plumAlgorithm(count);
            break;
        case 'random':
            numbers = randomAlgorithm(count);
            break;
        case 'hot':
            numbers = hotNumberAlgorithm(count);
            break;
        default:
            numbers = plumAlgorithm(count);
    }
    
    // 隐藏加载动画
    hideLoading();
    
    // 显示结果
    displayResults(numbers, algorithmType);
    
    // 更新统计和历史
    updateCounters();
    saveToHistory(numbers, algorithmType);
    updateStats();
}

// 显示加载动画
function showLoading() {
    loadingOverlay.style.display = 'flex';
    generateBtn.disabled = true;
}

// 隐藏加载动画
function hideLoading() {
    loadingOverlay.style.display = 'none';
    generateBtn.disabled = false;
}

// 显示推荐结果
function displayResults(numbers, algorithmType) {
    const algorithmNames = {
        'plum': '梅花算法',
        'random': '随机算法',
        'hot': '热门号码'
    };
    
    const html = `
        <div class="number-grid fade-in-up">
            ${numbers.map((number, index) => `
                <div class="number-item" onclick="copyNumber('${number.toString().padStart(2, '0')}')">
                    <div class="number-value">${number.toString().padStart(2, '0')}</div>
                    <div class="number-label">推荐 ${index + 1}</div>
                </div>
            `).join('')}
        </div>
        <div style="margin-top: 20px; text-align: center; color: var(--text-secondary);">
            <p>使用算法：${algorithmNames[algorithmType]} | 生成时间：${new Date().toLocaleString('zh-CN')}</p>
        </div>
    `;
    
    resultsContainer.innerHTML = html;
    
    // 更新最后更新时间
    lastUpdateSpan.textContent = `上次更新：${new Date().toLocaleString('zh-CN')}`;
    
    // 添加动画效果
    setTimeout(() => {
        const numberItems = document.querySelectorAll('.number-item');
        numberItems.forEach((item, index) => {
            setTimeout(() => {
                item.style.opacity = '0';
                item.style.transform = 'translateY(20px)';
                item.style.transition = 'all 0.3s ease';
                
                setTimeout(() => {
                    item.style.opacity = '1';
                    item.style.transform = 'translateY(0)';
                }, 50);
            }, index * 100);
        });
    }, 100);
}

// 复制号码到剪贴板
function copyNumber(number) {
    navigator.clipboard.writeText(number).then(() => {
        showToast(`号码 ${number} 已复制到剪贴板`);
    }).catch(() => {
        showToast('复制失败，请手动复制');
    });
}

// 显示提示消息
function showToast(message) {
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--primary-color);
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        box-shadow: var(--shadow-medium);
        z-index: 1001;
        animation: slideIn 0.3s ease;
    `;
    toast.textContent = message;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 2000);
}

// 更新计数器
function updateCounters() {
    todayCount++;
    monthCount++;
    
    // 保存到本地存储
    const today = new Date().toDateString();
    const month = new Date().getFullYear() + '-' + (new Date().getMonth() + 1);
    
    const todayData = JSON.parse(localStorage.getItem('todayCount') || '{}');
    const monthData = JSON.parse(localStorage.getItem('monthCount') || '{}');
    
    if (todayData.date === today) {
        todayData.count++;
    } else {
        todayData.date = today;
        todayData.count = 1;
    }
    
    if (monthData.month === month) {
        monthData.count++;
    } else {
        monthData.month = month;
        monthData.count = 1;
    }
    
    localStorage.setItem('todayCount', JSON.stringify(todayData));
    localStorage.setItem('monthCount', JSON.stringify(monthData));
}

// 保存到历史记录
function saveToHistory(numbers, algorithmType) {
    const historyItem = {
        id: Date.now(),
        time: new Date().toLocaleString('zh-CN'),
        numbers: numbers,
        algorithm: algorithmType
    };
    
    historyData.unshift(historyItem);
    
    // 只保留最近20条记录
    if (historyData.length > 20) {
        historyData = historyData.slice(0, 20);
    }
    
    localStorage.setItem('scratcherHistory', JSON.stringify(historyData));
    updateHistoryDisplay();
}

// 加载历史记录
function loadHistory() {
    const saved = localStorage.getItem('scratcherHistory');
    if (saved) {
        historyData = JSON.parse(saved);
        updateHistoryDisplay();
    }
}

// 更新历史记录显示
function updateHistoryDisplay() {
    if (historyData.length === 0) {
        historyContainer.innerHTML = '<div class="empty-history"><p>暂无历史记录</p></div>';
        return;
    }
    
    const html = historyData.map(item => `
        <div class="history-item fade-in-up">
            <div class="history-time">${item.time}</div>
            <div class="history-numbers">
                ${item.numbers.map(num => `
                    <span class="history-number">${num.toString().padStart(2, '0')}</span>
                `).join('')}
            </div>
        </div>
    `).join('');
    
    historyContainer.innerHTML = html;
}

// 更新统计信息
function updateStats() {
    // 获取今日和本月数据
    const todayData = JSON.parse(localStorage.getItem('todayCount') || '{}');
    const monthData = JSON.parse(localStorage.getItem('monthCount') || '{}');
    
    const today = new Date().toDateString();
    const month = new Date().getFullYear() + '-' + (new Date().getMonth() + 1);
    
    todayCountSpan.textContent = todayData.date === today ? todayData.count : 0;
    monthCountSpan.textContent = monthData.month === month ? monthData.count : 0;
    
    // 计算中奖概率（基于刮刮乐的一般中奖率）
    const winRate = ((1 / 31) * 100).toFixed(2);
    winRateSpan.textContent = winRate + '%';
}

// 添加CSS动画
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// 页面加载完成后的初始化
window.addEventListener('load', function() {
    // 添加页面加载动画
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
    
    // 检查是否是首次访问
    const isFirstVisit = !localStorage.getItem('scratcherFirstVisit');
    if (isFirstVisit) {
        localStorage.setItem('scratcherFirstVisit', 'true');
        showToast('欢迎使用刮刮乐智能推荐系统！');
    }
});

// 导出函数供全局使用
window.copyNumber = copyNumber; 