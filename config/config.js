/**
 * 配置管理模块
 * 支持环境变量、配置文件、默认值设置
 */

const fs = require('fs');
const path = require('path');

// 默认配置
const DEFAULT_CONFIG = {
    server: {
        port: 3000,
        host: 'localhost'
    },
    database: {
        host: 'localhost',
        port: 5432,
        name: 'coding_agent_practice'
    },
    security: {
        jwtSecret: process.env.JWT_SECRET || 'default-secret-key',
        tokenExpiration: process.env.TOKEN_EXPIRATION || '24h'
    },
    logging: {
        level: process.env.LOG_LEVEL || 'INFO',
        enableConsole: process.env.LOG_ENABLE_CONSOLE !== 'false',
        enableFile: process.env.LOG_ENABLE_FILE === 'true'
    },
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0'
};

class ConfigManager {
    constructor(configPath = './config/config.json') {
        this.configPath = configPath;
        this.config = { ...DEFAULT_CONFIG };
        this.loadConfig();
    }

    /**
     * 加载配置文件
     */
    loadConfig() {
        try {
            if (fs.existsSync(this.configPath)) {
                const fileConfig = JSON.parse(fs.readFileSync(this.configPath, 'utf8'));
                this.mergeConfig(fileConfig);
            }
        } catch (error) {
            console.warn('Failed to load config file:', error.message);
        }
    }

    /**
     * 合并配置
     * @param {Object} newConfig - 新配置
     */
    mergeConfig(newConfig) {
        this.config = this.deepMerge(this.config, newConfig);
    }

    /**
     * 深度合并对象
     * @param {Object} target - 目标对象
     * @param {Object} source - 源对象
     * @returns {Object} - 合并后的对象
     */
    deepMerge(target, source) {
        const result = { ...target };
        
        for (const key in source) {
            if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
                result[key] = this.deepMerge(result[key] || {}, source[key]);
            } else {
                result[key] = source[key];
            }
        }
        
        return result;
    }

    /**
     * 获取配置值
     * @param {string} key - 配置键（支持点号分隔的路径）
     * @param {*} defaultValue - 默认值
     * @returns {*} - 配置值
     */
    get(key, defaultValue = undefined) {
        const keys = key.split('.');
        let value = this.config;
        
        for (const k of keys) {
            if (value && typeof value === 'object' && k in value) {
                value = value[k];
            } else {
                return defaultValue;
            }
        }
        
        return value;
    }

    /**
     * 设置配置值
     * @param {string} key - 配置键
     * @param {*} value - 配置值
     */
    set(key, value) {
        const keys = key.split('.');
        let current = this.config;
        
        for (let i = 0; i < keys.length - 1; i++) {
            const k = keys[i];
            if (!(k in current) || typeof current[k] !== 'object') {
                current[k] = {};
            }
            current = current[k];
        }
        
        current[keys[keys.length - 1]] = value;
    }

    /**
     * 从环境变量加载配置
     */
    loadFromEnv() {
        const envMappings = {
            'PORT': 'server.port',
            'HOST': 'server.host',
            'NODE_ENV': 'environment',
            'DB_HOST': 'database.host',
            'DB_PORT': 'database.port',
            'DB_NAME': 'database.name',
            'LOG_LEVEL': 'logging.level',
            'LOG_ENABLE_CONSOLE': 'logging.enableConsole',
            'LOG_ENABLE_FILE': 'logging.enableFile',
            'JWT_SECRET': 'security.jwtSecret',
            'TOKEN_EXPIRATION': 'security.tokenExpiration'
        };

        for (const [envKey, configKey] of Object.entries(envMappings)) {
            const envValue = process.env[envKey];
            if (envValue !== undefined) {
                this.set(configKey, this.parseValue(envValue));
            }
        }
    }

    /**
     * 解析值类型
     * @param {string} value - 字符串值
     * @returns {*} - 解析后的值
     */
    parseValue(value) {
        // 尝试解析为布尔值
        if (value.toLowerCase() === 'true') return true;
        if (value.toLowerCase() === 'false') return false;
        
        // 尝试解析为数字
        if (/^\d+$/.test(value)) return parseInt(value);
        if (/^\d+\.\d+$/.test(value)) return parseFloat(value);
        
        // 尝试解析为JSON
        try {
            return JSON.parse(value);
        } catch {
            return value;
        }
    }

    /**
     * 保存配置到文件
     */
    save() {
        try {
            const configDir = path.dirname(this.configPath);
            if (!fs.existsSync(configDir)) {
                fs.mkdirSync(configDir, { recursive: true });
            }
            
            fs.writeFileSync(this.configPath, JSON.stringify(this.config, null, 2));
        } catch (error) {
            console.error('Failed to save config file:', error);
        }
    }

    /**
     * 获取所有配置
     * @returns {Object} - 所有配置
     */
    getAll() {
        return { ...this.config };
    }
}

// 创建默认实例
const config = new ConfigManager();

// 从环境变量加载配置
config.loadFromEnv();

module.exports = config;