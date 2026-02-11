const request = require('supertest');
const app = require('./index');

describe('Coding Agent Practice API - Enhanced', () => {
  let server;
  
  beforeAll(() => {
    server = app.listen(0);
  });
  
  afterAll(() => {
    server.close();
  });
  
  describe('GET /api/health', () => {
    it('should return health status with environment info', async () => {
      const response = await request(app).get('/api/health');
      expect(response.status).toBe(200);
      expect(response.body.status).toBe('healthy');
      expect(response.body).toHaveProperty('environment');
      expect(response.body).toHaveProperty('version');
    });
  });
  
  describe('Task Management with Validation', () => {
    it('should reject task without title', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .send({ description: 'No title task' });
      
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('errors');
    });
    
    it('should reject task with long description', async () => {
      const longDesc = 'a'.repeat(1001);
      const response = await request(app)
        .post('/api/tasks')
        .send({ title: 'Test', description: longDesc });
      
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('errors');
    });
    
    it('should create a valid task', async () => {
      const taskData = {
        title: 'Valid Test Task',
        description: 'This is a valid task description'
      };
      
      const response = await request(app)
        .post('/api/tasks')
        .send(taskData);
      
      expect(response.status).toBe(201);
      expect(response.body.title).toBe(taskData.title);
      expect(response.body.description).toBe(taskData.description);
      expect(response.body).toHaveProperty('createdAt');
    });
    
    it('should update task completion status', async () => {
      const createResponse = await request(app)
        .post('/api/tasks')
        .send({ title: 'Task to update' });
      
      const taskId = createResponse.body.id;
      
      const updateResponse = await request(app)
        .put(`/api/tasks/${taskId}`)
        .send({ completed: true });
      
      expect(updateResponse.status).toBe(200);
      expect(updateResponse.body.completed).toBe(true);
      expect(updateResponse.body).toHaveProperty('updatedAt');
    });
  });
  
  describe('User Management with Validation', () => {
    it('should reject user without name', async () => {
      const response = await request(app)
        .post('/api/users')
        .send({ email: 'test@example.com' });
      
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('errors');
    });
    
    it('should reject user with invalid email', async () => {
      const response = await request(app)
        .post('/api/users')
        .send({ name: 'Test User', email: 'invalid-email' });
      
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('errors');
    });
    
    it('should reject duplicate email', async () => {
      const userData = {
        name: 'Test User',
        email: 'duplicate@example.com'
      };
      
      // Create first user
      await request(app)
        .post('/api/users')
        .send(userData);
      
      // Try to create user with same email
      const response = await request(app)
        .post('/api/users')
        .send(userData);
      
      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Email already exists');
    });
    
    it('should create a valid user', async () => {
      const userData = {
        name: 'Valid User',
        email: 'valid@example.com'
      };
      
      const response = await request(app)
        .post('/api/users')
        .send(userData);
      
      expect(response.status).toBe(201);
      expect(response.body.name).toBe(userData.name);
      expect(response.body.email).toBe(userData.email);
      expect(response.body).toHaveProperty('createdAt');
    });
  });
  
  describe('Enhanced Statistics', () => {
    it('should return enhanced stats', async () => {
      // Create some test data
      await request(app)
        .post('/api/tasks')
        .send({ title: 'Stats task' });
      
      await request(app)
        .post('/api/users')
        .send({ name: 'Stats user', email: 'stats@example.com' });
      
      const response = await request(app).get('/api/stats');
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('environment');
      expect(response.body).toHaveProperty('systemLoad');
      expect(response.body).toHaveProperty('uptime');
      expect(response.body.totalTasks).toBeGreaterThan(0);
      expect(response.body.totalUsers).toBeGreaterThan(0);
    });
  });
});