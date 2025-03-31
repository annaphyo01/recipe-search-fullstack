require('dotenv').config();
const Router = require('koa-router');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const mysql = require('mysql2/promise');
const { registerSchema, loginSchema } = require('./schemas/authSchema');

const router = new Router();
const SECRET_KEY = process.env.JWT_SECRET;

// MySQL Database Connection
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME
});

// User Registration (Allow Public Registration, Default Role: Viewer)
router.post('/register', async (ctx) => {
  try {
    // Joi Validation
    const { error, value } = registerSchema.validate(ctx.request.body);
    if (error) {
      ctx.status = 400;
      ctx.body = { error: error.details[0].message };
      return;
    }

    const { username, email, password } = value;

    // Check if the email already exists
    const [existingUsers] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);

    if (existingUsers.length > 0) {
      ctx.status = 400;
      ctx.body = { error: 'User with this email already exists' };
      return;
    }

    
    const hashedPassword = await bcrypt.hash(password, 10);

    // Assign Default Role: "viewer"
    const role = 'viewer';

    // Insert user into database
    await pool.query(
      'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
      [username, email, hashedPassword, role]
    );

    ctx.status = 201;
    ctx.body = { message: 'User registered successfully' };
  } catch (error) {
    console.error('❌ Error registering user:', error);
    ctx.status = 500;
    ctx.body = { error: 'Error registering user' };
  }
});

// Admin Registration (Restricted - Only Admins Can Add Admins)
router.post('/register/admin', async (ctx) => {
  try {
    const { error, value } = registerSchema.validate(ctx.request.body);
    if (error) {
      ctx.status = 400;
      ctx.body = { error: error.details[0].message };
      return;
    }

    const { username, email, password } = value;
    const requestingUser = ctx.state.user;

    // Ensure only an admin can create another admin
    if (!requestingUser || requestingUser.role !== 'admin') {
      ctx.status = 403;
      ctx.body = { error: 'Only admins can create new admins' };
      return;
    }

    const [existingUsers] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);

    if (existingUsers.length > 0) {
      ctx.status = 400;
      ctx.body = { error: 'User with this email already exists' };
      return;
    }

    
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert admin user
    await pool.query(
      'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
      [username, email, hashedPassword, 'admin']
    );

    ctx.status = 201;
    ctx.body = { message: 'Admin registered successfully' };
  } catch (error) {
    console.error('❌ Error registering admin:', error);
    ctx.status = 500;
    ctx.body = { error: 'Error registering admin' };
  }
});

// User Login
router.post('/login', async (ctx) => {
  try {
    // Joi Validation
    const { error, value } = loginSchema.validate(ctx.request.body);
    if (error) {
      ctx.status = 400;
      ctx.body = { error: error.details[0].message };
      return;
    }

    const { email, password } = value;

    const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);

    if (users.length === 0) {
      ctx.status = 401;
      ctx.body = { error: 'Invalid credentials' };
      return;
    }

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      ctx.status = 401;
      ctx.body = { error: 'Invalid credentials' };
      return;
    }

    // Generate JWT token including role
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      SECRET_KEY,
      { expiresIn: '2h' } 
    );

    ctx.body = { message: 'Login successful', token, role: user.role };
  } catch (error) {
    console.error('❌ Error logging in:', error);
    ctx.status = 500;
    ctx.body = { error: 'Error logging in' };
  }
});

// Get User Profile (Authenticated Users)
router.get('/profile', async (ctx) => {
  try {
    const requestingUser = ctx.state.user;

    if (!requestingUser) {
      ctx.status = 401;
      ctx.body = { error: 'Unauthorized' };
      return;
    }

    // Fetch user details from the database
    const [users] = await pool.query('SELECT id, username, email, role FROM users WHERE id = ?', [requestingUser.id]);

    if (users.length === 0) {
      ctx.status = 404;
      ctx.body = { error: 'User not found' };
      return;
    }

    ctx.body = users[0];
  } catch (error) {
    console.error('❌ Error fetching profile:', error);
    ctx.status = 500;
    ctx.body = { error: 'Error fetching profile' };
  }
});

module.exports = router;
