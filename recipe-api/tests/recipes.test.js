const request = require('supertest');
const bcrypt = require('bcrypt');
const app = require('../index');
const pool = require('../db');
require('dotenv').config({ path: '.env.test' });

let adminToken;
let createdRecipeId;

beforeAll(async () => {
  const hashedPassword = await bcrypt.hash('password123', 10);

  await pool.query(`
    INSERT INTO users (username, email, password, role)
    VALUES (?, ?, ?, 'admin')
    ON DUPLICATE KEY UPDATE password = VALUES(password)
  `, ['adminuser', 'admin@example.com', hashedPassword]);

  const res = await request(app.callback())
    .post('/login')
    .send({ email: 'admin@example.com', password: 'password123' });

  expect(res.statusCode).toBe(200);
  adminToken = res.body.token;
});

describe('Recipe API (Test DB)', () => {
  it('POST /recipes - should create a recipe (admin)', async () => {
    const res = await request(app.callback())
      .post('/recipes')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Test Recipe',
        ingredients: '1 egg, 2 slices of bread',
        instructions: 'Cook the egg and serve with toast.'
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    createdRecipeId = res.body.id;
  });

  it('GET /recipes/search?query=Test - should find matching recipe(s)', async () => {
    const res = await request(app.callback())
      .get('/recipes/search?query=Test')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body[0].name).toMatch(/Test/i);
  });
  
  it('GET /recipes/search?query=DoesNotExist - should return message if no recipes found', async () => {
    const res = await request(app.callback())
      .get('/recipes/search?query=DoesNotExist')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('message');
    expect(res.body.message).toMatch(/no recipes found/i); // case-insensitive match
  });

  it('GET /recipes - should return all recipes', async () => {
    const res = await request(app.callback())
      .get('/recipes')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /recipes/:id - should return the created recipe', async () => {
    const res = await request(app.callback())
      .get(`/recipes/${createdRecipeId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.name).toBe('Test Recipe');
  });

  it('PUT /recipes/:id - should update the recipe', async () => {
    const res = await request(app.callback())
      .put(`/recipes/${createdRecipeId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Updated Test Recipe',
        ingredients: '2 eggs, 2 slices of bread',
        instructions: 'Cook everything together.'
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe('Recipe updated successfully');
  });

  it('DELETE /recipes/:id - should delete the recipe', async () => {
    const res = await request(app.callback())
      .delete(`/recipes/${createdRecipeId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe('Recipe deleted successfully');
  });
});

afterAll(async () => {
  await pool.query(`DELETE FROM users WHERE email = 'admin@example.com'`);
  await pool.query(`DELETE FROM recipes WHERE name LIKE 'Test Recipe%'`);
  await pool.end();
});
