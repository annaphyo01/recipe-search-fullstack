const Router = require('koa-router');
const mysql = require('mysql2/promise');
const { authMiddleware, adminMiddleware } = require('../authMiddleware');

const router = new Router({ prefix: '/ingredients' });
const ingredientSchema = require('../schemas/ingredientSchema');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME
});

// GET all ingredients
router.get('/', authMiddleware, async (ctx) => {
  try {
    const [rows] = await pool.query('SELECT * FROM ingredients ORDER BY id DESC');

    const base = `${ctx.protocol}://${ctx.host}/ingredients`;

    const enriched = rows.map(ingredient => ({
      ...ingredient,
      links: [
        { rel: 'self', href: `${base}/${ingredient.id}`, method: 'GET' },
        { rel: 'edit', href: `${base}/${ingredient.id}`, method: 'PUT' },
        { rel: 'delete', href: `${base}/${ingredient.id}`, method: 'DELETE' }
      ]
    }));

    ctx.body = enriched;
  } catch (error) {
    console.error('🔥 Ingredients Fetch Error:', error);
    ctx.status = 500;
    ctx.body = { error: 'Failed to fetch ingredients' };
  }
});


//  POST create ingredient (admin only)
router.post('/', authMiddleware, adminMiddleware, async (ctx) => {
  const { error, value } = ingredientSchema.validate(ctx.request.body);
  if (error) {
    ctx.status = 400;
    ctx.body = { error: error.details[0].message };
    return;
  }

  const { name, unit, calories } = value;

  try {
    const [result] = await pool.query(
      'INSERT INTO ingredients (name, unit, calories) VALUES (?, ?, ?)',
      [name, unit, calories || 0]
    );
    ctx.status = 201;
    ctx.body = { message: 'Ingredient added', id: result.insertId };
  } catch (err) {
    ctx.status = 500;
    ctx.body = { error: 'Failed to add ingredient' };
  }
});


// PUT update ingredient (admin only)
router.put('/:id', authMiddleware, adminMiddleware, async (ctx) => {
  const { error, value } = ingredientSchema.validate(ctx.request.body);
  if (error) {
    ctx.status = 400;
    ctx.body = { error: error.details[0].message };
    return;
  }

  const { name, unit, calories } = value;
  const id = ctx.params.id;

  try {
    const [result] = await pool.query(
      'UPDATE ingredients SET name = ?, unit = ?, calories = ? WHERE id = ?',
      [name, unit, calories || 0, id]
    );

    if (result.affectedRows === 0) {
      ctx.status = 404;
      ctx.body = { error: 'Ingredient not found' };
      return;
    }

    ctx.body = { message: 'Ingredient updated successfully' };
  } catch (err) {
    ctx.status = 500;
    ctx.body = { error: 'Failed to update ingredient' };
  }
});


// DELETE ingredient (admin only)
router.delete('/:id', authMiddleware, adminMiddleware, async (ctx) => {
  const { id } = ctx.params;
  const [result] = await pool.query('DELETE FROM ingredients WHERE id = ?', [id]);

  if (result.affectedRows === 0) {
    ctx.status = 404;
    ctx.body = { error: 'Ingredient not found' };
    return;
  }

  ctx.body = { message: 'Ingredient deleted' };
});

module.exports = router;
