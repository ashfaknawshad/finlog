// Main Application Controller
class FinlogApp {
    constructor() {
        this.currentView = 'dashboard';
        this.components = {
            dashboard: window.dashboardComponent,
            income: window.incomeComponent,
            expense: window.expenseComponent,
            templates: window.templatesComponent
        };
    }

    async init() {
        console.log('Initializing Finlog...');

        // Initialize database
        await window.finlogDB.init();
        console.log('Database initialized');

        // Initialize currency manager
        await window.currencyManager.init();
        console.log('Currency manager initialized');

        // Set up theme
        this.initTheme();

        // Set up navigation
        this.initNavigation();

        // Set up currency selector
        this.initCurrencySelector();

        // Set up offline detection
        this.initOfflineDetection();

        // Register service worker
        this.registerServiceWorker();

        // Load initial view
        await this.navigateTo('dashboard');

        console.log('Finlog ready!');
    }

    initTheme() {
        // Check saved theme or use system preference
        const savedTheme = localStorage.getItem('theme');

        if (savedTheme) {
            document.documentElement.setAttribute('data-theme', savedTheme);
        } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
            document.documentElement.setAttribute('data-theme', 'dark');
        } else {
            document.documentElement.setAttribute('data-theme', 'light');
        }

        // Theme toggle
        const themeToggle = document.getElementById('theme-toggle');
        themeToggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);

            // Re-render charts if on dashboard
            if (this.currentView === 'dashboard') {
                this.components.dashboard.afterRender();
            }
        });
    }

    initNavigation() {
        const navButtons = document.querySelectorAll('.nav-btn');

        navButtons.forEach(btn => {
            btn.addEventListener('click', async () => {
                const view = btn.getAttribute('data-view');
                await this.navigateTo(view);
            });
        });
    }

    async navigateTo(view) {
        this.currentView = view;

        // Update active nav button
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-view') === view);
        });

        // Render component
        const component = this.components[view];
        if (component) {
            const html = await component.render();
            document.getElementById('main-content').innerHTML = html;

            // Call afterRender if it exists
            if (component.afterRender) {
                await component.afterRender();
            }
        }
    }

    initCurrencySelector() {
        const selector = document.getElementById('currency-selector');

        // Set current currency
        selector.value = window.currencyManager.getCurrentCurrency();

        // Update rate info
        this.updateRateInfo();

        selector.addEventListener('change', async (e) => {
            await window.currencyManager.setDisplayCurrency(e.target.value);

            // Re-render current view
            await this.navigateTo(this.currentView);

            // Update rate info
            this.updateRateInfo();
        });
    }

    updateRateInfo() {
        const rateInfo = document.getElementById('rate-update-info');
        const currency = window.currencyManager.getCurrentCurrency();

        if (currency === 'LKR') {
            rateInfo.textContent = '';
        } else {
            rateInfo.textContent = window.currencyManager.getLastUpdateText();
        }
    }

    initOfflineDetection() {
        const offlineBanner = document.getElementById('offline-banner');

        const updateOnlineStatus = () => {
            if (navigator.onLine) {
                offlineBanner.classList.add('hidden');
                // Try to update exchange rates
                window.currencyManager.updateRates().then(() => {
                    this.updateRateInfo();
                });
            } else {
                offlineBanner.classList.remove('hidden');
            }
        };

        window.addEventListener('online', updateOnlineStatus);
        window.addEventListener('offline', updateOnlineStatus);

        // Initial check
        updateOnlineStatus();
    }

    async registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.register('/service-worker.js');
                console.log('Service Worker registered:', registration);

                // Check for updates periodically
                setInterval(() => {
                    registration.update();
                }, 60000); // Check every minute
            } catch (error) {
                console.error('Service Worker registration failed:', error);
            }
        }
    }
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.app = new FinlogApp();
        window.app.init();
    });
} else {
    window.app = new FinlogApp();
    window.app.init();
}
