// Currency Conversion Manager
class CurrencyManager {
    constructor() {
        this.baseCurrency = 'LKR';
        this.displayCurrency = 'LKR';
        this.rates = {};
        this.lastUpdate = null;
        this.apiUrl = 'https://api.exchangerate-api.com/v4/latest/LKR';
    }

    async init() {
        // Load saved display currency
        const savedCurrency = await window.finlogDB.getSetting('displayCurrency');
        if (savedCurrency) {
            this.displayCurrency = savedCurrency;
        }

        // Load cached rates
        const cachedRates = await window.finlogDB.getSetting('exchangeRates');
        const cachedUpdate = await window.finlogDB.getSetting('ratesLastUpdate');

        if (cachedRates) {
            this.rates = cachedRates;
            this.lastUpdate = cachedUpdate ? new Date(cachedUpdate) : null;
        }

        // Try to fetch fresh rates if online
        await this.updateRates();
    }

    async updateRates() {
        if (!navigator.onLine) {
            console.log('Offline: using cached exchange rates');
            return false;
        }

        try {
            const response = await fetch(this.apiUrl);
            if (!response.ok) throw new Error('Failed to fetch rates');

            const data = await response.json();
            this.rates = data.rates;
            this.lastUpdate = new Date();

            // Cache the rates
            await window.finlogDB.setSetting('exchangeRates', this.rates);
            await window.finlogDB.setSetting('ratesLastUpdate', this.lastUpdate.toISOString());

            console.log('Exchange rates updated successfully');
            return true;
        } catch (error) {
            console.error('Failed to update exchange rates:', error);
            return false;
        }
    }

    async setDisplayCurrency(currency) {
        this.displayCurrency = currency;
        await window.finlogDB.setSetting('displayCurrency', currency);
    }

    // Convert from LKR to display currency
    convert(amountLKR) {
        if (this.displayCurrency === 'LKR') {
            return amountLKR;
        }

        if (!this.rates[this.displayCurrency]) {
            console.warn(`No rate found for ${this.displayCurrency}, using LKR`);
            return amountLKR;
        }

        return amountLKR * this.rates[this.displayCurrency];
    }

    // Format amount with currency symbol
    format(amountLKR) {
        const converted = this.convert(amountLKR);
        return this.formatWithSymbol(converted, this.displayCurrency);
    }

    formatWithSymbol(amount, currency) {
        const symbols = {
            'LKR': 'Rs. ',
            'USD': '$',
            'EUR': '€',
            'GBP': '£',
            'JPY': '¥',
            'AUD': 'A$'
        };

        const symbol = symbols[currency] || currency + ' ';

        // Format number with commas
        const formatted = new Intl.NumberFormat('en-US', {
            minimumFractionDigits: currency === 'JPY' ? 0 : 2,
            maximumFractionDigits: currency === 'JPY' ? 0 : 2
        }).format(amount);

        return symbol + formatted;
    }

    getLastUpdateText() {
        if (!this.lastUpdate) {
            return 'Exchange rates not updated yet';
        }

        const now = new Date();
        const diffMs = now - this.lastUpdate;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) {
            return 'Rates updated just now';
        } else if (diffMins < 60) {
            return `Rates updated ${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
        } else if (diffHours < 24) {
            return `Rates updated ${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
        } else {
            return `Rates updated ${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
        }
    }

    getCurrentCurrency() {
        return this.displayCurrency;
    }
}

// Create global instance
window.currencyManager = new CurrencyManager();
