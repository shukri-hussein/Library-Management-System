const mongoose = require('mongoose');

const LogSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    action: {
        type: String,
        enum: ['LOGIN', 'LOGOUT', 'CREATE_BOOK', 'UPDATE_BOOK', 'DELETE_BOOK', 
               'CREATE_MEMBER', 'UPDATE_MEMBER', 'DELETE_MEMBER', 'BORROW', 
               'RETURN', 'PAY_FINE', 'RENEW', 'EXPORT', 'IMPORT'],
        required: true
    },
    details: {
        type: Object,
        default: {}
    },
    ip: String,
    userAgent: String
}, {
    timestamps: true
});

module.exports = mongoose.model('Log', LogSchema);