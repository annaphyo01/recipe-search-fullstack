const Router = require('koa-router');
const mysql = require('mysql2/promise');
const { authMiddleware, adminMiddleware } = require('../authMiddleware');
const router = new Router({ prefix: '/recipes' });

//Database connection 
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME,
  charset: 'utf8mb4'
});

// HATEOAS Link Generator
const generateLinks = (ctx, id) => {
  const base = `${ctx.protocol}://${ctx.host}/recipes`;
  return [
    { rel: 'self', href: `${base}/${id}`, method: 'GET' },
    { rel: 'edit', href: `${base}/${id}`, method: 'PUT' },
    { rel: 'delete', href: `${base}/${id}`, method: 'DELETE' }
  ];
};

// GET ALL RECIPES (ONLY LOGGED IN USERS CAN VIEW)
router.get('/', authMiddleware, async (ctx) => {
  try {
    const [recipes] = await pool.query('SELECT * FROM recipes ORDER BY created_at DESC');
    const enriched = recipes.map(recipe => ({
      ...recipe,
      links: generateLinks(ctx, recipe.id)
    }));
    ctx.body = enriched;
  } catch (error) {
    ctx.status = 500;
    ctx.body = { error: 'Failed to fetch recipes' };
  }
});

// SEARCH RECIPES BY NAME
router.get('/search', authMiddleware, async (ctx) => {
  try {
    const { query } = ctx.query;
    if (!query || query.trim() === '') {
      ctx.status = 400;
      ctx.body = { error: 'Search query required' };
      return;
    }

    const [recipes] = await pool.query(
      'SELECT * FROM recipes WHERE name LIKE ? ORDER BY name ASC',
      [`%${query}%`]
    );

    const enriched = recipes.map(recipe => ({
      ...recipe,
      links: generateLinks(ctx, recipe.id)
    }));

    ctx.body = enriched.length > 0 ? enriched : { message: `No recipes found for "${query}"` };
  } catch (error) {
    ctx.status = 500;
    ctx.body = { error: 'Search failed' };
  }
});

// GET SINGLE RECIPE
router.get('/:id', authMiddleware, async (ctx) => {
  try {
    const recipeId = ctx.params.id;
    const [recipes] = await pool.query('SELECT * FROM recipes WHERE id = ?', [recipeId]);

    if (recipes.length === 0) {
      ctx.status = 404;
      ctx.body = { error: 'Recipe not found' };
      return;
    }

    const recipe = recipes[0];
    recipe.links = generateLinks(ctx, recipe.id);

    ctx.body = recipe;
  } catch (error) {
    ctx.status = 500;
    ctx.body = { error: 'Failed to fetch recipe' };
  }
});

// CREATE RECIPE (Admin Only)
router.post('/', authMiddleware, adminMiddleware, async (ctx) => {
  try {
    const recipeSchema = require('../schemas/recipeSchema');

    const { error, value } = recipeSchema.validate(ctx.request.body);
    if (error) {
      ctx.status = 400;
      ctx.body = { error: error.details[0].message };
      return;
    }

    const { name, ingredients, instructions } = value;
    const userId = ctx.state.user.id; 

    const [result] = await pool.query(
      'INSERT INTO recipes (name, ingredients, instructions, user_id) VALUES (?, ?, ?, ?)',
      [name, ingredients, instructions, userId]
    );

    ctx.status = 201;
    ctx.body = {
      message: 'Recipe created successfully',
      id: result.insertId,
      links: generateLinks(ctx, result.insertId)
    };
  } catch (error) {
    ctx.status = 500;
    ctx.body = { error: 'Failed to create recipe' };
  }
});

// UPDATE RECIPE (Admin Only)
router.put('/:id', authMiddleware, adminMiddleware, async (ctx) => {
  try {
    const recipeId = ctx.params.id;
    const recipeSchema = require('../schemas/recipeSchema');
    const { error, value } = recipeSchema.validate(ctx.request.body);

    if (error) {
      ctx.status = 400;
      ctx.body = { error: error.details[0].message };
      return;
    }

    const { name, ingredients, instructions } = value;


    const [result] = await pool.query(
      'UPDATE recipes SET name = ?, ingredients = ?, instructions = ? WHERE id = ?',
      [name, ingredients, instructions, recipeId]
    );

    if (result.affectedRows === 0) {
      ctx.status = 404;
      ctx.body = { error: 'Recipe not found' };
      return;
    }

    ctx.body = {
      message: 'Recipe updated successfully',
      links: generateLinks(ctx, recipeId)
    };
  } catch (error) {
    ctx.status = 500;
    ctx.body = { error: 'Failed to update recipe' };
  }
});

// DELETE RECIPE (Admin Only)
router.delete('/:id', authMiddleware, adminMiddleware, async (ctx) => {
  try {
    const recipeId = ctx.params.id;

    const [result] = await pool.query('DELETE FROM recipes WHERE id = ?', [recipeId]);

    if (result.affectedRows === 0) {
      ctx.status = 404;
      ctx.body = { error: 'Recipe not found' };
      return;
    }

    const base = `${ctx.protocol}://${ctx.host}${ctx.router.prefix}`;
    ctx.body = {
      message: 'Recipe deleted successfully',
      links: [
        { rel: 'all', href: base, method: 'GET' },
        { rel: 'create', href: base, method: 'POST' }
      ]
    };
  } catch (error) {
    ctx.status = 500;
    ctx.body = { error: 'Failed to delete recipe' };
  }
});

module.exports = router;
