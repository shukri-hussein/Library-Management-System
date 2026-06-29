const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: '📚 Library Management System API',
            version: '2.0.0',
            description: 'Full Library Management System API Documentation',
            contact: {
                name: 'Library System',
                email: 'admin@library.com'
            },
            license: {
                name: 'MIT',
                url: 'https://opensource.org/licenses/MIT'
            }
        },
        servers: [
            {
                url: 'http://localhost:5000',
                description: 'Development Server'
            },
            {
                url: 'https://api.library.com',
                description: 'Production Server'
            }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT'
                }
            },
            schemas: {
                Book: {
                    type: 'object',
                    properties: {
                        title: { type: 'string', example: 'Sheekooyin Soomaaliyeed' },
                        author: { type: 'string', example: 'Maxamed Xaaji Muuse' },
                        isbn: { type: 'string', example: '978-99979-0-001-2' },
                        category: { type: 'string', enum: ['Fiction', 'Non-Fiction', 'Science', 'History', 'Poetry', 'Children', 'Religion', 'Academic'] },
                        description: { type: 'string' },
                        publisher: { type: 'string' },
                        publicationYear: { type: 'number', example: 2020 },
                        totalCopies: { type: 'number', example: 10 },
                        availableCopies: { type: 'number', example: 8 },
                        coverImage: { type: 'string' }
                    }
                },
                Member: {
                    type: 'object',
                    properties: {
                        firstName: { type: 'string', example: 'Cali' },
                        lastName: { type: 'string', example: 'Xasan' },
                        email: { type: 'string', example: 'cali@gmail.com' },
                        phone: { type: 'string', example: '0612345678' },
                        memberType: { type: 'string', enum: ['Student', 'Staff', 'Faculty', 'Regular'] }
                    }
                },
                Borrow: {
                    type: 'object',
                    properties: {
                        bookId: { type: 'string', example: '6a403c9a2be119c24ceeb6de' },
                        memberId: { type: 'string', example: '6a403ebfdf0bd394eabac339' },
                        dueDate: { type: 'string', format: 'date-time' }
                    }
                },
                User: {
                    type: 'object',
                    properties: {
                        name: { type: 'string', example: 'deka abukar' },
                        email: { type: 'string', example: 'deka@gmail.com' },
                        password: { type: 'string', example: '123456' },
                        phone: { type: 'string', example: '0610796954' },
                        role: { type: 'string', enum: ['admin', 'librarian', 'staff'] }
                    }
                }
            }
        },
        security: [
            {
                bearerAuth: []
            }
        ],
        tags: [
            { name: 'Auth', description: 'Authentication endpoints' },
            { name: 'Books', description: 'Book management endpoints' },
            { name: 'Members', description: 'Member management endpoints' },
            { name: 'Borrows', description: 'Borrow management endpoints' },
            { name: 'AI', description: 'AI Assistant endpoints' }
        ]
    },
    apis: ['./routes/*.js']
};

const specs = swaggerJsdoc(options);

module.exports = { swaggerUi, specs };