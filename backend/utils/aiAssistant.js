const axios = require('axios');

class LibraryAI {
    constructor() {
        this.conversations = new Map();
    }

    async processQuery(query, userId) {
        // Basic intent detection
        const intent = this.detectIntent(query);
        
        switch(intent) {
            case 'find_book':
                return await this.findBook(query);
            case 'check_availability':
                return await this.checkAvailability(query);
            case 'borrow_book':
                return await this.getBorrowInfo(query);
            case 'return_book':
                return await this.getReturnInfo(query);
            case 'fines':
                return await this.getFineInfo(query);
            case 'help':
                return this.getHelpMessage();
            default:
                return this.getDefaultResponse();
        }
    }

    detectIntent(query) {
        const keywords = {
            find_book: ['raadi', 'raadso', 'buug', 'search', 'find', 'book', 'title'],
            check_availability: ['hel', 'available', 'jira', 'diyaar', 'copies'],
            borrow_book: ['amaah', 'borrow', 'qaado', 'qabsado', 'take'],
            return_book: ['celi', 'return', 'soo celi', 'give back'],
            fines: ['deyn', 'fine', 'lacag', 'penalty', 'fee'],
            help: ['caawi', 'help', 'tali', 'guidance', 'how']
        };

        for (const [intent, words] of Object.entries(keywords)) {
            if (words.some(word => query.toLowerCase().includes(word))) {
                return intent;
            }
        }
        return 'general';
    }

    async findBook(query) {
        // Extract book title from query
        const titleMatch = query.match(/["']([^"']+)["']/);
        const title = titleMatch ? titleMatch[1] : query.replace(/raadi|raadso|search|find|buug|book/gi, '').trim();
        
        const Book = require('../models/Book');
        const books = await Book.find({
            title: { $regex: title, $options: 'i' }
        }).limit(5);

        if (books.length === 0) {
            return `😕 Ma helin buug ku saabsan "${title}". Fadlan hubi higgaada ama isku day erayo kale.`;
        }

        let response = `📚 Waxaan helay ${books.length} buug(ag):\n\n`;
        books.forEach((book, i) => {
            response += `${i+1}. 📖 "${book.title}" - ${book.author}\n`;
            response += `   📍 Available: ${book.availableCopies}/${book.totalCopies} copies\n`;
            response += `   📂 Category: ${book.category}\n\n`;
        });
        return response;
    }

    async checkAvailability(query) {
        const Book = require('../models/Book');
        const books = await Book.find({ availableCopies: { $gt: 0 } }).limit(5);
        
        if (books.length === 0) {
            return '😕 Dhammaan buugaagtu waa la amaahday. Fadlan soo celi mar kale.';
        }

        let response = '✅ Buugaagta la heli karo:\n\n';
        books.forEach(book => {
            response += `📖 "${book.title}" - ${book.author}\n`;
            response += `   Available: ${book.availableCopies} copies\n\n`;
        });
        return response;
    }

    async getBorrowInfo(query) {
        return `📋 Si aad buug u amaahato:\n
1. Hel Book ID (GET /api/books)
2. Hel Member ID (GET /api/members)
3. Samee POST /api/borrows
4. Cusbooneysii: Buugga waxaad qaadan kartaa 14 maalmood
5. Deyn: $0.50 maalintii haddii aad daahiso`;
    }

    async getReturnInfo(query) {
        return `📋 Si aad buug u soo celiso:\n
1. Hel Borrow ID (GET /api/borrows)
2. Samee PUT /api/borrows/:id/return
3. Haddii aad daahday, bixi deynta:
   - PUT /api/borrows/:id/pay-fine
4. Cusbooneysii: Soo celi waqtiga si aad uga fogaato deyn`;
    }

    async getFineInfo(query) {
        return `💰 Macluumaadka Deynta:\n
- Qiimaha: $0.50 maalintii
- Xisaabinta: (Return Date - Due Date) × $0.50
- Tusaale: 5 maalmood oo daa' = $2.50
- Bixi deynta: PUT /api/borrows/:id/pay-fine`;
    }

    getHelpMessage() {
        return `🤖 Waad ku mahadsan tahay Library Assistant!\n\n
📚 Waxaan kaa caawin karaa:\n
1. 🔍 Raadi buug - "raadi [magaca buugga]"
2. ✅ Hel buug - "buug la heli karo"
3. 📖 Amaah buug - "sida loo amaaho"
4. 🔄 Soo celi buug - "sida loo soo celiyo"
5. 💰 Deyn - "deynta"
6. 🆘 Caawimaad - "caawi"

Fadlan ii sheeg waxaad rabto! 😊`;
    }

    getDefaultResponse() {
        return `🤖 Waan fahmay, laakin ma hubo waxaad rabto.\n
Waxaan kaa caawin karaa:
- Raadi buug
- Hel buug la heli karo
- Amaah buug
- Soo celi buug
- Deyn

Fadlan ii sheeg waxaad dooneyso! 😊`;
    }
}

module.exports = new LibraryAI();