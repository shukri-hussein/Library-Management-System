const express = require('express');
const router = express.Router();
const {
    borrowBook,
    returnBook,
    getBorrows,
    getBorrow,
    getActiveBorrows,
    getOverdueBorrows,
    renewBorrow,
    payFine
} = require('../controllers/borrowController');
const { protect, librarian, admin } = require('../middleware/auth');

// ============================================
// BORROW ROUTES
// ============================================

// Get active borrows - /api/borrows/active (Admin/Librarian only)
router.get('/active', protect, librarian, getActiveBorrows);

// Get overdue borrows - /api/borrows/overdue (Admin/Librarian only)
router.get('/overdue', protect, librarian, getOverdueBorrows);

// Get all borrows - /api/borrows (Admin/Librarian only)
router.get('/', protect, librarian, getBorrows);

// Create borrow - /api/borrows (Any authenticated user)
router.post('/', protect, borrowBook);  // ← librarian ka saar

// Get single borrow - /api/borrows/:id
router.get('/:id', protect, getBorrow);

// Return a book - /api/borrows/:id/return (Any authenticated user)
router.put('/:id/return', protect, returnBook);  // ← librarian ka saar

// Renew a book - /api/borrows/:id/renew (Any authenticated user)
router.put('/:id/renew', protect, renewBorrow);  // ← librarian ka saar

// Pay fine - /api/borrows/:id/pay-fine (Any authenticated user)
router.put('/:id/pay-fine', protect, payFine);  // ← librarian ka saar

module.exports = router;