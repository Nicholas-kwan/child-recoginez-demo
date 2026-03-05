/**
 * 工具函数集合
 */

// ==================== API Key 加密/解密 ====================

/**
 * 简单加密API Key（使用Base64 + 混淆）
 * 注意：这只是防止直接查看，不是真正的安全加密
 */
function encryptApiKey(key) {
    try {
        return btoa('salt_' + key);
    } catch (error) {
        console.error('加密失败:', error);
        return null;
    }
}

/**
 * 解密API Key
 */
function decryptApiKey(encrypted) {
    try {
        const decrypted = atob(encrypted);
        if (decrypted.startsWith('salt_')) {
            return decrypted.replace('salt_', '');
        }
        return null;
    } catch (error) {
        console.error('解密失败:', error);
        return null;
    }
}

// ==================== 异步工具 ====================

/**
 * 延迟函数
 * @param {number} ms - 延迟毫秒数
 */
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ==================== 格式化工具 ====================

/**
 * 格式化日期时间
 * @param {number} timestamp - 时间戳
 * @returns {string} 格式化后的日期时间字符串
 */
function formatDateTime(timestamp) {
    const date = new Date(timestamp);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}`;
}

/**
 * 格式化相对时间（如：3分钟前）
 * @param {number} timestamp - 时间戳
 * @returns {string} 相对时间字符串
 */
function formatRelativeTime(timestamp) {
    const now = Date.now();
    const diff = now - timestamp;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 7) {
        return formatDateTime(timestamp);
    } else if (days > 0) {
        return `${days}天前`;
    } else if (hours > 0) {
        return `${hours}小时前`;
    } else if (minutes > 0) {
        return `${minutes}分钟前`;
    } else {
        return '刚刚';
    }
}

// ==================== DOM操作工具 ====================

/**
 * 显示元素
 * @param {string} selector - CSS选择器
 */
function showElement(selector) {
    const element = document.querySelector(selector);
    if (element) {
        element.classList.remove('hidden');
    }
}

/**
 * 隐藏元素
 * @param {string} selector - CSS选择器
 */
function hideElement(selector) {
    const element = document.querySelector(selector);
    if (element) {
        element.classList.add('hidden');
    }
}

/**
 * 切换元素的显示状态
 * @param {string} selector - CSS选择器
 */
function toggleElement(selector) {
    const element = document.querySelector(selector);
    if (element) {
        element.classList.toggle('hidden');
    }
}

// ==================== Toast提示 ====================

/**
 * 显示Toast提示
 * @param {string} message - 提示消息
 * @param {string} type - 类型：'success' | 'error' | 'info'
 * @param {number} duration - 显示时长（毫秒），0表示不自动关闭
 */
function showToast(message, type = 'info', duration = 3000) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');

    if (!toast || !toastMessage) return;

    // 设置消息
    toastMessage.textContent = message;

    // 设置类型
    toast.className = 'toast';
    if (type === 'error') {
        toast.classList.add('error');
    } else if (type === 'success') {
        toast.classList.add('success');
    }

    // 显示
    toast.classList.remove('hidden');

    // 自动关闭
    if (duration > 0) {
        setTimeout(() => {
            toast.classList.add('hidden');
        }, duration);
    }
}

/**
 * 关闭Toast提示
 */
function closeToast() {
    const toast = document.getElementById('toast');
    if (toast) {
        toast.classList.add('hidden');
    }
}

// ==================== 按钮状态管理 ====================

/**
 * 设置按钮加载状态
 * @param {HTMLElement} button - 按钮元素
 * @param {boolean} loading - 是否加载中
 * @param {string} loadingText - 加载中文字
 */
function setButtonLoading(button, loading, loadingText = '处理中...') {
    if (loading) {
        button.disabled = true;
        button.dataset.originalText = button.textContent;
        button.textContent = loadingText;
    } else {
        button.disabled = false;
        if (button.dataset.originalText) {
            button.textContent = button.dataset.originalText;
            delete button.dataset.originalText;
        }
    }
}

// ==================== 错误处理 ====================

/**
 * 处理API错误
 * @param {Error} error - 错误对象
 * @param {string} defaultMessage - 默认错误消息
 */
function handleApiError(error, defaultMessage = '操作失败，请重试') {
    console.error('API错误:', error);

    let message = defaultMessage;

    // 检查是否是网络错误
    if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
        message = '网络连接失败，请检查网络设置';
    }
    // 检查是否有错误消息
    else if (error.message) {
        message = error.message;
    }

    showToast(message, 'error');
}

// ==================== 数据验证 ====================

/**
 * 验证API Key格式
 * @param {string} key - API Key
 * @returns {boolean} 是否有效
 */
function isValidApiKey(key) {
    return key && typeof key === 'string' && key.trim().length > 10;
}

/**
 * 验证主题输入
 * @param {string} theme - 主题
 * @returns {boolean} 是否有效
 */
function isValidTheme(theme) {
    return theme && typeof theme === 'string' && theme.trim().length >= 2;
}

/**
 * 验证标题输入
 * @param {string} title - 标题
 * @returns {boolean} 是否有效
 */
function isValidTitle(title) {
    return title && typeof title === 'string' && title.trim().length >= 2;
}

// ==================== 文件下载 ====================

/**
 * 下载图片
 * @param {string} imageUrl - 图片URL
 * @param {string} filename - 文件名
 */
async function downloadImage(imageUrl, filename) {
    try {
        // 尝试直接下载
        const response = await fetch(imageUrl);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);

        showToast('下载成功', 'success');
    } catch (error) {
        console.error('下载失败:', error);
        // 如果直接下载失败，在新窗口打开
        window.open(imageUrl, '_blank');
        showToast('请右键图片另存为', 'info', 5000);
    }
}

// ==================== 进度步骤管理 ====================

/**
 * 更新进度步骤状态
 * @param {string} stepId - 步骤ID
 * @param {string} status - 状态：'waiting' | 'success' | 'error'
 * @param {string} message - 状态消息
 */
function updateProgressStep(stepId, status, message = '') {
    const step = document.getElementById(stepId);
    if (!step) return;

    const icon = step.querySelector('.step-icon');
    const desc = step.querySelector('.step-desc');

    // 移除所有状态类
    step.classList.remove('success', 'error');

    // 设置状态
    if (status === 'waiting') {
        icon.textContent = '⏳';
    } else if (status === 'success') {
        icon.textContent = '✅';
        step.classList.add('success');
    } else if (status === 'error') {
        icon.textContent = '❌';
        step.classList.add('error');
    }

    // 更新描述
    if (message && desc) {
        desc.textContent = message;
    }
}

// ==================== 导出 ====================

// 将所有函数暴露到全局作用域（为了简单起见，不使用模块化）
window.Utils = {
    encryptApiKey,
    decryptApiKey,
    sleep,
    formatDateTime,
    formatRelativeTime,
    showElement,
    hideElement,
    toggleElement,
    showToast,
    closeToast,
    setButtonLoading,
    handleApiError,
    isValidApiKey,
    isValidTheme,
    isValidTitle,
    downloadImage,
    updateProgressStep
};
