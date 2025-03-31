const jwt = require('jsonwebtoken');

const authMiddleware = async (ctx, next) => {
    try {
        const token = ctx.headers.authorization?.split(" ")[1]; 
        if (!token) {
            ctx.status = 401;
            ctx.body = { error: "No token provided" };
            return;
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        ctx.state.user = decoded; // Store user data in request state

        await next(); // Continue to next middleware/route
    } catch (error) {
        ctx.status = 401;
        ctx.body = { error: "Unauthorized - Invalid token" };
    }
};

// Middleware to check if user is an admin
const adminMiddleware = async (ctx, next) => {
    if (!ctx.state.user || ctx.state.user.role !== 'admin') {
        ctx.status = 403;
        ctx.body = { error: "Forbidden - Admins only" };
        return;
    }
    await next();
};

module.exports = { authMiddleware, adminMiddleware };
