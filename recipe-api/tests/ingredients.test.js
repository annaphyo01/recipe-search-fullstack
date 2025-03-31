const request = require('supertest');
const app = require('../index');
const pool = require('../db');
const bcrypt = require('bcrypt');
require('dotenv').config({ path: '.env.test' });

let adminToken;
let viewerToken;
let createdIngredientId;

const adminUser = {
  username: 'adminUser',
  email: 'admin@example.com',
  password: 'adminpass',
  role: 'admin'
};

const viewerUser = {
  username: 'viewerUser',
  email: 'viewer@example.com',
  password: 'viewerpass',
  role: 'viewer'
};

beforeAll(async () => {
  await pool.query(`DELETE FROM users WHERE email IN (?, ?)`, [adminUser.email, viewerUser.email]);
  await pool.query(`DELETE FROM ingredients WHERE name LIKE 'Test Ingredient%'`);

  const hashedAdmin = await bcrypt.hash(adminUser.password, 10);
  const hashedViewer = await bcrypt.hash(viewerUser.password, 10);

  await pool.query(
    `INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)`,
    [adminUser.username, adminUser.email, hashedAdmin, adminUser.role]
  );
  await pool.query(
    `INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)`,
    [viewerUser.username, viewerUser.email, hashedViewer, viewerUser.role]
  );

  const adminRes = await request(app.callback()).post('/login').send({
    email: adminUser.email,
    password: adminUser.password
  });
  adminToken = adminRes.body.token;

  const viewerRes = await request(app.callback()).post('/login').send({
    email: viewerUser.email,
    password: viewerUser.password
  });
  viewerToken = viewerRes.body.token;
});

describe('Ingredients API', () => {
  it('GET /ingredients - should get all ingredients', async () => {
    const res = await request(app.callback())
      .get('/ingredients')
      .set('Authorization', `Bearer ${viewerToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('POST /ingredients - should not allow viewer to create', async () => {
    const res = await request(app.callback())
      .post('/ingredients')
      .set('Authorization', `Bearer ${viewerToken}`)
      .send({
        name: 'Test Ingredient A',
        unit: 'grams',
        calories: 100
      });

    expect(res.statusCode).toBe(403);
  });

  it('POST /ingredients - should allow admin to create', async () => {
    const res = await request(app.callback())
      .post('/ingredients')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Test Ingredient A',
        unit: 'grams',
        calories: 100
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    createdIngredientId = res.body.id;
  });

  it('PUT /ingredients/:id - should update the ingredient (admin)', async () => {
    const res = await request(app.callback())
      .put(`/ingredients/${createdIngredientId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Test Ingredient A+',
        unit: 'grams',
        calories: 120
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe('Ingredient updated successfully');
  });

  it('DELETE /ingredients/:id - should delete the ingredient (admin)', async () => {
    const res = await request(app.callback())
      .delete(`/ingredients/${createdIngredientId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe('Ingredient deleted'); 
  });

  it('POST /ingredients - should fail with invalid body (admin)', async () => {
    const res = await request(app.callback())
      .post('/ingredients')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Invalid Ingredient' }); 

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error');
  });
});

afterAll(async () => {
  await pool.query(`DELETE FROM users WHERE email IN (?, ?)`, [adminUser.email, viewerUser.email]);
  await pool.query(`DELETE FROM ingredients WHERE name LIKE 'Test Ingredient%'`);
  await pool.end();
});
