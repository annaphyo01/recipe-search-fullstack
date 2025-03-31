const request = require('supertest');
const app = require('../index'); 
const pool = require('../db'); 

let userToken;
let mealPlanId;

beforeAll(async () => {
  // Create test user (register)
  await request(app.callback())
    .post('/register')
    .send({
      username: 'testuser',
      email: 'testuser@example.com',
      password: 'password123',
    });

  const loginResponse = await request(app.callback())
    .post('/login')
    .send({
      email: 'testuser@example.com',
      password: 'password123',
    });

  userToken = loginResponse.body.token;
});

afterAll(async () => {
  // Cleanup
  await pool.query('DELETE FROM meal_plans WHERE user_id = (SELECT id FROM users WHERE email = ?)', ['testuser@example.com']);
  await pool.query('DELETE FROM users WHERE email = ?', ['testuser@example.com']);
  await pool.end();
});

describe('Meal Plans API', () => {
  test('POST /mealplans - Create a new meal plan', async () => {
    const response = await request(app.callback())
      .post('/mealplans')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        name: 'Weekly Plan',
        start_date: '2025-04-01',
        end_date: '2025-04-07',
        notes: 'Healthy eating week',
      });

    expect(response.statusCode).toBe(201);
    expect(response.body).toHaveProperty('id');
    mealPlanId = response.body.id;
  });

  test('GET /mealplans - Retrieve all meal plans for the user', async () => {
    const response = await request(app.callback())
      .get('/mealplans')
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThan(0);
  });

  test('PUT /mealplans/:id - Update a meal plan', async () => {
    const response = await request(app.callback())
      .put(`/mealplans/${mealPlanId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        name: 'Updated Weekly Plan',
        start_date: '2025-04-01',
        end_date: '2025-04-07',
        notes: 'Updated notes',
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe('Meal plan updated successfully');
  });

  test('DELETE /mealplans/:id - Delete a meal plan', async () => {
    const response = await request(app.callback())
      .delete(`/mealplans/${mealPlanId}`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe('Meal plan deleted');
  });
});