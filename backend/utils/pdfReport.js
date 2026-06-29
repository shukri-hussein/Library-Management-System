const PDFDocument = require('pdfkit');
const fs = require('fs');

exports.generateBooksReport = async (books) => {
    const doc = new PDFDocument();
    const filename = `reports/books-${Date.now()}.pdf`;
    
    // Create reports directory
    if (!fs.existsSync('reports')) {
        fs.mkdirSync('reports');
    }
    
    doc.pipe(fs.createWriteStream(filename));
    
    // Header
    doc.fontSize(20).text('📚 Books Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Generated: ${new Date().toLocaleDateString()}`);
    doc.moveDown();
    
    // Table header
    doc.fontSize(12).text('Title | Author | Category | Copies | Available', { underline: true });
    doc.moveDown();
    
    // Books
    books.forEach(book => {
        doc.text(`${book.title} | ${book.author} | ${book.category} | ${book.totalCopies} | ${book.availableCopies}`);
    });
    
    doc.end();
    return filename;
};

exports.generateMembersReport = async (members) => {
    const doc = new PDFDocument();
    const filename = `reports/members-${Date.now()}.pdf`;
    
    doc.pipe(fs.createWriteStream(filename));
    
    doc.fontSize(20).text('👤 Members Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Generated: ${new Date().toLocaleDateString()}`);
    doc.moveDown();
    
    members.forEach(member => {
        doc.text(`${member.firstName} ${member.lastName} | ${member.email} | ${member.memberId} | Borrowed: ${member.currentBorrowed}`);
    });
    
    doc.end();
    return filename;
};

exports.generateBorrowsReport = async (borrows) => {
    const doc = new PDFDocument();
    const filename = `reports/borrows-${Date.now()}.pdf`;
    
    doc.pipe(fs.createWriteStream(filename));
    
    doc.fontSize(20).text('📖 Borrows Report', { align: 'center' });
    doc.moveDown();
    
    borrows.forEach(borrow => {
        doc.text(`${borrow.book.title} | ${borrow.member.firstName} ${borrow.member.lastName} | ${borrow.status} | Fine: $${borrow.fine}`);
    });
    
    doc.end();
    return filename;
};