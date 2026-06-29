const AI = require('../utils/aiAssistant');

// @desc    Chat with AI Assistant
// @route   POST /api/ai/chat
exports.chat = async (req, res) => {
    try {
        const { query } = req.body;
        const userId = req.user.id;
        
        if (!query) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a query'
            });
        }
        
        const response = await AI.processQuery(query, userId);
        
        res.json({
            success: true,
            data: {
                query,
                response
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};