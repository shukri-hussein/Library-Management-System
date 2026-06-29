const mongoose = require('mongoose');

const WaitlistSchema = new mongoose.Schema({
    book: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Book',
        required: true
    },
    member: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Member',
        required: true
    },
    joinDate: {
        type: Date,
        default: Date.now
    },
    position: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['Waiting', 'Notified', 'Fulfilled', 'Cancelled'],
        default: 'Waiting'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Waitlist', WaitlistSchema);