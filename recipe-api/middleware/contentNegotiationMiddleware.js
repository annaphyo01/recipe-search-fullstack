const xml = require('xml');
const accepts = require('accepts');

module.exports = async (ctx, next) => {
  await next();

  if (!ctx.body || typeof ctx.body !== 'object') return;

  const isDev = process.env.NODE_ENV !== 'production';
  const accept = isDev ? 'json' : accepts(ctx.req).type(['json', 'xml']);

  if (accept === 'xml') {
    ctx.type = 'application/xml';
    ctx.body = xml({ response: ctx.body });
  } else {
    ctx.type = 'application/json';
  }
};
