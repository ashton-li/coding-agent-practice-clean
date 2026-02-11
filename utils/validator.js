/**
 * 数据验证模块
 * 提供各种数据验证功能
 */

/**
 * 验证邮箱格式
 * @param {string} email - 邮箱地址
 * @returns {boolean} - 是否有效
 */
function isValidEmail(email) {
    if (!email || typeof email !== 'string') return false;
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * 验证密码强度
 * @param {string} password - 密码
 * @returns {Object} - 验证结果
 */
function validatePasswordStrength(password) {
    const result = {
        isValid: false,
        score: 0,
        requirements: {
            length: password.length >= 8,
            uppercase: /[A-Z]/.test(password),
            lowercase: /[a-z]/.test(password),
            numbers: /\d/.test(password),
            special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
        }
    };
    
    // 计算分数
    if (result.requirements.length) result.score += 1;
    if (result.requirements.uppercase) result.score += 1;
    if (result.requirements.lowercase) result.score += 1;
    if (result.requirements.numbers) result.score += 1;
    if (result.requirements.special) result.score += 1;
    
    result.isValid = result.score >= 3;
    
    return result;
}

/**
 * 验证数据类型
 * @param {*} value - 要验证的值
 * @param {string} type - 期望的类型
 * @returns {boolean} - 是否匹配
 */
function validateType(value, type) {
    const typeMap = {
        'string': typeof value === 'string',
        'number': typeof value === 'number' && !isNaN(value),
        'boolean': typeof value === 'boolean',
        'array': Array.isArray(value),
        'object': typeof value === 'object' && value !== null && !Array.isArray(value),
        'null': value === null,
        'undefined': value === undefined
    };
    
    return typeMap[type] || false;
}

/**
 * 验证范围
 * @param {number} value - 数值
 * @param {number} min - 最小值
 * @param {number} max - 最大值
 * @returns {boolean} - 是否在范围内
 */
function validateRange(value, min, max) {
    const num = parseFloat(value);
    if (isNaN(num)) return false;
    
    return num >= min && num <= max;
}

/**
 * 验证字符串长度
 * @param {string} str - 字符串
 * @param {number} minLength - 最小长度
 * @param {number} maxLength - 最大长度
 * @returns {boolean} - 长度是否有效
 */
function validateLength(str, minLength, maxLength) {
    if (typeof str !== 'string') return false;
    
    const length = str.length;
    return length >= minLength && (maxLength === undefined || length <= maxLength);
}

module.exports = {
    isValidEmail,
    validatePasswordStrength,
    validateType,
    validateRange,
    validateLength
};