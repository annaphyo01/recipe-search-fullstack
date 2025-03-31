const etag = require('etag');

module.exports = async (ctx, next) => {
  await next(); 

  // Only apply to GET requests with successful responses
  if (ctx.method === 'GET' && ctx.status === 200 && ctx.body) {
    const body = typeof ctx.body === 'string' ? ctx.body : JSON.stringify(ctx.body);
    const generatedETag = etag(body);

    // If client sends If-None-Match and it matches, return 304 Not Modified
    if (ctx.headers['if-none-match'] === generatedETag) {
      ctx.status = 304;
      ctx.body = null;
    } else {
      ctx.set('ETag', generatedETag);
    }
  }
};
