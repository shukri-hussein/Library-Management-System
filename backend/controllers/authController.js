const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Generate JWT Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d'
    });
};

// ============================================
// REGISTER - MANUAL HASHING
// ============================================
exports.register = async (req, res) => {
    try {
        const { name, email, password, phone, role } = req.body;

        console.log('📝 Register:', email);

        if (!name || !email || !password || !phone) {
            return res.status(400).json({
                success: false,
                message: 'Please provide name, email, password and phone'
            });
        }

        // Check if user exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({
                success: false,
                message: 'User already exists'
            });
        }

        // Hash password manually
        console.log('🔐 Hashing password for:', email);
        const salt = bcrypt.genSaltSync(10);
        const hashedPassword = bcrypt.hashSync(password, salt);
        console.log('✅ Password hashed successfully');

        // Create user with hashed password
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            phone,
            role: role || 'staff'
        });

        console.log('✅ User created:', email);

        res.status(201).json({
            success: true,
            data: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                token: generateToken(user._id)
            }
        });
    } catch (error) {
        console.error('❌ Register Error:', error.message);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// ============================================
// LOGIN
// ============================================
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        console.log('🔍 Login:', email);

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password'
            });
        }

        // Find user with password
        const user = await User.findOne({ email }).select('+password');
        
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Compare password using bcrypt sync
        const isMatch = bcrypt.compareSync(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Update last login
        user.lastLogin = Date.now();
        await user.save();

        res.json({
            success: true,
            data: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                token: generateToken(user._id)
            }
        });
    } catch (error) {
        console.error('❌ Login Error:', error.message);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// ============================================
// GET CURRENT USER
// ============================================
exports.getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            data: user
        });
    } catch (error) {
        console.error('❌ GetMe Error:', error.message);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};