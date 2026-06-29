const nodemailer = require('nodemailer');

// ============================================
// CREATE TRANSPORTER
// ============================================
const transporter = nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    },
    // Optional: Add timeout and other settings
    pool: true,
    maxConnections: 1,
    rateLimit: 5
});

// ============================================
// VERIFY EMAIL CONNECTION
// ============================================
const verifyEmailConnection = async () => {
    try {
        await transporter.verify();
        console.log('✅ Email service ready');
        return true;
    } catch (error) {
        console.error('❌ Email service error:', error.message);
        console.log('⚠️ Email notifications will not work');
        return false;
    }
};

// Run verification on startup
verifyEmailConnection();

// ============================================
// SEND EMAIL (with retry logic)
// ============================================
const sendEmail = async (to, subject, html, retries = 3) => {
    try {
        const mailOptions = {
            from: `"Library Management System" <${process.env.EMAIL_USER}>`,
            to: Array.isArray(to) ? to.join(', ') : to,
            subject: subject,
            html: html,
            // Add text version for email clients that don't support HTML
            text: html.replace(/<[^>]*>/g, '')
        };

        const info = await transporter.sendMail(mailOptions);
        console.log(`✅ Email sent to ${to}`);
        console.log(`   Message ID: ${info.messageId}`);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error(`❌ Email error (${retries} retries left):`, error.message);
        
        // Retry logic
        if (retries > 0) {
            console.log(`🔄 Retrying... (${retries} attempts left)`);
            await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds
            return sendEmail(to, subject, html, retries - 1);
        }
        
        return { success: false, error: error.message };
    }
};

// ============================================
// EMAIL TEMPLATES
// ============================================

