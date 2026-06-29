const Joi = require('joi');

exports.validateBook = (data) => {
    const schema = Joi.object({
        title: Joi.string().required().min(3).max(200),
        author: Joi.string().required().min(2).max(100),
        isbn: Joi.string().required().pattern(/^[0-9-]{10,17}$/),
        category: Joi.string().required(),
        description: Joi.string().required().min(10),
        publisher: Joi.string().required(),
        publicationYear: Joi.number().required().min(1000).max(new Date().getFullYear()),
        totalCopies: Joi.number().required().min(1)
    });
    
    return schema.validate(data);
};

exports.validateMember = (data) => {
    const schema = Joi.object({
        firstName: Joi.string().required().min(2).max(50),
        lastName: Joi.string().required().min(2).max(50),
        email: Joi.string().required().email(),
        phone: Joi.string().required().pattern(/^[0-9]{10,15}$/),
        memberType: Joi.string().valid('Student', 'Staff', 'Faculty', 'Regular')
    });
    
    return schema.validate(data);
};

exports.validateBorrow = (data) => {
    const schema = Joi.object({
        bookId: Joi.string().required(),
        memberId: Joi.string().required(),
        dueDate: Joi.date().iso()
    });
    
    return schema.validate(data);
};