const express = require('express');
const router = express.Router();
const {
    createBook,
    getBooks,
    getBook,
    updateBook,
    deleteBook
} = require('../controllers/bookController');
const { protect, librarian, admin } = require('../middleware/auth');

router.route('/')
    .get(getBooks)
    .post(protect, librarian, createBook);

router.route('/:id')
    .get(getBook)
    .put(protect, librarian, updateBook)
    .delete(protect, admin, deleteBook);

module.exports = router;