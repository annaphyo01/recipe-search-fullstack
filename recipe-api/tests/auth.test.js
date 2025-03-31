const request = require('supertest');
const app = require('../index');
const pool = require('../db');
require('dotenv').config({ path: '.env.test' });

const freshUser = {
  username: 'testuser',
  email: 'testuser@example.com',
  password: 'testpass123',
  role: 'viewer' 
};

beforeAll(async () => {
  // Clean up any leftover test user
  await pool.query(`DELETE FROM users WHERE email = ?`, [freshUser.email]);
});

describe('Auth Routes', () => {
  it('should register a brand new user', async () => {
    const res = await request(app.callback())
      .post('/register')
      .send(freshUser);

    expect(res.statusCode).toBe(201);
    expect(res.body.message).toBe('User registered successfully');
  });

  it('should not allow duplicate registration', async () => {
    const res = await request(app.callback())
      .post('/register')
      .send(freshUser);

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error', 'User with this email already exists');
  });

  it('should login with correct credentials', async () => {
    const res = await request(app.callback())
      .post('/login')
      .send({
        email: freshUser.email,
        password: freshUser.password
      });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body).toHaveProperty('message', 'Login successful');
    expect(res.body).toHaveProperty('role', 'viewer');
  });

  it('should fail login with wrong password', async () => {
    const res = await request(app.callback())
      .post('/login')
      .send({
        email: freshUser.email,
        password: 'wrongpass'
      });

    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty('error', 'Invalid credentials');
  });
});

afterAll(async () => {
  // Clean up the test user
  await pool.query(`DELETE FROM users WHERE email = ?`, [freshUser.email]);
  await pool.end(); // Close DB connection to prevent open handle warnings
});
