const mongoose = require('mongoose');

const BookSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Book title is required'],
        trim: true,
        index: true
    },
    author: {
        type: String,
        required: [true, 'Author is required'],
        trim: true
    },
    isbn: {
        type: String,
        required: [true, 'ISBN is required'],
        unique: true,
        trim: true
    },
    category: {
        type: String,
        required: [true, 'Category is required'],
        enum: ['Fiction', 'Non-Fiction', 'Science', 'Technology', 'History', 
               'Biography', 'Children', 'Religion', 'Academic', 'Reference', 'Other']
    },
    description: {
        type: String,
        required: true
    },
    publisher: {
        type: String,
        required: true
    },
    publicationYear: {
        type: Number,
        required: true
    },
    totalCopies: {
        type: Number,
        required: [true, 'Total copies is required'],
        min: [1, 'Must have at least 1 copy']
    },
    availableCopies: {
        type: Number,
        required: true,
        min: [0, 'Available copies cannot be negative']
    },
    coverImage: {
        type: String,
        default: null
    },
    location: {
        type: String, // Shelf/rack location
        default: 'A1'
    },
    isAvailable: {
        type: Boolean,
        default: true
    },
    borrowedCount: {
        type: Number,
        default: 0
    },
    rating: {
        type: Number,
        min: 0,
        max: 5,
        default: 0
    },
    tags: [String]
}, {
    timestamps: true
});

// Index for search
BookSchema.index({ title: 'text', author: 'text', category: 'text' });

module.exports = mongoose.model('Book', BookSchema);