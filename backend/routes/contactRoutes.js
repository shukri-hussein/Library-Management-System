const express = require('express');
const router = express.Router();
const {
    getContactInfo,
    sendContactMessage,
    getAllMessages,
    getMessage,
    replyToMessage,
    deleteMessage,
    getContactStats
} = require('../controllers/contactController');
const { protect, librarian, admin } = require('../middleware/auth');

// ============================================
// CONTACT ROUTES
// ============================================

// Public routes (No authentication required)
router.get('/', getContactInfo);
router.post('/', sendContactMessage);

// Admin routes (Authentication required)
router.get('/stats', protect, librarian, getContactStats);
router.get('/all', protect, librarian, getAllMessages);
router.get('/:id', protect, librarian, getMessage);
router.put('/:id/reply', protect, librarian, replyToMessage);
router.delete('/:id', protect, admin, deleteMessage);

module.exports = router;