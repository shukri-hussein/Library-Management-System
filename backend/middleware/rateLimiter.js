const rateLimit = require('express-rate-limit');

// ============================================
// GENERAL RATE LIMIT - 100 requests per 15 minutes
// ============================================
exports.generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
    message: {
        success: false,
        message: 'Too many requests from this IP, please try again after 15 minutes'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

// ============================================
// LOGIN RATE LIMIT - 5 attempts per 15 minutes
// ============================================
exports.loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5,
    message: {
        success: false,
        message: 'Too many login attempts, please try again after 15 minutes'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

// ============================================
// STRICT RATE LIMIT - 10 requests per hour
// ============================================
exports.strictLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10,
    message: {
        success: false,
        message: 'Too many requests, please try again after 1 hour'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

// ============================================
// BORROW RATE LIMIT - 20 requests per hour
// ============================================
exports.borrowLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 20,
    message: {
        success: false,
        message: 'Too many borrow requests, please try again after 1 hour'
    },
    standardHeaders: true,
    legacyHeaders: false,
});