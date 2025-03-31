const rateLimit = require('koa-ratelimit');
const Redis = require('ioredis');


const db = new Map();

const rateLimitMiddleware = rateLimit({
  driver: 'memory',
  db: db,
  duration: 60000, 
  errorMessage: 'Too many requests, please try again later.',
  max: 100, // limit each IP to 100 requests per minute
  disableHeader: false,
});

module.exports = rateLimitMiddleware;
