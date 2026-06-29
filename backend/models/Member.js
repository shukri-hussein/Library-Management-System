const mongoose = require('mongoose');

const MemberSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: [true, 'First name is required'],
        trim: true
    },
    lastName: {
        type: String,
        required: [true, 'Last name is required'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true
    },
    phone: {
        type: String,
        required: [true, 'Phone is required'],
        trim: true
    },
    address: {
        street: String,
        city: String,
        state: String,
        zipCode: String
    },
    memberType: {
        type: String,
        enum: ['Student', 'Staff', 'Faculty', 'Regular'],
        default: 'Student'
    },
    memberId: {
        type: String,
        unique: true
    },
    membershipDate: {
        type: Date,
        default: Date.now
    },
    expiryDate: {
        type: Date,
        default: function() {
            const date = new Date();
            date.setFullYear(date.getFullYear() + 1);
            return date;
        }
    },
    isActive: {
        type: Boolean,
        default: true
    },
    totalBorrowed: {
        type: Number,
        default: 0
    },
    currentBorrowed: {
        type: Number,
        default: 0
    },
    maxBorrowLimit: {
        type: Number,
        default: 5
    },
    fines: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// No pre-save hook - we'll generate memberId in controller
module.exports = mongoose.model('Member', MemberSchema);