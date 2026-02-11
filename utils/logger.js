/**
 * 日志系统模块
 * 支持不同日志级别、文件输出、格式化输出
 */

const fs = require('fs');
const path = require('path');

// 日志级别
const LOG_LEVELS = {
    ERROR: 0,
    WARN: 1,
    INFO: 2,
    DEBUG: 3
};

// 默认配置
const DEFAULT_CONFIG = {
    level: 'INFO',
    enableConsole: true,
    enableFile: false,
    filePath: './logs/app.log',
    format: 'json',
    maxFileSize: 10 * 1024 * 1024, // 10MB
    maxFiles: 5
};

class Logger {
    constructor(config = {}) {
        this.config = { ...DEFAULT_CONFIG, ...config };
        this.level = LOG_LEVELS[this.config.level.toUpperCase()] || LOG_LEVELS.INFO;
        
        // 确保日志目录存在
        if (this.config.enableFile) {
            const logDir = path.dirname(this.config.filePath);
            if (!fs.existsSync(logDir)) {
                fs.mkdirSync(logDir, { recursive: true });
            }
        }
    }

    /**
     * 格式化日志消息
     * @param {string} level - 日志级别
     * @param {string} message - 消息
     * @param {Object} meta - 元数据
     * @returns {string} - 格式化后的消息
     */
    formatMessage(level, message, meta = {}) {
        const timestamp = new Date().toISOString();
        const logEntry = {
            timestamp,
            level,
            message,
            ...meta
        };

        if (this.config.format === 'json') {
            return JSON.stringify(logEntry);
        } else {
            const metaStr = Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta)}` : '';
            return `[${timestamp}] ${level}: ${message}${metaStr}`;
        }
    }

    /**
     * 输出日志
     * @param {string} level - 日志级别
     * @param {string} message - 消息
     * @param {Object} meta - 元数据
     */
    log(level, message, meta = {}) {
        const levelNum = LOG_LEVELS[level.toUpperCase()];
        
        if (levelNum === undefined || levelNum > this.level) {
            return;
        }

        const formattedMessage = this.formatMessage(level, message, meta);

        // 控制台输出
        if (this.config.enableConsole) {
            console.log(formattedMessage);
        }

        // 文件输出
        if (this.config.enableFile) {
            this.writeToFile(formattedMessage);
        }
    }

    /**
     * 写入文件
     * @param {string} message - 消息
     */
    writeToFile(message) {
        try {
            // 检查文件大小
            if (fs.existsSync(this.config.filePath)) {
                const stats = fs.statSync(this.config.filePath);
                if (stats.size >= this.config.maxFileSize) {
                    this.rotateFile();
                }
            }

            // 追加写入
            fs.appendFileSync(this.config.filePath, message + '\n');
        } catch (error) {
            console.error('Failed to write to log file:', error);
        }
    }

    /**
     * 文件轮转
     */
    rotateFile() {
        try {
            if (fs.existsSync(this.config.filePath)) {
                // 备份当前文件
                const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
                const backupPath = `${this.config.filePath}.${timestamp}`;
                fs.renameSync(this.config.filePath, backupPath);

                // 删除旧文件
                this.cleanOldFiles();
            }
        } catch (error) {
            console.error('Failed to rotate log file:', error);
        }
    }

    /**
     * 清理旧文件
     */
    cleanOldFiles() {
        try {
            const logDir = path.dirname(this.config.filePath);
            const files = fs.readdirSync(logDir);
            
            const baseName = path.basename(this.config.filePath);
            const logFiles = files
                .filter(file => file.startsWith(baseName))
                .map(file => ({
                    name: file,
                    path: path.join(logDir, file),
                    time: fs.statSync(path.join(logDir, file)).mtime
                }))
                .sort((a, b) => b.time - a.time);

            // 删除超出限制的文件
            const filesToDelete = logFiles.slice(this.config.maxFiles);
            filesToDelete.forEach(file => {
                fs.unlinkSync(file.path);
            });
        } catch (error) {
            console.error('Failed to clean old log files:', error);
        }
    }

    // 便捷方法
    error(message, meta = {}) {
        this.log('ERROR', message, meta);
    }

    warn(message, meta = {}) {
        this.log('WARN', message, meta);
    }

    info(message, meta = {}) {
        this.log('INFO', message, meta);
    }

    debug(message, meta = {}) {
        this.log('DEBUG', message, meta);
    }
}

// 创建默认实例
const logger = new Logger();

module.exports = logger;