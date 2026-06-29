const { validateBook, validateMember, validateBorrow } = require('../validators');

exports.validateBookInput = (req, res, next) => {
    const { error } = validateBook(req.body);
    if (error) {
        return res.status(400).json({
            success: false,
            message: error.details[0].message
        });
    }
    next();
};

exports.validateMemberInput = (req, res, next) => {
    const { error } = validateMember(req.body);
    if (error) {
        return res.status(400).json({
            success: false,
            message: error.details[0].message
        });
    }
    next();
};