const Contact = require('../models/Contact');

// ============================================
// @desc    Get contact info
// @route   GET /api/contact
// @access  Public
// ============================================
exports.getContactInfo = async (req, res) => {
    try {
        res.json({
            success: true,
            data: {
                address: '123 Library Street, Mogadishu, Somalia',
                phone: '+252 61 234 5678',
                email: 'info@library.com',
                workingHours: 'Mon-Fri: 8:00 AM - 6:00 PM'
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ============================================
// @desc    Send contact message
// @route   POST /api/contact
// @access  Public
// ============================================
exports.sendContactMessage = async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;
        const userId = req.user?.id || null;

        // Validate
        if (!name || !email || !message) {
            return res.status(400).json({
                success: false,
                message: 'Please provide name, email and message'
            });
        }

        // Save to database
        const contact = await Contact.create({
            name,
            email,
            subject: subject || '',
            message,
            userId
        });

        console.log('📬 New Contact Message:');
        console.log('   ID:', contact._id);
        console.log('   Name:', name);
        console.log('   Email:', email);
        console.log('   Subject:', subject || 'No subject');
        console.log('   Message:', message);

        res.status(201).json({
            success: true,
            message: 'Message sent successfully! We will get back to you soon.',
            data: contact
        });
    } catch (error) {
        console.error('Contact Error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to send message'
        });
    }
};

// ============================================
// @desc    Get all contact messages (Admin only)
// @route   GET /api/contact/all
// @access  Private (Admin/Librarian)
// ============================================
exports.getAllMessages = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const status = req.query.status || '';
        const search = req.query.search || '';

        const query = {};

        if (status) {
            query.status = status;
        }

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { message: { $regex: search, $options: 'i' } }
            ];
        }

        const skip = (page - 1) * limit;

        const messages = await Contact.find(query)
            .populate('repliedBy', 'name email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Contact.countDocuments(query);

        res.json({
            success: true,
            data: messages,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Get Messages Error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ============================================
// @desc    Get single contact message (Admin only)
// @route   GET /api/contact/:id
// @access  Private (Admin/Librarian)
// ============================================
exports.getMessage = async (req, res) => {
    try {
        const message = await Contact.findById(req.params.id)
            .populate('repliedBy', 'name email');

        if (!message) {
            return res.status(404).json({
                success: false,
                message: 'Message not found'
            });
        }

        // Mark as read if not already
        if (!message.isRead) {
            message.isRead = true;
            message.readAt = Date.now();
            await message.save();
        }

        res.json({
            success: true,
            data: message
        });
    } catch (error) {
        console.error('Get Message Error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ============================================
// @desc    Reply to contact message (Admin only)
// @route   PUT /api/contact/:id/reply
// @access  Private (Admin/Librarian)
// ============================================
exports.replyToMessage = async (req, res) => {
    try {
        const { replyMessage } = req.body;
        const userId = req.user.id;

        if (!replyMessage) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a reply message'
            });
        }

        const message = await Contact.findById(req.params.id);

        if (!message) {
            return res.status(404).json({
                success: false,
                message: 'Message not found'
            });
        }

        message.status = 'replied';
        message.replyMessage = replyMessage;
        message.repliedBy = userId;
        message.repliedAt = Date.now();
        await message.save();

        res.json({
            success: true,
            message: 'Reply sent successfully',
            data: message
        });
    } catch (error) {
        console.error('Reply Error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ============================================
// @desc    Delete contact message (Admin only)
// @route   DELETE /api/contact/:id
// @access  Private (Admin only)
// ============================================
exports.deleteMessage = async (req, res) => {
    try {
        const message = await Contact.findById(req.params.id);

        if (!message) {
            return res.status(404).json({
                success: false,
                message: 'Message not found'
            });
        }

        await message.deleteOne();

        res.json({
            success: true,
            message: 'Message deleted successfully'
        });
    } catch (error) {
        console.error('Delete Message Error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ============================================
// @desc    Get contact statistics (Admin only)
// @route   GET /api/contact/stats
// @access  Private (Admin/Librarian)
// ============================================
exports.getContactStats = async (req, res) => {
    try {
        const total = await Contact.countDocuments();
        const pending = await Contact.countDocuments({ status: 'pending' });
        const read = await Contact.countDocuments({ status: 'read' });
        const replied = await Contact.countDocuments({ status: 'replied' });
        const unread = await Contact.countDocuments({ isRead: false });

        res.json({
            success: true,
            data: {
                total,
                pending,
                read,
                replied,
                unread
            }
        });
    } catch (error) {
        console.error('Get Contact Stats Error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};