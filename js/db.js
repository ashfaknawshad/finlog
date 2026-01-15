// IndexedDB Database Manager
const DB_NAME = 'finlog-db';
const DB_VERSION = 1;

class FinlogDB {
    constructor() {
        this.db = null;
    }

    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                // Income store
                if (!db.objectStoreNames.contains('income')) {
                    const incomeStore = db.createObjectStore('income', { keyPath: 'id', autoIncrement: true });
                    incomeStore.createIndex('date', 'date', { unique: false });
                    incomeStore.createIndex('subject', 'subject', { unique: false });
                }

                // Expense store
                if (!db.objectStoreNames.contains('expenses')) {
                    const expenseStore = db.createObjectStore('expenses', { keyPath: 'id', autoIncrement: true });
                    expenseStore.createIndex('date', 'date', { unique: false });
                    expenseStore.createIndex('category', 'category', { unique: false });
                }

                // Templates store
                if (!db.objectStoreNames.contains('templates')) {
                    const templateStore = db.createObjectStore('templates', { keyPath: 'id', autoIncrement: true });
                    templateStore.createIndex('subject', 'subject', { unique: false });
                }

                // Settings store
                if (!db.objectStoreNames.contains('settings')) {
                    db.createObjectStore('settings', { keyPath: 'key' });
                }
            };
        });
    }

    // Generic CRUD operations
    async add(storeName, data) {
        const tx = this.db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        return new Promise((resolve, reject) => {
            const request = store.add(data);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async getAll(storeName) {
        const tx = this.db.transaction(storeName, 'readonly');
        const store = tx.objectStore(storeName);
        return new Promise((resolve, reject) => {
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async get(storeName, id) {
        const tx = this.db.transaction(storeName, 'readonly');
        const store = tx.objectStore(storeName);
        return new Promise((resolve, reject) => {
            const request = store.get(id);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async update(storeName, data) {
        const tx = this.db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        return new Promise((resolve, reject) => {
            const request = store.put(data);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async delete(storeName, id) {
        const tx = this.db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        return new Promise((resolve, reject) => {
            const request = store.delete(id);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // Income operations
    async addIncome(income) {
        return this.add('income', {
            ...income,
            amountLKR: income.amountLKR,
            createdAt: new Date().toISOString()
        });
    }

    async getAllIncome() {
        return this.getAll('income');
    }

    async deleteIncome(id) {
        return this.delete('income', id);
    }

    // Expense operations
    async addExpense(expense) {
        return this.add('expenses', {
            ...expense,
            amountLKR: expense.amountLKR,
            createdAt: new Date().toISOString()
        });
    }

    async getAllExpenses() {
        return this.getAll('expenses');
    }

    async deleteExpense(id) {
        return this.delete('expenses', id);
    }

    // Template operations
    async addTemplate(template) {
        return this.add('templates', template);
    }

    async getAllTemplates() {
        return this.getAll('templates');
    }

    async updateTemplate(template) {
        return this.update('templates', template);
    }

    async deleteTemplate(id) {
        return this.delete('templates', id);
    }

    // Settings operations
    async getSetting(key) {
        const tx = this.db.transaction('settings', 'readonly');
        const store = tx.objectStore('settings');
        return new Promise((resolve, reject) => {
            const request = store.get(key);
            request.onsuccess = () => resolve(request.result?.value);
            request.onerror = () => reject(request.error);
        });
    }

    async setSetting(key, value) {
        return this.update('settings', { key, value });
    }

    // Query by date range
    async getIncomeByMonth(year, month) {
        const allIncome = await this.getAllIncome();
        return allIncome.filter(income => {
            const date = new Date(income.date);
            return date.getFullYear() === year && date.getMonth() === month;
        });
    }

    async getExpensesByMonth(year, month) {
        const allExpenses = await this.getAllExpenses();
        return allExpenses.filter(expense => {
            const date = new Date(expense.date);
            return date.getFullYear() === year && date.getMonth() === month;
        });
    }
}

// Create global instance
window.finlogDB = new FinlogDB();
