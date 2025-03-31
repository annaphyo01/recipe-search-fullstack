require('dotenv').config();
const loggerMiddleware = require('./middleware/loggerMiddleware');
const etagMiddleware = require('./middleware/etagMiddleware');
const contentNegotiationMiddleware = require('./middleware/contentNegotiationMiddleware');
const securityHeadersMiddleware = require('./middleware/securityHeadersMiddleware');
const rateLimitMiddleware = require('./middleware/rateLimitMiddleware');
const Koa = require('koa');
const Router = require('koa-router');
const bodyParser = require('koa-bodyparser');
const mysql = require('mysql2/promise');
const cors = require('@koa/cors');

const authRoutes = require('./auth');
const recipeRoutes = require('./routes/recipes');
const ingredientRoutes = require('./routes/ingredients');
const mealPlanRoutes = require('./routes/mealPlans');

const app = new Koa();
const router = new Router();

// MySQL database connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME,
  charset: 'utf8mb4',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test database connection
if (process.env.NODE_ENV !== 'test') {
  (async () => {
    try {
      const connection = await pool.getConnection();
      console.log('Connected to MySQL database');
      connection.release();
    } catch (error) {
      console.error('Database connection failed:', error);
      process.exit(1);
    }
  })();
}


// Middleware
app.use(cors());
app.use(bodyParser());
app.use(loggerMiddleware);
app.use(etagMiddleware);
app.use(securityHeadersMiddleware);
app.use(rateLimitMiddleware);

// Routes
app.use(authRoutes.routes()).use(authRoutes.allowedMethods());
app.use(recipeRoutes.routes()).use(recipeRoutes.allowedMethods());
app.use(ingredientRoutes.routes()).use(ingredientRoutes.allowedMethods());
app.use(mealPlanRoutes.routes()).use(mealPlanRoutes.allowedMethods());

// Middleware 
app.use(contentNegotiationMiddleware);

// Base route
router.get('/', (ctx) => {
  ctx.body = { message: ' Recipe API Service - Welcome!' };
});
app.use(router.routes()).use(router.allowedMethods());

// Export app for testing
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
} else {
  module.exports = app; 
}