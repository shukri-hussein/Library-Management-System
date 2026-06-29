const ExcelJS = require('exceljs');

exports.exportBooksToExcel = async (books) => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Books');
    
    // Headers
    worksheet.columns = [
        { header: 'Title', key: 'title', width: 30 },
        { header: 'Author', key: 'author', width: 25 },
        { header: 'ISBN', key: 'isbn', width: 20 },
        { header: 'Category', key: 'category', width: 15 },
        { header: 'Copies', key: 'totalCopies', width: 10 },
        { header: 'Available', key: 'availableCopies', width: 10 },
        { header: 'Borrowed', key: 'borrowedCount', width: 10 }
    ];
    
    // Data
    books.forEach(book => {
        worksheet.addRow(book);
    });
    
    const filename = `reports/books-${Date.now()}.xlsx`;
    await workbook.xlsx.writeFile(filename);
    return filename;
};

exports.exportMembersToExcel = async (members) => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Members');
    
    worksheet.columns = [
        { header: 'Member ID', key: 'memberId', width: 15 },
        { header: 'First Name', key: 'firstName', width: 20 },
        { header: 'Last Name', key: 'lastName', width: 20 },
        { header: 'Email', key: 'email', width: 30 },
        { header: 'Phone', key: 'phone', width: 15 },
        { header: 'Type', key: 'memberType', width: 15 },
        { header: 'Borrowed', key: 'currentBorrowed', width: 10 },
        { header: 'Fines', key: 'fines', width: 10 }
    ];
    
    members.forEach(member => {
        worksheet.addRow(member);
    });
    
    const filename = `reports/members-${Date.now()}.xlsx`;
    await workbook.xlsx.writeFile(filename);
    return filename;
};