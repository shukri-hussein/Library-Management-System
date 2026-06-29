const request = require('supertest');
const app = require('../server');

describe('Book API', () => {
    let token;
    let bookId;
    
    beforeAll(async () => {
        // Login to get token
        const res = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'deka@gmail.com',
                password: '123456'
            });
        token = res.body.data.token;
    });
    
    test('Should create a book', async () => {
        const res = await request(app)
            .post('/api/books')
            .set('Authorization', `Bearer ${token}`)
            .send({
                title: 'Test Book',
                author: 'Test Author',
                isbn: '978-1234567890',
                category: 'Fiction',
                description: 'Test description',
                publisher: 'Test Publisher',
                publicationYear: 2024,
                totalCopies: 5
            });
        
        expect(res.statusCode).toBe(201);
        expect(res.body.success).toBe(true);
        bookId = res.body.data._id;
    });
    
    test('Should get all books', async () => {
        const res = await request(app)
            .get('/api/books')
            .set('Authorization', `Bearer ${token}`);
        
        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
    });
    
    test('Should get single book', async () => {
        const res = await request(app)
            .get(`/api/books/${bookId}`)
            .set('Authorization', `Bearer ${token}`);
        
        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
    });
});