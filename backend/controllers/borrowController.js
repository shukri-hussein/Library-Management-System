const Borrow = require('../models/Borrow');
const Book = require('../models/Book');
const Member = require('../models/Member');

// ============================================
// @desc    Borrow a book
// @route   POST /api/borrows
// @access  Private (All authenticated users)
// ============================================
exports.borrowBook = async (req, res) => {
    try {
        const { bookId, memberId, dueDate } = req.body;
        const userId = req.user.id;

        // Validate required fields
        if (!bookId || !memberId) {
            return res.status(400).json({
                success: false,
                message: 'Please provide bookId and memberId'
            });
        }

        // Check if book exists and has available copies
        const book = await Book.findById(bookId);
        if (!book) {
            return res.status(404).json({
                success: false,
                message: 'Book not found'
            });
        }

        if (book.availableCopies < 1) {
            return res.status(400).json({
                success: false,
                message: 'No copies available for this book'
            });
        }

        // Check if member exists and is active
        const member = await Member.findById(memberId);
        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'Member not found'
            });
        }

        if (!member.isActive) {
            return res.status(400).json({
                success: false,
                message: 'Member is not active'
            });
        }

        // Check if member has reached borrow limit
        if (member.currentBorrowed >= member.maxBorrowLimit) {
            return res.status(400).json({
                success: false,
                message: `Member has reached maximum borrow limit (${member.maxBorrowLimit})`
            });
        }

        // Check if member has unpaid fines
        if (member.fines > 0) {
            return res.status(400).json({
                success: false,
                message: `Member has unpaid fines: $${member.fines.toFixed(2)}`
            });
        }

        // Check if member already borrowed this book
        const existingBorrow = await Borrow.findOne({
            book: bookId,
            member: memberId,
            status: 'Borrowed'
        });

        if (existingBorrow) {
            return res.status(400).json({
                success: false,
                message: 'Member has already borrowed this book'
            });
        }

        // Set due date (default 14 days from now)
        const dueDateValue = dueDate ? new Date(dueDate) : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

        // Create borrow record
        const borrow = await Borrow.create({
            book: bookId,
            member: memberId,
            borrowedBy: userId,
            dueDate: dueDateValue,
            borrowDate: new Date()
        });

        // Update book copies
        book.availableCopies -= 1;
        book.borrowedCount += 1;
        await book.save();

        // Update member
        member.currentBorrowed += 1;
        member.totalBorrowed += 1;
        await member.save();

        // Populate the borrow record
        const populatedBorrow = await Borrow.findById(borrow._id)
            .populate('book', 'title author isbn coverImage')
            .populate('member', 'firstName lastName email memberId')
            .populate('borrowedBy', 'name email');

        res.status(201).json({
            success: true,
            message: 'Book borrowed successfully',
            data: populatedBorrow
        });
    } catch (error) {
        console.error('Borrow Book Error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// ============================================
// @desc    Return a book
// @route   PUT /api/borrows/:id/return
// @access  Private (All authenticated users)
// ============================================
exports.returnBook = async (req, res) => {
    try {
        const borrowId = req.params.id;
        const userId = req.user.id;

        // Find borrow record
        const borrow = await Borrow.findById(borrowId);
        if (!borrow) {
            return res.status(404).json({
                success: false,
                message: 'Borrow record not found'
            });
        }

        // Check if already returned
        if (borrow.status === 'Returned') {
            return res.status(400).json({
                success: false,
                message: 'Book already returned'
            });
        }

        // Calculate fine if overdue
        const today = new Date();
        const dueDate = new Date(borrow.dueDate);
        let fine = 0;
        let daysLate = 0;

        if (today > dueDate) {
            daysLate = Math.ceil((today - dueDate) / (1000 * 60 * 60 * 24));
            fine = daysLate * 0.50; // $0.50 per day
        }

        // Update borrow record
        borrow.returnDate = today;
        borrow.status = 'Returned';
        borrow.returnedBy = userId;
        borrow.daysBorrowed = Math.ceil((today - borrow.borrowDate) / (1000 * 60 * 60 * 24));

        if (fine > 0) {
            borrow.fine = fine;
        }

        await borrow.save();

        // Update book copies
        const book = await Book.findById(borrow.book);
        if (book) {
            book.availableCopies += 1;
            await book.save();
        }

        // Update member
        const member = await Member.findById(borrow.member);
        if (member) {
            member.currentBorrowed -= 1;
            if (fine > 0) {
                member.fines += fine;
            }
            await member.save();
        }

        // Populate the borrow record
        const populatedBorrow = await Borrow.findById(borrow._id)
            .populate('book', 'title author isbn coverImage')
            .populate('member', 'firstName lastName email memberId')
            .populate('borrowedBy', 'name email')
            .populate('returnedBy', 'name email');

        res.json({
            success: true,
            message: fine > 0 ? `Book returned with fine: $${fine.toFixed(2)}` : 'Book returned successfully',
            data: populatedBorrow,
            fine: fine,
            daysLate: daysLate
        });
    } catch (error) {
        console.error('Return Book Error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// ============================================
// @desc    Get all borrows
// @route   GET /api/borrows
// @access  Private
// ============================================
exports.getBorrows = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const status = req.query.status || '';
        const search = req.query.search || '';

        const query = {};

        if (status) {
            query.status = status;
        }

        const skip = (page - 1) * limit;

        let borrowsQuery = Borrow.find(query)
            .populate('book', 'title author isbn coverImage')
            .populate('member', 'firstName lastName email memberId')
            .populate('borrowedBy', 'name email')
            .populate('returnedBy', 'name email')
            .sort({ borrowDate: -1 })
            .skip(skip)
            .limit(limit);

        // If search is provided, filter after populate
        let borrows = await borrowsQuery;

        if (search) {
            borrows = borrows.filter(b => 
                b.book.title.toLowerCase().includes(search.toLowerCase()) ||
                b.member.firstName.toLowerCase().includes(search.toLowerCase()) ||
                b.member.lastName.toLowerCase().includes(search.toLowerCase()) ||
                b.member.memberId.toLowerCase().includes(search.toLowerCase())
            );
        }

        const total = await Borrow.countDocuments(query);

        res.json({
            success: true,
            data: borrows,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Get Borrows Error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// ============================================
// @desc    Get single borrow
// @route   GET /api/borrows/:id
// @access  Private
// ============================================
exports.getBorrow = async (req, res) => {
    try {
        const borrow = await Borrow.findById(req.params.id)
            .populate('book', 'title author isbn coverImage')
            .populate('member', 'firstName lastName email memberId')
            .populate('borrowedBy', 'name email')
            .populate('returnedBy', 'name email');

        if (!borrow) {
            return res.status(404).json({
                success: false,
                message: 'Borrow record not found'
            });
        }

        res.json({
            success: true,
            data: borrow
        });
    } catch (error) {
        console.error('Get Borrow Error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// ============================================
// @desc    Get active borrows
// @route   GET /api/borrows/active
// @access  Private
// ============================================
exports.getActiveBorrows = async (req, res) => {
    try {
        const borrows = await Borrow.find({ status: 'Borrowed' })
            .populate('book', 'title author isbn coverImage')
            .populate('member', 'firstName lastName email memberId')
            .populate('borrowedBy', 'name email')
            .sort({ dueDate: 1 });

        res.json({
            success: true,
            count: borrows.length,
            data: borrows
        });
    } catch (error) {
        console.error('Get Active Borrows Error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// ============================================
// @desc    Get overdue borrows
// @route   GET /api/borrows/overdue
// @access  Private
// ============================================
exports.getOverdueBorrows = async (req, res) => {
    try {
        const today = new Date();
        
        const borrows = await Borrow.find({
            status: 'Borrowed',
            dueDate: { $lt: today }
        })
            .populate('book', 'title author isbn coverImage')
            .populate('member', 'firstName lastName email memberId')
            .populate('borrowedBy', 'name email')
            .sort({ dueDate: 1 });

        // Calculate days overdue
        const borrowsWithDays = borrows.map(borrow => {
            const daysOverdue = Math.ceil((today - new Date(borrow.dueDate)) / (1000 * 60 * 60 * 24));
            const fine = daysOverdue * 0.50;
            return {
                ...borrow._doc,
                daysOverdue,
                fine
            };
        });

        res.json({
            success: true,
            count: borrowsWithDays.length,
            data: borrowsWithDays
        });
    } catch (error) {
        console.error('Get Overdue Borrows Error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// ============================================
// @desc    Renew a book (extend due date)
// @route   PUT /api/borrows/:id/renew
// @access  Private (All authenticated users)
// ============================================
exports.renewBorrow = async (req, res) => {
    try {
        const borrowId = req.params.id;
        const { days } = req.body;
        const renewDays = days || 7;

        const borrow = await Borrow.findById(borrowId);
        if (!borrow) {
            return res.status(404).json({
                success: false,
                message: 'Borrow record not found'
            });
        }

        if (borrow.status === 'Returned') {
            return res.status(400).json({
                success: false,
                message: 'Cannot renew returned book'
            });
        }

        if (borrow.status === 'Overdue') {
            return res.status(400).json({
                success: false,
                message: 'Cannot renew overdue book. Please return and pay fine'
            });
        }

        // Extend due date
        const newDueDate = new Date(borrow.dueDate);
        newDueDate.setDate(newDueDate.getDate() + renewDays);
        borrow.dueDate = newDueDate;
        await borrow.save();

        const populatedBorrow = await Borrow.findById(borrow._id)
            .populate('book', 'title author isbn coverImage')
            .populate('member', 'firstName lastName email memberId')
            .populate('borrowedBy', 'name email');

        res.json({
            success: true,
            message: `Book renewed for ${renewDays} days`,
            data: populatedBorrow
        });
    } catch (error) {
        console.error('Renew Borrow Error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// ============================================
// @desc    Pay fine
// @route   PUT /api/borrows/:id/pay-fine
// @access  Private (All authenticated users)
// ============================================
exports.payFine = async (req, res) => {
    try {
        const borrowId = req.params.id;

        const borrow = await Borrow.findById(borrowId);
        if (!borrow) {
            return res.status(404).json({
                success: false,
                message: 'Borrow record not found'
            });
        }

        if (borrow.finePaid) {
            return res.status(400).json({
                success: false,
                message: 'Fine already paid'
            });
        }

        if (borrow.fine === 0) {
            return res.status(400).json({
                success: false,
                message: 'No fine to pay'
            });
        }

        // Update borrow
        borrow.finePaid = true;
        await borrow.save();

        // Update member
        const member = await Member.findById(borrow.member);
        if (member) {
            member.fines -= borrow.fine;
            if (member.fines < 0) member.fines = 0;
            await member.save();
        }

        res.json({
            success: true,
            message: `Fine of $${borrow.fine.toFixed(2)} paid successfully`,
            amount: borrow.fine
        });
    } catch (error) {
        console.error('Pay Fine Error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};