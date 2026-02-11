const express = require('express');
const _ = require('lodash');
const moment = require('moment');

// 导入新模块
const validator = require('./utils/validator');
const logger = require('./utils/logger');
const config = require('./config/config');

const app = express();
const PORT = process.env.PORT || config.get('port', 3000);

// 中间件
app.use(express.json());
app.use(express.static('public'));

// 日志中间件
app.use((req, res, next) => {
    logger.info(`${req.method} ${req.path} - ${req.ip}`);
    next();
});

// 数据存储
let tasks = [];
let users = [];

// 数据验证函数
function validateTask(task) {
    const errors = [];
    
    if (!task.title || task.title.trim() === '') {
        errors.push('Title is required');
    }
    
    if (task.description && task.description.length > 1000) {
        errors.push('Description must be less than 1000 characters');
    }
    
    return {
        isValid: errors.length === 0,
        errors
    };
}

function validateUser(user) {
    const errors = [];
    
    if (!user.name || user.name.trim() === '') {
        errors.push('Name is required');
    }
    
    if (!user.email || !validator.isValidEmail(user.email)) {
        errors.push('Valid email is required');
    }
    
    return {
        isValid: errors.length === 0,
        errors
    };
}

// API路由
app.get('/api/health', (req, res) => {
    try {
        const health = {
            status: 'healthy',
            timestamp: moment().format(),
            uptime: process.uptime(),
            environment: config.get('environment', 'development'),
            version: config.get('version', '1.0.0')
        };
        
        logger.info('Health check performed', health);
        res.json(health);
    } catch (error) {
        logger.error('Health check failed', error);
        res.status(500).json({ error: 'Health check failed' });
    }
});

app.get('/api/tasks', (req, res) => {
    try {
        logger.info('Tasks requested', { count: tasks.length });
        res.json(tasks);
    } catch (error) {
        logger.error('Failed to get tasks', error);
        res.status(500).json({ error: 'Failed to get tasks' });
    }
});

app.post('/api/tasks', (req, res) => {
    try {
        const validation = validateTask(req.body);
        
        if (!validation.isValid) {
            logger.warn('Task validation failed', { errors: validation.errors });
            return res.status(400).json({ errors: validation.errors });
        }
        
        const task = {
            id: Date.now(),
            title: req.body.title,
            description: req.body.description || '',
            completed: false,
            createdAt: moment().format(),
            updatedAt: moment().format()
        };
        
        tasks.push(task);
        logger.info('Task created', { taskId: task.id });
        res.status(201).json(task);
    } catch (error) {
        logger.error('Failed to create task', error);
        res.status(500).json({ error: 'Failed to create task' });
    }
});

app.put('/api/tasks/:id', (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const task = tasks.find(t => t.id === id);
        
        if (!task) {
            logger.warn('Task not found', { taskId: id });
            return res.status(404).json({ error: 'Task not found' });
        }
        
        const validation = validateTask(req.body);
        
        if (!validation.isValid) {
            logger.warn('Task update validation failed', { taskId: id, errors: validation.errors });
            return res.status(400).json({ errors: validation.errors });
        }
        
        task.title = req.body.title || task.title;
        task.description = req.body.description || task.description;
        task.completed = req.body.completed || task.completed;
        task.updatedAt = moment().format();
        
        logger.info('Task updated', { taskId: id });
        res.json(task);
    } catch (error) {
        logger.error('Failed to update task', error);
        res.status(500).json({ error: 'Failed to update task' });
    }
});

app.delete('/api/tasks/:id', (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const taskIndex = tasks.findIndex(t => t.id === id);
        
        if (taskIndex === -1) {
            logger.warn('Task not found for deletion', { taskId: id });
            return res.status(404).json({ error: 'Task not found' });
        }
        
        tasks.splice(taskIndex, 1);
        logger.info('Task deleted', { taskId: id });
        res.status(204).send();
    } catch (error) {
        logger.error('Failed to delete task', error);
        res.status(500).json({ error: 'Failed to delete task' });
    }
});

// 用户管理
app.get('/api/users', (req, res) => {
    try {
        logger.info('Users requested', { count: users.length });
        res.json(users);
    } catch (error) {
        logger.error('Failed to get users', error);
        res.status(500).json({ error: 'Failed to get users' });
    }
});

app.post('/api/users', (req, res) => {
    try {
        const validation = validateUser(req.body);
        
        if (!validation.isValid) {
            logger.warn('User validation failed', { errors: validation.errors });
            return res.status(400).json({ errors: validation.errors });
        }
        
        // 检查邮箱是否已存在
        const existingUser = users.find(u => u.email === req.body.email);
        if (existingUser) {
            logger.warn('Email already exists', { email: req.body.email });
            return res.status(400).json({ error: 'Email already exists' });
        }
        
        const user = {
            id: Date.now(),
            name: req.body.name,
            email: req.body.email,
            createdAt: moment().format(),
            updatedAt: moment().format()
        };
        
        users.push(user);
        logger.info('User created', { userId: user.id });
        res.status(201).json(user);
    } catch (error) {
        logger.error('Failed to create user', error);
        res.status(500).json({ error: 'Failed to create user' });
    }
});

// 统计信息
app.get('/api/stats', (req, res) => {
    try {
        const stats = {
            totalTasks: tasks.length,
            completedTasks: tasks.filter(t => t.completed).length,
            totalUsers: users.length,
            systemLoad: process.memoryUsage(),
            uptime: process.uptime(),
            environment: config.get('environment', 'development')
        };
        
        logger.info('Stats requested', stats);
        res.json(stats);
    } catch (error) {
        logger.error('Failed to get stats', error);
        res.status(500).json({ error: 'Failed to get stats' });
    }
});

// 错误处理中间件
app.use((err, req, res, next) => {
    logger.error('Unhandled error', err);
    res.status(500).json({ error: 'Internal server error' });
});

// 404处理
app.use((req, res) => {
    logger.warn('Route not found', { path: req.path, method: req.method });
    res.status(404).json({ error: 'Route not found' });
});

// 优雅关闭
process.on('SIGTERM', () => {
    logger.info('SIGTERM received, shutting down gracefully');
    server.close(() => {
        logger.info('Process terminated');
        process.exit(0);
    });
});

const server = app.listen(PORT, () => {
    logger.info(`Coding Agent Practice Server running on port ${PORT}`);
    logger.info(`Environment: ${config.get('environment', 'development')}`);
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
    console.log(`📋 Tasks API: http://localhost:${PORT}/api/tasks`);
    console.log(`👥 Users API: http://localhost:${PORT}/api/users`);
});