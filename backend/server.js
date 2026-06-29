const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const { generalLimiter, loginLimiter } = require('./middleware/rateLimiter');

// Load env
dotenv.config();

// Connect to database
connectDB();

const app = express();

// ============================================
// MIDDLEWARE
// ============================================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

// ============================================
// RATE LIMITING
// ============================================
app.use('/api/auth/login', loginLimiter);
app.use('/api', generalLimiter);

// ============================================
// SWAGGER DOCUMENTATION (Optional)
// ============================================
try {
    const { swaggerUi, specs } = require('./config/swagger');
    app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(specs));
    console.log('✅ Swagger docs loaded');
} catch (error) {
    console.log('⚠️ Swagger docs not available');
}

// ============================================
// ROUTES
// ============================================
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/books', require('./routes/bookRoutes'));
app.use('/api/members', require('./routes/memberRoutes'));
app.use('/api/borrows', require('./routes/borrowRoutes'));
app.use('/api/contact', require('./routes/contactRoutes'));
// AI Routes (Optional)
try {
    app.use('/api/ai', require('./routes/aiRoutes'));
    console.log('✅ AI routes loaded');
} catch (error) {
    console.log('⚠️ AI routes not available');
}

// ============================================
// HOME
// ============================================
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: '📚 Library Management System API',
        version: '2.0.0',
        endpoints: {
            auth: {
                register: 'POST /api/auth/register',
                login: 'POST /api/auth/login',
                me: 'GET /api/auth/me'
            },
            books: {
                getAll: 'GET /api/books',
                create: 'POST /api/books',
                getOne: 'GET /api/books/:id',
                update: 'PUT /api/books/:id',
                delete: 'DELETE /api/books/:id'
            },
            members: {
                getAll: 'GET /api/members',
                create: 'POST /api/members',
                getOne: 'GET /api/members/:id',
                update: 'PUT /api/members/:id',
                delete: 'DELETE /api/members/:id',
                history: 'GET /api/members/:id/borrow-history'
            },
            borrows: {
                getAll: 'GET /api/borrows',
                borrow: 'POST /api/borrows',
                return: 'PUT /api/borrows/:id/return',
                renew: 'PUT /api/borrows/:id/renew',
                payFine: 'PUT /api/borrows/:id/pay-fine',
                active: 'GET /api/borrows/active',
                overdue: 'GET /api/borrows/overdue'
            }
        },
        docs: '/api/docs'
    });
});

// ============================================
// 404 HANDLER
// ============================================
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.method} ${req.originalUrl} not found`
    });
});

// ============================================
// ERROR HANDLER
// ============================================
app.use((err, req, res, next) => {
    console.error('❌ Error:', err.message);
    console.error('   Stack:', err.stack);
    
    // Handle specific errors
    if (err.name === 'ValidationError') {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }
    
    if (err.name === 'CastError') {
        return res.status(400).json({
            success: false,
            message: 'Invalid ID format'
        });
    }
    
    res.status(500).json({
        success: false,
        message: err.message || 'Something went wrong!'
    });
});

// ============================================
// START SERVER
// ============================================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`\n🚀 Server running on port ${PORT}`);
    console.log(`📚 API URL: http://localhost:${PORT}`);
    console.log(`📖 Docs: http://localhost:${PORT}/api/docs`);
    console.log(`✅ MongoDB Connected`);
    console.log(`🔒 Rate Limiter: Active\n`);
});