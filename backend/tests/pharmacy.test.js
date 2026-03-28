const request = require('supertest');
const app = require('../src/app');
const { pool } = require('../src/config/db');
const jwt = require('jsonwebtoken');

describe('Pharmacy API', () => {
  let adminToken, userId;

  beforeEach(async () => {
    await pool.query('DELETE FROM users');
    const hashedPassword = await require('bcryptjs').hash('password123', 10);
    const admin = await pool.query(
      'INSERT INTO users (email, password, role, verified) VALUES ($1, $2, $3, $4) RETURNING id',
      ['admin@pharmaline.com', hashedPassword, 'admin', true]
    );
    adminToken = jwt.sign({ id: admin.rows[0].id }, process.env.JWT_SECRET);
    const user = await pool.query(
      'INSERT INTO users (email, password, role) VALUES ($1, $2, $3) RETURNING id',
      ['pharmacy@pharmaline.com', hashedPassword, 'pharmacy']
    );
    userId = user.rows[0].id;
  });

  it('should approve a pharmacy', async () => {
    await pool.query(
      'INSERT INTO documents (user_id, type, file_url) VALUES ($1, $2, $3), ($1, $4, $5)',
      [userId, 'pharmacy_license', 'http://example.com/license.pdf', 'pharmacist_id', 'http://example.com/id.pdf']
    );
    const res = await request(app)
      .post(`/api/v1/pharmacy/approve/${userId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Pharmacy verified successfully');
  });
});