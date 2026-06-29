const Member = require('../models/Member');
const Borrow = require('../models/Borrow');

// ============================================
// GENERATE MEMBER ID
// ============================================
const generateMemberId = (memberType) => {
    const prefix = memberType.substring(0, 2).toUpperCase();
    const random = Math.floor(1000 + Math.random() * 9000);
    return `${prefix}${random}`;
};

// ============================================
// @desc    Create new member
// @route   POST /api/members
// @access  Private (Librarian/Admin)
// ============================================
// controllers/memberController.js

// ============================================
// CREATE MEMBER - Allow any authenticated user
// ============================================
exports.createMember = async (req, res) => {
    try {
        const { firstName, lastName, email, phone, memberType, address, gender, dateOfBirth } = req.body;

        console.log('📝 Creating member:', email);

        if (!firstName || !lastName || !email || !phone) {
            return res.status(400).json({
                success: false,
                message: 'Please provide firstName, lastName, email and phone'
            });
        }

        // Check if member exists
        const memberExists = await Member.findOne({ email });
        if (memberExists) {
            return res.status(400).json({
                success: false,
                message: 'Member already exists with this email'
            });
        }

        // Generate memberId
        const memberTypeValue = memberType || 'Student';
        const memberId = generateMemberId(memberTypeValue);

        // Calculate expiry date (1 year from now)
        const expiryDate = new Date();
        expiryDate.setFullYear(expiryDate.getFullYear() + 1);

        // Create member
        const member = await Member.create({
            firstName,
            lastName,
            email,
            phone,
            memberType: memberTypeValue,
            memberId: memberId,
            address: address || {},
            gender: gender || '',
            dateOfBirth: dateOfBirth || null,
            expiryDate: expiryDate,
            membershipDate: new Date()
        });

        console.log('✅ Member created:', email);
        console.log('   Member ID:', member.memberId);

        res.status(201).json({
            success: true,
            data: member
        });
    } catch (error) {
        console.error('❌ Create Member Error:', error.message);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// ============================================
// @desc    Get all members
// @route   GET /api/members
// @access  Private
// ============================================
exports.getMembers = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = req.query.search || '';
        const memberType = req.query.memberType || '';
        const isActive = req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined;

        // Build query
        const query = {};

        if (search) {
            query.$or = [
                { firstName: { $regex: search, $options: 'i' } },
                { lastName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { memberId: { $regex: search, $options: 'i' } }
            ];
        }

        if (memberType) {
            query.memberType = memberType;
        }

        if (isActive !== undefined) {
            query.isActive = isActive;
        }

        // Pagination
        const skip = (page - 1) * limit;

        const members = await Member.find(query)
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 });

        const total = await Member.countDocuments(query);

        res.json({
            success: true,
            data: members,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Get Members Error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// ============================================
// @desc    Get single member
// @route   GET /api/members/:id
// @access  Private
// ============================================
exports.getMember = async (req, res) => {
    try {
        const member = await Member.findById(req.params.id);

        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'Member not found'
            });
        }

        res.json({
            success: true,
            data: member
        });
    } catch (error) {
        console.error('Get Member Error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// ============================================
// @desc    Update member
// @route   PUT /api/members/:id
// @access  Private (Librarian/Admin)
// ============================================
exports.updateMember = async (req, res) => {
    try {
        // Check if email is being changed and if it already exists
        if (req.body.email) {
            const existingMember = await Member.findOne({
                email: req.body.email,
                _id: { $ne: req.params.id }
            });

            if (existingMember) {
                return res.status(400).json({
                    success: false,
                    message: 'Email already in use by another member'
                });
            }
        }

        const member = await Member.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'Member not found'
            });
        }

        res.json({
            success: true,
            data: member
        });
    } catch (error) {
        console.error('Update Member Error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// ============================================
// @desc    Delete member (soft delete)
// @route   DELETE /api/members/:id
// @access  Private (Librarian/Admin)
// ============================================
exports.deleteMember = async (req, res) => {
    try {
        const member = await Member.findById(req.params.id);

        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'Member not found'
            });
        }

        // Check if member has active borrows
        const activeBorrow = await Borrow.findOne({
            member: req.params.id,
            status: 'Borrowed'
        });

        if (activeBorrow) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete member with active borrows'
            });
        }

        // Check if member has unpaid fines
        if (member.fines > 0) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete member with unpaid fines'
            });
        }

        // Soft delete - deactivate instead of hard delete
        member.isActive = false;
        await member.save();

        res.json({
            success: true,
            message: 'Member deactivated successfully'
        });
    } catch (error) {
        console.error('Delete Member Error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// ============================================
// @desc    Get member borrow history
// @route   GET /api/members/:id/borrow-history
// @access  Private
// ============================================
exports.getMemberBorrowHistory = async (req, res) => {
    try {
        const member = await Member.findById(req.params.id);

        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'Member not found'
            });
        }

        const borrows = await Borrow.find({ member: req.params.id })
            .populate('book', 'title author isbn coverImage')
            .populate('borrowedBy', 'name email')
            .populate('returnedBy', 'name email')
            .sort({ borrowDate: -1 });

        res.json({
            success: true,
            data: {
                member: member,
                borrowHistory: borrows,
                stats: {
                    totalBorrowed: member.totalBorrowed,
                    currentBorrowed: member.currentBorrowed,
                    totalFines: member.fines
                }
            }
        });
    } catch (error) {
        console.error('Get Member Borrow History Error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// ============================================
// @desc    Get member by member ID
// @route   GET /api/members/memberId/:memberId
// @access  Private
// ============================================
exports.getMemberByMemberId = async (req, res) => {
    try {
        const member = await Member.findOne({ memberId: req.params.memberId });

        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'Member not found'
            });
        }

        res.json({
            success: true,
            data: member
        });
    } catch (error) {
        console.error('Get Member By MemberId Error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// ============================================
// @desc    Get member statistics
// @route   GET /api/members/stats
// @access  Private
// ============================================
exports.getMemberStats = async (req, res) => {
    try {
        const totalMembers = await Member.countDocuments();
        const activeMembers = await Member.countDocuments({ isActive: true });
        const inactiveMembers = await Member.countDocuments({ isActive: false });

        const studentMembers = await Member.countDocuments({ memberType: 'Student' });
        const staffMembers = await Member.countDocuments({ memberType: 'Staff' });
        const facultyMembers = await Member.countDocuments({ memberType: 'Faculty' });
        const regularMembers = await Member.countDocuments({ memberType: 'Regular' });

        res.json({
            success: true,
            data: {
                total: totalMembers,
                active: activeMembers,
                inactive: inactiveMembers,
                byType: {
                    Student: studentMembers,
                    Staff: staffMembers,
                    Faculty: facultyMembers,
                    Regular: regularMembers
                }
            }
        });
    } catch (error) {
        console.error('Get Member Stats Error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};