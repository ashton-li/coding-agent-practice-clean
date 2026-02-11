# Coding Agent Practice Clean Project

这是OpenClaw coding-agent技能的练习项目，展示了一个完整的任务管理系统，正确处理敏感信息。

## 项目特性

- 🚀 Express.js REST API
- 📝 任务管理功能
- 👥 用户管理
- 📊 统计信息
- 🧪 完整的测试套件
- 🔒 数据验证和安全
- 📝 日志系统
- ⚙️ 配置管理
- 📖 API文档
- 🔐 敏感信息安全处理

## 敏感信息处理

本项目正确处理敏感信息：
- ✅ 环境变量存储敏感配置
- ✅ `.gitignore` 排除敏感文件
- ✅ 使用 `.env.example` 提供配置模板
- ✅ GitHub 安全扫描通过

## API端点

### 健康检查
- `GET /api/health` - 系统健康状态

### 任务管理
- `GET /api/tasks` - 获取所有任务
- `POST /api/tasks` - 创建新任务
- `PUT /api/tasks/:id` - 更新任务
- `DELETE /api/tasks/:id` - 删除任务

### 用户管理
- `GET /api/users` - 获取所有用户
- `POST /api/users` - 创建新用户

### 统计信息
- `GET /api/stats` - 系统统计信息

## 运行项目

### 1. 安装依赖
```bash
npm install
```

### 2. 配置环境变量
```bash
# 复制环境变量模板
cp .env.example .env

# 编辑 .env 文件，填入你的配置
vim .env
```

### 3. 运行项目
```bash
# 开发模式
npm run dev

# 生产运行
npm start

# 运行测试
npm test
```

## 环境变量配置

创建 `.env` 文件：

```bash
# GitHub Token (用于部署等操作)
GITHUB_TOKEN=your_github_token_here

# Application Config
NODE_ENV=development
PORT=3000
HOST=localhost

# Database Config
DB_HOST=localhost
DB_PORT=5432
DB_NAME=coding_agent_practice

# Security
JWT_SECRET=your-secret-key-here
TOKEN_EXPIRATION=24h

# Logging
LOG_LEVEL=INFO
LOG_ENABLE_CONSOLE=true
LOG_ENABLE_FILE=false

# Feature Flags
ENABLE_TESTING=true
ENABLE_DEBUG=false
```

## 技术栈

- **后端**: Node.js + Express
- **测试**: Jest + Supertest
- **工具**: ESLint + Prettier
- **验证**: 自定义验证模块
- **日志**: 自定义日志系统
- **配置**: 自定义配置管理
- **安全**: 环境变量 + .gitignore

## 学习目标

1. 理解PTY模式的使用
2. 掌握后台并行处理
3. 学习代码生成和重构
4. 掌握API设计最佳实践
5. 理解测试驱动开发
6. 集成数据验证和日志系统
7. 理解配置管理
8. **掌握敏感信息安全管理**
9. 创建完善的API文档

## 项目结构

```
coding-agent-practice-clean/
├── index.js              # 主应用文件
├── package.json          # 项目配置
├── README.md             # 项目说明
├── test.js               # 测试文件
├── .env.example          # 环境变量模板
├── .gitignore            # Git忽略文件
├── config/               # 配置文件
│   └── config.js        # 配置管理
├── utils/                # 工具模块
│   ├── validator.js     # 数据验证
│   └── logger.js        # 日志系统
└── docs/                # 文档
    └── API.md           # API文档
```

## 使用示例

### 创建任务

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "学习新技能", "description": "完成OpenClaw技能学习"}'
```

### 获取任务列表

```bash
curl http://localhost:3000/api/tasks
```

### 更新任务

```bash
curl -X PUT http://localhost:3000/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'
```

### 创建用户

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "李四", "email": "lisi@example.com"}'
```

## 安全最佳实践

### 敏感信息管理
1. **环境变量**: 使用 `.env` 文件存储敏感信息
2. **.gitignore**: 确保敏感文件不被提交
3. **模板文件**: 提供 `.env.example` 作为配置参考
4. **最小权限**: 只提供必要的权限

### GitHub安全
1. **Push Protection**: 启用GitHub的安全扫描
2. **Secret Scanning**: 检测提交中的敏感信息
3. **代码审查**: 定期检查代码安全性

## 贡献指南

欢迎提交Issue和Pull Request来改进这个项目。

## 开发者

使用OpenClaw coding-agent技能开发

## 许可证

MIT License