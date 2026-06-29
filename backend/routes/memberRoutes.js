const express = require('express');
const router = express.Router();
const {
    createMember,
    getMembers,
    getMember,
    updateMember,
    deleteMember,
    getMemberBorrowHistory,
    getMemberByMemberId,
    getMemberStats
} = require('../controllers/memberController');
const { protect, librarian, admin } = require('../middleware/auth');

// ============================================
// MEMBER ROUTES
// ============================================

// Get member statistics - /api/members/stats
router.get('/stats', protect, getMemberStats);

// Get member by memberId - /api/members/memberId/:memberId
router.get('/memberId/:memberId', protect, getMemberByMemberId);

// Get all members - /api/members (Admin/Librarian only)
router.get('/', protect, librarian, getMembers);

// Create member - /api/members (Any authenticated user)
router.post('/', protect, createMember);  // ← librarian ka saar

// Get single member - /api/members/:id
router.get('/:id', protect, getMember);

// Update member - /api/members/:id (Any authenticated user)
router.put('/:id', protect, updateMember);  // ← librarian ka saar

// Delete member - /api/members/:id (Admin only)
router.delete('/:id', protect, admin, deleteMember);  // ← admin u beddel

// Get member borrow history - /api/members/:id/borrow-history
router.get('/:id/borrow-history', protect, getMemberBorrowHistory);

module.exports = router;