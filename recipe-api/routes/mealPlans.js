const Router = require('koa-router');
const mysql = require('mysql2/promise');
const { authMiddleware, adminMiddleware } = require('../authMiddleware');

const router = new Router({ prefix: '/mealplans' });
const mealPlanSchema = require('../schemas/mealPlanSchema');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME
});

// GET all meal plans for the user
router.get('/', authMiddleware, async (ctx) => {
  try {
    const userId = ctx.state.user.id;
    const [plans] = await pool.query(
      `SELECT * FROM meal_plans WHERE user_id = ? ORDER BY start_date DESC`,
      [userId]
    );

    const base = `${ctx.protocol}://${ctx.host}/mealplans`;

    const enriched = plans.map(plan => ({
      ...plan,
      links: [
        { rel: 'self', href: `${base}/${plan.id}`, method: 'GET' },
        { rel: 'edit', href: `${base}/${plan.id}`, method: 'PUT' },
        { rel: 'delete', href: `${base}/${plan.id}`, method: 'DELETE' }
      ]
    }));

    ctx.body = enriched;
  } catch (err) {
    console.error('🔥 Meal Plan Fetch Error:', err);
    ctx.status = 500;
    ctx.body = { error: 'Failed to fetch meal plans' };
  }
});


// POST create meal plan
router.post('/', authMiddleware, async (ctx) => {
  const { error, value } = mealPlanSchema.validate(ctx.request.body);
  if (error) {
    ctx.status = 400;
    ctx.body = { error: error.details[0].message };
    return;
  }

  const { name, start_date, end_date, notes } = value;

  try {
    const [result] = await pool.query(
      `INSERT INTO meal_plans (name, start_date, end_date, notes, user_id)
       VALUES (?, ?, ?, ?, ?)`,
      [name, start_date, end_date, notes || '', ctx.state.user.id]
    );

    ctx.status = 201;
    ctx.body = { message: 'Meal plan created', id: result.insertId };
  } catch (err) {
    ctx.status = 500;
    ctx.body = { error: 'Failed to create meal plan' };
  }
});


// PUT update meal plan (only creator can update)
router.put('/:id', authMiddleware, async (ctx) => {
  const { error, value } = mealPlanSchema.validate(ctx.request.body);
  if (error) {
    ctx.status = 400;
    ctx.body = { error: error.details[0].message };
    return;
  }

  const { name, start_date, end_date, notes } = value;
  const id = ctx.params.id;

  try {
    const [result] = await pool.query(
      `UPDATE meal_plans 
       SET name = ?, start_date = ?, end_date = ?, notes = ?
       WHERE id = ? AND user_id = ?`,
      [name, start_date, end_date, notes || '', id, ctx.state.user.id]
    );

    if (result.affectedRows === 0) {
      ctx.status = 404;
      ctx.body = { error: 'Meal plan not found or not owned by user' };
      return;
    }

    ctx.body = { message: 'Meal plan updated successfully' };
  } catch (err) {
    ctx.status = 500;
    ctx.body = { error: 'Failed to update meal plan' };
  }
});

// DELETE meal plan
router.delete('/:id', authMiddleware, async (ctx) => {
  const { id } = ctx.params;
  const userId = ctx.state.user.id;

  const [check] = await pool.query('SELECT * FROM meal_plans WHERE id = ? AND user_id = ?', [id, userId]);
  if (check.length === 0) {
    ctx.status = 403;
    ctx.body = { error: 'Not authorized to delete this meal plan' };
    return;
  }

  await pool.query('DELETE FROM meal_plans WHERE id = ?', [id]);
  ctx.body = { message: 'Meal plan deleted' };
});

module.exports = router;
