const Reservation = require('../models/Reservation');
const Book = require('../models/Book');
const Member = require('../models/Member');

exports.reserveBook = async (req, res) => {
    try {
        const { bookId, memberId } = req.body;
        
        // Check if book exists and is available
        const book = await Book.findById(bookId);
        if (!book) {
            return res.status(404).json({
                success: false,
                message: 'Book not found'
            });
        }
        
        if (book.availableCopies > 0) {
            return res.status(400).json({
                success: false,
                message: 'Book is available, please borrow directly'
            });
        }
        
        // Check if member already has reservation
        const existingReservation = await Reservation.findOne({
            book: bookId,
            member: memberId,
            status: 'Pending'
        });
        
        if (existingReservation) {
            return res.status(400).json({
                success: false,
                message: 'You already have a reservation for this book'
            });
        }
        
        // Create reservation (expires in 3 days)
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + 3);
        
        const reservation = await Reservation.create({
            book: bookId,
            member: memberId,
            expiryDate: expiryDate
        });
        
        res.status(201).json({
            success: true,
            data: reservation
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};