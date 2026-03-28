const request = require('supertest');
const app = require('../src/app');
const { pool } = require('../src/config/db');

describe('Auth API', () => {
  beforeEach(async () => {
    await pool.query('DELETE FROM users');
  });

  it('should register a user', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'test@pharmaline.com', password: 'password123', role: 'supplier' });
    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('test@pharmaline.com');
  });

  it('should login a user', async () => {
    await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'test@pharmaline.com', password: 'password123', role: 'supplier' });
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'test@pharmaline.com', password: 'password123' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });
});