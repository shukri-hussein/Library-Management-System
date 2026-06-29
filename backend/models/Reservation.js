const mongoose = require('mongoose');

const ReservationSchema = new mongoose.Schema({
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
    reservationDate: {
        type: Date,
        default: Date.now
    },
    expiryDate: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ['Pending', 'Fulfilled', 'Cancelled', 'Expired'],
        default: 'Pending'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Reservation', ReservationSchema);