const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Book = require('../models/Book');
const Member = require('../models/Member');
const Borrow = require('../models/Borrow');

// ============================================
// AI ASSISTANT - FULL VERSION
// ============================================

/**
 * @swagger
 * /api/ai/chat:
 *   post:
 *     summary: Chat with AI Assistant
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               query:
 *                 type: string
 *                 example: "raadi buug ku saabsan Soomaaliya"
 *     responses:
 *       200:
 *         description: AI response
 *       401:
 *         description: Not authorized
 */
router.post('/chat', protect, async (req, res) => {
    try {
        const { query } = req.body;
        
        if (!query) {
            return res.status(400).json({
                success: false,
                message: 'Fadlan soo dir query'
            });
        }

        let response = '';
        const queryLower = query.toLowerCase();

        // ============================================
        // 1. RAADI BUUG (Search Book)
        // ============================================
        if (queryLower.includes('raadi') || queryLower.includes('search') || queryLower.includes('find')) {
            // Extract book title from query
            let searchTerm = query.replace(/raadi|raadso|search|find|buug|book/gi, '').trim();
            
            // If no specific title, ask for more info
            if (!searchTerm || searchTerm.length < 2) {
                response = `🔍 Fadlan ii sheeg magaca buugga ama qoraaga.\n\nTusaale: "raadi buug ku saabsan Soomaaliya"`;
            } else {
                // Search in database
                const books = await Book.find({
                    $or: [
                        { title: { $regex: searchTerm, $options: 'i' } },
                        { author: { $regex: searchTerm, $options: 'i' } },
                        { description: { $regex: searchTerm, $options: 'i' } }
                    ]
                }).limit(5);

                if (books.length === 0) {
                    response = `😕 Ma helin buug ku saabsan "${searchTerm}".\n\nFadlan isku day erayo kale ama hubi higgaada.`;
                } else {
                    response = `📚 Waxaan helay ${books.length} buug(ag):\n\n`;
                    books.forEach((book, i) => {
                        response += `${i+1}. 📖 *${book.title}*\n`;
                        response += `   ✍️ Qoraa: ${book.author}\n`;
                        response += `   📂 Category: ${book.category}\n`;
                        response += `   📍 La heli karo: ${book.availableCopies}/${book.totalCopies} nuqul\n`;
                        response += `   🆔 ID: ${book._id}\n\n`;
                    });
                    response += `\n💡 Si aad u amaahdo, isticmaal: POST /api/borrows`;
                }
            }
        }

        // ============================================
        // 2. BUUG LA HELI KARO (Available Books)
        // ============================================
        else if (queryLower.includes('hel') || queryLower.includes('available') || queryLower.includes('diyaar')) {
            const books = await Book.find({ 
                availableCopies: { $gt: 0 } 
            }).limit(10);

            if (books.length === 0) {
                response = `😕 Dhammaan buugaagtu waa la amaahday.\n\nFadlan soo celi mar kale ama sug.`;
            } else {
                response = `✅ Buugaagta la heli karo (${books.length} buug):\n\n`;
                books.forEach((book, i) => {
                    response += `${i+1}. 📖 *${book.title}*\n`;
                    response += `   ✍️ ${book.author} | 📂 ${book.category}\n`;
                    response += `   📍 ${book.availableCopies} nuqul\n\n`;
                });
            }
        }

        // ============================================
        // 3. AMAAH BUUG (Borrow Book)
        // ============================================
        else if (queryLower.includes('amaah') || queryLower.includes('borrow') || queryLower.includes('qaado')) {
            // Check if user provided book ID
            const bookIdMatch = query.match(/[a-f0-9]{24}/);
            
            if (bookIdMatch) {
                const book = await Book.findById(bookIdMatch[0]);
                if (book) {
                    response = `📖 *${book.title}* - ${book.author}\n\n`;
                    response += `📂 Category: ${book.category}\n`;
                    response += `📍 La heli karo: ${book.availableCopies}/${book.totalCopies}\n\n`;
                    response += `💡 Si aad u amaahdo:\n`;
                    response += `1. Hel Member ID\n`;
                    response += `2. Samee POST /api/borrows\n`;
                    response += `3. Body: { "bookId": "${book._id}", "memberId": "MEMBER_ID" }`;
                } else {
                    response = `❌ Buugga ID "${bookIdMatch[0]}" lama helin.`;
                }
            } else {
                response = `📖 *Sida Buug Loo Amaahdo*\n\n`;
                response += `1. 🔍 Hel buug (raadi)\n`;
                response += `2. 📋 Hel Member ID\n`;
                response += `3. 📝 Samee POST /api/borrows\n`;
                response += `4. 📅 Waqti: 14 maalmood\n`;
                response += `5. 💰 Deyn: $0.50/maalintii haddii aad daahiso\n\n`;
                response += `💡 Tusaale:\n`;
                response += `POST /api/borrows\n`;
                response += `{\n  "bookId": "BOOK_ID",\n  "memberId": "MEMBER_ID"\n}`;
            }
        }

        // ============================================
        // 4. SOO CELI BUUG (Return Book)
        // ============================================
        else if (queryLower.includes('celi') || queryLower.includes('return') || queryLower.includes('soo celi')) {
            const borrowIdMatch = query.match(/[a-f0-9]{24}/);
            
            if (borrowIdMatch) {
                const borrow = await Borrow.findById(borrowIdMatch[0])
                    .populate('book', 'title author')
                    .populate('member', 'firstName lastName');
                
                if (borrow) {
                    const today = new Date();
                    const dueDate = new Date(borrow.dueDate);
                    const daysLate = Math.ceil((today - dueDate) / (1000 * 60 * 60 * 24));
                    const fine = daysLate > 0 ? daysLate * 0.50 : 0;
                    
                    response = `📖 *${borrow.book.title}*\n`;
                    response += `👤 ${borrow.member.firstName} ${borrow.member.lastName}\n\n`;
                    response += `📅 Waqtiga: ${new Date(borrow.borrowDate).toLocaleDateString()}\n`;
                    response += `⏰ Soo celin: ${new Date(borrow.dueDate).toLocaleDateString()}\n`;
                    
                    if (daysLate > 0) {
                        response += `⚠️ *DAA'AY*: ${daysLate} maalmood\n`;
                        response += `💰 Deyn: $${fine.toFixed(2)}\n\n`;
                        response += `💡 Si aad u soo celiso:\n`;
                        response += `PUT /api/borrows/${borrow._id}/return`;
                    } else {
                        response += `✅ Waqtiga waa ku filan\n\n`;
                        response += `💡 Si aad u soo celiso:\n`;
                        response += `PUT /api/borrows/${borrow._id}/return`;
                    }
                } else {
                    response = `❌ Amaahda ID "${borrowIdMatch[0]}" lama helin.`;
                }
            } else {
                response = `🔄 *Sida Buug Loo Soo Celiyo*\n\n`;
                response += `1. 📋 Hel Borrow ID\n`;
                response += `2. 🔄 Samee PUT /api/borrows/:id/return\n`;
                response += `3. 💰 Haddii aad daahday, bixi deynta\n`;
                response += `4. ✅ Soo celi waqtiga si aad uga fogaato deyn\n\n`;
                response += `💡 Tusaale:\n`;
                response += `PUT /api/borrows/BORROW_ID/return`;
            }
        }

        // ============================================
        // 5. DEYN (Fine)
        // ============================================
        else if (queryLower.includes('deyn') || queryLower.includes('fine') || queryLower.includes('lacag')) {
            response = `💰 *Macluumaadka Deynta*\n\n`;
            response += `📌 Qiimaha: $0.50 maalintii\n`;
            response += `📌 Xisaabinta: (Return Date - Due Date) × $0.50\n`;
            response += `📌 Tusaale: 5 maalmood oo daa' = $2.50\n\n`;
            response += `💡 Si aad u bixiso deynta:\n`;
            response += `PUT /api/borrows/:id/pay-fine\n\n`;
            response += `📊 Haddii aad rabto inaad aragto deyntaada:\n`;
            response += `GET /api/members/:id/borrow-history`;
        }

        // ============================================
        // 6. WARBIXINNO (Reports)
        // ============================================
        else if (queryLower.includes('warbixin') || queryLower.includes('report') || queryLower.includes('stats')) {
            const totalBooks = await Book.countDocuments();
            const totalMembers = await Member.countDocuments({ isActive: true });
            const totalBorrows = await Borrow.countDocuments();
            const activeBorrows = await Borrow.countDocuments({ status: 'Borrowed' });
            const overdueBorrows = await Borrow.countDocuments({ status: 'Overdue' });
            
            response = `📊 *Warbixinta Maktabadda*\n\n`;
            response += `📚 Buugaagta: ${totalBooks}\n`;
            response += `👤 Xubnaha: ${totalMembers}\n`;
            response += `📖 Amaahda guud: ${totalBorrows}\n`;
            response += `📖 Amaahda hadda: ${activeBorrows}\n`;
            response += `⚠️ Amaahda daa'ay: ${overdueBorrows}\n\n`;
            
            // Top borrowed books
            const topBooks = await Book.find().sort({ borrowedCount: -1 }).limit(3);
            if (topBooks.length > 0) {
                response += `🏆 *Buugaagta ugu badan la amaahday:*\n`;
                topBooks.forEach((book, i) => {
                    response += `${i+1}. ${book.title} (${book.borrowedCount} jeer)\n`;
                });
            }
        }

        // ============================================
        // 7. XUBINTA (Member Info)
        // ============================================
        else if (queryLower.includes('xubin') || queryLower.includes('member') || queryLower.includes('macluumaad')) {
            const memberIdMatch = query.match(/[a-f0-9]{24}/);
            
            if (memberIdMatch) {
                const member = await Member.findById(memberIdMatch[0]);
                if (member) {
                    response = `👤 *${member.firstName} ${member.lastName}*\n\n`;
                    response += `📧 Email: ${member.email}\n`;
                    response += `📞 Phone: ${member.phone}\n`;
                    response += `🔢 ID: ${member.memberId}\n`;
                    response += `📂 Nooca: ${member.memberType}\n`;
                    response += `📚 Buugaag qaatay: ${member.totalBorrowed}\n`;
                    response += `📚 Buugaag hadda: ${member.currentBorrowed}\n`;
                    response += `💰 Deyn: $${member.fines.toFixed(2)}\n`;
                    response += `📅 Ku biiray: ${new Date(member.membershipDate).toLocaleDateString()}`;
                } else {
                    response = `❌ Xubinta ID "${memberIdMatch[0]}" lama helin.`;
                }
            } else {
                response = `👤 *Macluumaadka Xubinta*\n\n`;
                response += `💡 Si aad u aragto xubinta:\n`;
                response += `GET /api/members/:id\n\n`;
                response += `💡 Si aad u aragto taariikhda amaahda:\n`;
                response += `GET /api/members/:id/borrow-history`;
            }
        }

        // ============================================
        // 8. CAAWIMAAD (Help)
        // ============================================
        else if (queryLower.includes('caawi') || queryLower.includes('help') || queryLower.includes('tali')) {
            response = `🤖 *Salaan! Waxaan ahay Library Assistant*\n\n`;
            response += `Waxaan kaa caawin karaa:\n\n`;
            response += `1. 🔍 *Raadi buug*\n`;
            response += `   "raadi buug ku saabsan taariikhda"\n\n`;
            response += `2. 📖 *Amaah buug*\n`;
            response += `   "sidee buug loo amaahdaa"\n\n`;
            response += `3. 🔄 *Soo celi buug*\n`;
            response += `   "sidee buug loo soo celiyaa"\n\n`;
            response += `4. 💰 *Deyn*\n`;
            response += `   "deynta sidee loo xisaabiyaa"\n\n`;
            response += `5. 📊 *Warbixinno*\n`;
            response += `   "warbixinta maktabadda"\n\n`;
            response += `6. 👤 *Xubin*\n`;
            response += `   "xubin macluumaad"\n\n`;
            response += `💡 Fadlan ii sheeg waxaad rabto! 😊`;
        }

        // ============================================
        // 9. DEFAULT RESPONSE
        // ============================================
        else {
            response = `🤖 *Waan fahmay, laakin ma hubo waxaad rabto.*\n\n`;
            response += `Waxaan kaa caawin karaa:\n`;
            response += `- 🔍 Raadi buug\n`;
            response += `- 📖 Amaah buug\n`;
            response += `- 🔄 Soo celi buug\n`;
            response += `- 💰 Deyn\n`;
            response += `- 📊 Warbixinno\n`;
            response += `- 👤 Xubin\n`;
            response += `- 🆘 Caawimaad\n\n`;
            response += `💡 Fadlan ii sheeg waxaad dooneyso! 😊`;
        }

        res.json({
            success: true,
            data: {
                query,
                response,
                timestamp: new Date().toISOString()
            }
        });
    } catch (error) {
        console.error('❌ AI Error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
});

module.exports = router;