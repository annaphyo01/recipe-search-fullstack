async function securityHeadersMiddleware(ctx, next) {
    await next();
  
    ctx.set('X-Content-Type-Options', 'nosniff');
    ctx.set('X-Frame-Options', 'DENY');
    ctx.set('X-XSS-Protection', '1; mode=block');
    ctx.set('Referrer-Policy', 'no-referrer');
    ctx.set('Permissions-Policy', 'geolocation=(), microphone=()');
  }
  module.exports = securityHeadersMiddleware;
  