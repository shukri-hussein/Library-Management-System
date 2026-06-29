const cron = require('node-cron');
const Borrow = require('../models/Borrow');
const Member = require('../models/Member');
const Book = require('../models/Book');
const { sendOverdueAlert } = require('./email');

// Run daily at 9:00 AM
cron.schedule('0 9 * * *', async () => {
    console.log('🔄 Checking overdue books...');
    
    const today = new Date();
    const overdueBorrows = await Borrow.find({
        status: 'Borrowed',
        dueDate: { $lt: today }
    }).populate('book member');
    
    for (const borrow of overdueBorrows) {
        const daysLate = Math.ceil((today - borrow.dueDate) / (1000 * 60 * 60 * 24));
        const fine = daysLate * 0.50;
        
        // Update status
        borrow.status = 'Overdue';
        borrow.fine = fine;
        await borrow.save();
        
        // Send email alert
        await sendOverdueAlert(borrow.member, borrow.book, fine);
        
        console.log(`📧 Overdue alert sent to ${borrow.member.email}`);
    }
    
    console.log(`✅ Checked ${overdueBorrows.length} overdue books`);
});

// Run hourly to check reservations
cron.schedule('0 * * * *', async () => {
    console.log('🔄 Checking expired reservations...');
    
    const expired = await Reservation.updateMany({
        status: 'Pending',
        expiryDate: { $lt: new Date() }
    }, {
        status: 'Expired'
    });
    
    console.log(`✅ ${expired.modifiedCount} reservations expired`);
});