const request = require('supertest');
const app = require('./index');

async function basicUsageExample() {
  console.log('=== 基本使用示例 ===');
  
  // 创建任务
  const taskResponse = await request(app)
    .post('/api/tasks')
    .send({ 
      title: '学习OpenClaw技能',
      description: '完成coding-agent技能学习计划'
    });
  
  console.log('创建任务:', taskResponse.body);
  
  // 获取所有任务
  const tasksResponse = await request(app).get('/api/tasks');
  console.log('所有任务:', tasksResponse.body);
  
  // 更新任务
  const updateResponse = await request(app)
    .put(`/api/tasks/${taskResponse.body.id}`)
    .send({ completed: true });
  
  console.log('更新任务:', updateResponse.body);
  
  // 创建用户
  const userResponse = await request(app)
    .post('/api/users')
    .send({ 
      name: '示例用户',
      email: 'example@example.com'
    });
  
  console.log('创建用户:', userResponse.body);
  
  // 获取统计信息
  const statsResponse = await request(app).get('/api/stats');
  console.log('统计信息:', statsResponse.body);
}

basicUsageExample().catch(console.error);