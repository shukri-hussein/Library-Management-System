const Book = require('../models/Book');
const Member = require('../models/Member');
const ExcelJS = require('exceljs');

// Bulk Import Books
exports.importBooks = async (req, res) => {
    try {
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.readFile(req.file.path);
        const worksheet = workbook.getWorksheet(1);
        
        const books = [];
        worksheet.eachRow((row, rowNumber) => {
            if (rowNumber > 1) { // Skip header
                books.push({
                    title: row.getCell(1).value,
                    author: row.getCell(2).value,
                    isbn: row.getCell(3).value,
                    category: row.getCell(4).value,
                    description: row.getCell(5).value,
                    publisher: row.getCell(6).value,
                    publicationYear: row.getCell(7).value,
                    totalCopies: row.getCell(8).value,
                    availableCopies: row.getCell(8).value
                });
            }
        });
        
        const result = await Book.insertMany(books);
        
        res.json({
            success: true,
            imported: result.length,
            data: result
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Bulk Export Books
exports.exportBooks = async (req, res) => {
    try {
        const books = await Book.find();
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Books');
        
        worksheet.columns = [
            { header: 'Title', key: 'title', width: 30 },
            { header: 'Author', key: 'author', width: 25 },
            { header: 'ISBN', key: 'isbn', width: 20 },
            { header: 'Category', key: 'category', width: 15 },
            { header: 'Copies', key: 'totalCopies', width: 10 }
        ];
        
        books.forEach(book => {
            worksheet.addRow(book);
        });
        
        const filename = `exports/books-${Date.now()}.xlsx`;
        await workbook.xlsx.writeFile(filename);
        
        res.download(filename);
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};