// 1. Borrow Confirmation
exports.sendBorrowConfirmation = async (member, book, dueDate) => {
    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; }
                .header { background: #2b6cb0; color: white; padding: 15px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { padding: 20px; }
                .footer { background: #f7fafc; padding: 15px; text-align: center; font-size: 12px; color: #718096; border-radius: 0 0 8px 8px; }
                .detail { padding: 8px 12px; background: #f7fafc; margin: 5px 0; border-radius: 4px; }
                .warning { background: #fefcbf; padding: 12px; border-left: 4px solid #d69e2e; margin: 10px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>📚 Amaah Buug</h1>
                </div>
                <div class="content">
                    <h2>Salaan ${member.firstName} ${member.lastName},</h2>
                    <p>Waxaad si guul leh u amaahatay buugga:</p>
                    
                    <div class="detail">
                        <strong>📖 Buug:</strong> ${book.title}
                    </div>
                    <div class="detail">
                        <strong>✍️ Qoraa:</strong> ${book.author}
                    </div>
                    <div class="detail">
                        <strong>📅 Taariikhda Amaahda:</strong> ${new Date().toLocaleDateString('so-SO')}
                    </div>
                    <div class="detail">
                        <strong>⏰ Taariikhda Soo Celinta:</strong> ${new Date(dueDate).toLocaleDateString('so-SO')}
                    </div>
                    <div class="detail">
                        <strong>🔢 Member ID:</strong> ${member.memberId}
                    </div>
                    
                    <div class="warning">
                        <strong>⚠️ FIIRO GAAR AH:</strong>
                        <p>Fadlan soo celi buugga waqtiga loo qabtay si aad uga fogaato deyn maalmeed ah ($0.50 maalintii).</p>
                    </div>
                    
                    <p>Mahadsanid! 🎉</p>
                </div>
                <div class="footer">
                    <p>📚 Library Management System</p>
                    <p>Email: ${process.env.EMAIL_USER}</p>
                    <p>&copy; ${new Date().getFullYear()} All rights reserved</p>
                </div>
            </div>
        </body>
        </html>
    `;
    
    return sendEmail(member.email, `📚 Amaah Buug: "${book.title}"`, html);
};

// 2. Return Confirmation
exports.sendReturnConfirmation = async (member, book, fine = 0) => {
    const fineSection = fine > 0 ? `
        <div class="warning" style="background: #fed7d7; border-left-color: #e53e3e;">
            <strong>💰 Deyn:</strong> $${fine.toFixed(2)}
            <p>Fadlan bixi deynta si aad u soo celiso adeegga buugga.</p>
        </div>
    ` : '';
    
    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; }
                .header { background: #38a169; color: white; padding: 15px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { padding: 20px; }
                .footer { background: #f7fafc; padding: 15px; text-align: center; font-size: 12px; color: #718096; border-radius: 0 0 8px 8px; }
                .detail { padding: 8px 12px; background: #f7fafc; margin: 5px 0; border-radius: 4px; }
                .warning { padding: 12px; border-left: 4px solid #d69e2e; margin: 10px 0; border-radius: 4px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>✅ Soo Celin Buug</h1>
                </div>
                <div class="content">
                    <h2>Salaan ${member.firstName} ${member.lastName},</h2>
                    <p>Waxaad si guul leh u soo celisay buugga:</p>
                    
                    <div class="detail">
                        <strong>📖 Buug:</strong> ${book.title}
                    </div>
                    <div class="detail">
                        <strong>✍️ Qoraa:</strong> ${book.author}
                    </div>
                    <div class="detail">
                        <strong>📅 Taariikhda Soo Celinta:</strong> ${new Date().toLocaleDateString('so-SO')}
                    </div>
                    
                    ${fineSection}
                    
                    <p>Mahadsanid! 🎉</p>
                </div>
                <div class="footer">
                    <p>📚 Library Management System</p>
                    <p>Email: ${process.env.EMAIL_USER}</p>
                    <p>&copy; ${new Date().getFullYear()} All rights reserved</p>
                </div>
            </div>
        </body>
        </html>
    `;
    
    return sendEmail(member.email, `✅ Soo Celin Buug: "${book.title}"`, html);
};

// 3. Overdue Alert
exports.sendOverdueAlert = async (member, book, daysLate, fine) => {
    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; }
                .header { background: #e53e3e; color: white; padding: 15px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { padding: 20px; }
                .footer { background: #f7fafc; padding: 15px; text-align: center; font-size: 12px; color: #718096; border-radius: 0 0 8px 8px; }
                .detail { padding: 8px 12px; background: #f7fafc; margin: 5px 0; border-radius: 4px; }
                .warning { background: #fed7d7; padding: 12px; border-left: 4px solid #e53e3e; margin: 10px 0; border-radius: 4px; }
                .urgent { background: #feb2b2; padding: 15px; text-align: center; border-radius: 4px; font-weight: bold; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>⚠️ DIGNIIN: BUUG DAA'AY</h1>
                </div>
                <div class="content">
                    <h2>Salaan ${member.firstName} ${member.lastName},</h2>
                    
                    <div class="urgent">
                        🚨 BUUGGAAGA WUU DAA'AY!
                    </div>
                    
                    <p>Buugga <strong>"${book.title}"</strong> wuu ka daa'ay waqtigii loo qabtay.</p>
                    
                    <div class="detail">
                        <strong>📖 Buug:</strong> ${book.title}
                    </div>
                    <div class="detail">
                        <strong>✍️ Qoraa:</strong> ${book.author}
                    </div>
                    <div class="detail">
                        <strong>📅 Taariikhda Soo Celinta:</strong> ${new Date().toLocaleDateString('so-SO')}
                    </div>
                    <div class="detail">
                        <strong>⏰ Maalmaha Daa'ay:</strong> ${daysLate} maalmood
                    </div>
                    
                    <div class="warning">
                        <strong>💰 Deyn Hadda:</strong> $${fine.toFixed(2)}
                        <p>Deyn kasta oo maalin dheeri ah waxay ku sii kordhinaysaa $0.50 maalintii.</p>
                        <p><strong>FADLAN SOO CELI BUUGGA ISLA MARKIBA!</strong></p>
                    </div>
                    
                    <p>Mahadsanid! 🙏</p>
                </div>
                <div class="footer">
                    <p>📚 Library Management System</p>
                    <p>Email: ${process.env.EMAIL_USER}</p>
                    <p>&copy; ${new Date().getFullYear()} All rights reserved</p>
                </div>
            </div>
        </body>
        </html>
    `;
    
    return sendEmail(member.email, `⚠️ DIGNIIN: Buug Daa'ay - "${book.title}"`, html);
};

// 4. Welcome Email (New Member)
exports.sendWelcomeEmail = async (member) => {
    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; }
                .header { background: #2b6cb0; color: white; padding: 15px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { padding: 20px; }
                .footer { background: #f7fafc; padding: 15px; text-align: center; font-size: 12px; color: #718096; border-radius: 0 0 8px 8px; }
                .detail { padding: 8px 12px; background: #f7fafc; margin: 5px 0; border-radius: 4px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>👋 Ku Soo Dhawoow!</h1>
                </div>
                <div class="content">
                    <h2>Salaan ${member.firstName} ${member.lastName},</h2>
                    <p>Waxaad si guul leh ugu soo biirtay Maktabadda!</p>
                    
                    <div class="detail">
                        <strong>🔢 Member ID:</strong> ${member.memberId}
                    </div>
                    <div class="detail">
                        <strong>📅 Taariikhda Ku Biirista:</strong> ${new Date().toLocaleDateString('so-SO')}
                    </div>
                    <div class="detail">
                        <strong>⏰ Taariikhda Dhammaan:</strong> ${new Date(member.expiryDate).toLocaleDateString('so-SO')}
                    </div>
                    <div class="detail">
                        <strong>📚 Buugaag Ugu Badan:</strong> ${member.maxBorrowLimit} buug
                    </div>
                    
                    <p>Waxaad diyaar u tahay inaad amaahdo buugaagta!</p>
                    <p>📚 Ku Raaxayso Akhrinta!</p>
                </div>
                <div class="footer">
                    <p>📚 Library Management System</p>
                    <p>Email: ${process.env.EMAIL_USER}</p>
                    <p>&copy; ${new Date().getFullYear()} All rights reserved</p>
                </div>
            </div>
        </body>
        </html>
    `;
    
    return sendEmail(member.email, `👋 Ku Soo Dhawoow Maktabadda!`, html);
};

// 5. Reminder Email (Before Due Date)
exports.sendDueDateReminder = async (member, book, dueDate, daysLeft) => {
    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; }
                .header { background: #d69e2e; color: white; padding: 15px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { padding: 20px; }
                .footer { background: #f7fafc; padding: 15px; text-align: center; font-size: 12px; color: #718096; border-radius: 0 0 8px 8px; }
                .detail { padding: 8px 12px; background: #f7fafc; margin: 5px 0; border-radius: 4px; }
                .warning { background: #fefcbf; padding: 12px; border-left: 4px solid #d69e2e; margin: 10px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>⏰ Xusuusin</h1>
                </div>
                <div class="content">
                    <h2>Salaan ${member.firstName} ${member.lastName},</h2>
                    <p>Waxaan ku xusuusinaynaa inaad soo celiso buugga:</p>
                    
                    <div class="detail">
                        <strong>📖 Buug:</strong> ${book.title}
                    </div>
                    <div class="detail">
                        <strong>✍️ Qoraa:</strong> ${book.author}
                    </div>
                    <div class="detail">
                        <strong>⏰ Maalmaha Soo Hartay:</strong> ${daysLeft} maalmood
                    </div>
                    <div class="detail">
                        <strong>📅 Taariikhda Soo Celinta:</strong> ${new Date(dueDate).toLocaleDateString('so-SO')}
                    </div>
                    
                    <div class="warning">
                        <strong>⚠️ FIIRO:</strong>
                        <p>Fadlan soo celi buugga waqtiga loo qabtay si aad uga fogaato deyn maalmeed ah ($0.50 maalintii).</p>
                    </div>
                    
                    <p>Mahadsanid! 📚</p>
                </div>
                <div class="footer">
                    <p>📚 Library Management System</p>
                    <p>Email: ${process.env.EMAIL_USER}</p>
                    <p>&copy; ${new Date().getFullYear()} All rights reserved</p>
                </div>
            </div>
        </body>
        </html>
    `;
    
    return sendEmail(member.email, `⏰ Xusuusin: Soo Celi "${book.title}"`, html);
};

// 6. Book Available Notification (For Waitlist)
exports.sendBookAvailableNotification = async (member, book) => {
    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; }
                .header { background: #38a169; color: white; padding: 15px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { padding: 20px; }
                .footer { background: #f7fafc; padding: 15px; text-align: center; font-size: 12px; color: #718096; border-radius: 0 0 8px 8px; }
                .detail { padding: 8px 12px; background: #f7fafc; margin: 5px 0; border-radius: 4px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>📚 Buug La Helay!</h1>
                </div>
                <div class="content">
                    <h2>Salaan ${member.firstName} ${member.lastName},</h2>
                    <p>Buugga aad sugaysay waa la helay!</p>
                    
                    <div class="detail">
                        <strong>📖 Buug:</strong> ${book.title}
                    </div>
                    <div class="detail">
                        <strong>✍️ Qoraa:</strong> ${book.author}
                    </div>
                    
                    <p>Fadlan soo booqo maktabadda si aad u amaahato.</p>
                    <p>📚 Ku Raaxayso Akhrinta!</p>
                </div>
                <div class="footer">
                    <p>📚 Library Management System</p>
                    <p>Email: ${process.env.EMAIL_USER}</p>
                    <p>&copy; ${new Date().getFullYear()} All rights reserved</p>
                </div>
            </div>
        </body>
        </html>
    `;
    
    return sendEmail(member.email, `📚 Buug La Helay: "${book.title}"`, html);
};

// 7. Fine Payment Confirmation
exports.sendFinePaymentConfirmation = async (member, amount) => {
    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; }
                .header { background: #38a169; color: white; padding: 15px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { padding: 20px; }
                .footer { background: #f7fafc; padding: 15px; text-align: center; font-size: 12px; color: #718096; border-radius: 0 0 8px 8px; }
                .detail { padding: 8px 12px; background: #f7fafc; margin: 5px 0; border-radius: 4px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>💰 Bixinta Deynta</h1>
                </div>
                <div class="content">
                    <h2>Salaan ${member.firstName} ${member.lastName},</h2>
                    <p>Waxaad si guul leh u bixisay deynta!</p>
                    
                    <div class="detail">
                        <strong>💰 Lacagta La Bixiyay:</strong> $${amount.toFixed(2)}
                    </div>
                    <div class="detail">
                        <strong>📅 Taariikhda:</strong> ${new Date().toLocaleDateString('so-SO')}
                    </div>
                    
                    <p>Hadda waxaad mar kale amaahan kartaa buugaagta!</p>
                    <p>📚 Ku Raaxayso Akhrinta!</p>
                </div>
                <div class="footer">
                    <p>📚 Library Management System</p>
                    <p>Email: ${process.env.EMAIL_USER}</p>
                    <p>&copy; ${new Date().getFullYear()} All rights reserved</p>
                </div>
            </div>
        </body>
        </html>
    `;
    
    return sendEmail(member.email, `💰 Bixinta Deynta - $${amount.toFixed(2)}`, html);
};

// ============================================
// BULK EMAIL
// ============================================
exports.sendBulkEmail = async (members, subject, html) => {
    const results = [];
    for (const member of members) {
        const result = await sendEmail(member.email, subject, html);
        results.push({ email: member.email, success: result.success });
    }
    return results;
};

// ============================================
// TEST EMAIL
// ============================================
exports.sendTestEmail = async (email) => {
    const html = `
        <h1>✅ Test Email</h1>
        <p>Email service is working correctly!</p>
        <p>Time: ${new Date().toLocaleString()}</p>
    `;
    return sendEmail(email, '📧 Test Email - Library System', html);
};

// ============================================
// EXPORT SEND EMAIL FUNCTION
// ============================================
module.exports = {
    sendEmail,
    sendBorrowConfirmation: exports.sendBorrowConfirmation,
    sendReturnConfirmation: exports.sendReturnConfirmation,
    sendOverdueAlert: exports.sendOverdueAlert,
    sendWelcomeEmail: exports.sendWelcomeEmail,
    sendDueDateReminder: exports.sendDueDateReminder,
    sendBookAvailableNotification: exports.sendBookAvailableNotification,
    sendFinePaymentConfirmation: exports.sendFinePaymentConfirmation,
    sendBulkEmail: exports.sendBulkEmail,
    sendTestEmail: exports.sendTestEmail,
    verifyEmailConnection
};