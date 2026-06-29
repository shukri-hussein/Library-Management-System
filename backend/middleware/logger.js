const Log = require('../models/Log');

exports.logActivity = (action) => {
    return async (req, res, next) => {
        try {
            await Log.create({
                user: req.user?.id,
                action: action,
                details: req.body,
                ip: req.ip,
                userAgent: req.headers['user-agent']
            });
        } catch (error) {
            console.error('Log error:', error);
        }
        next();
    };
};