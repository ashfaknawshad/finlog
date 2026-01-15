// Dashboard Component
class Dashboard {
    constructor() {
        this.currentMonth = new Date().getMonth();
        this.currentYear = new Date().getFullYear();
        this.charts = {};
    }

    async render() {
        const income = await window.finlogDB.getAllIncome();
        const expenses = await window.finlogDB.getAllExpenses();

        // Filter by current month
        const monthIncome = income.filter(i => {
            const date = new Date(i.date);
            return date.getMonth() === this.currentMonth && date.getFullYear() === this.currentYear;
        });

        const monthExpenses = expenses.filter(e => {
            const date = new Date(e.date);
            return date.getMonth() === this.currentMonth && date.getFullYear() === this.currentYear;
        });

        // Calculate totals in LKR
        const totalEarnings = monthIncome.reduce((sum, i) => sum + i.amountLKR, 0);
        const totalExpenses = monthExpenses.reduce((sum, e) => sum + e.amountLKR, 0);
        const netBalance = totalEarnings - totalExpenses;

        const monthName = new Date(this.currentYear, this.currentMonth).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

        return `
      <div class="fade-in">
        <h2 class="card-title mb-4">Dashboard - ${monthName}</h2>
        
        <div class="summary-grid">
          <div class="summary-card earnings">
            <div class="summary-label">Total Earnings</div>
            <div class="summary-amount count-up" data-value="${totalEarnings}">
              ${window.currencyManager.format(totalEarnings)}
            </div>
          </div>
          
          <div class="summary-card expenses">
            <div class="summary-label">Total Expenses</div>
            <div class="summary-amount count-up" data-value="${totalExpenses}">
              ${window.currencyManager.format(totalExpenses)}
            </div>
          </div>
          
          <div class="summary-card net">
            <div class="summary-label">Net Balance</div>
            <div class="summary-amount count-up" data-value="${netBalance}">
              ${window.currencyManager.format(netBalance)}
            </div>
          </div>
        </div>

        ${income.length > 0 || expenses.length > 0 ? `
          <div class="chart-container">
            <h3 class="card-title">Monthly Overview</h3>
            <canvas id="monthly-chart"></canvas>
          </div>

          ${income.length > 0 ? `
            <div class="chart-container">
              <h3 class="card-title">Earnings by Subject</h3>
              <canvas id="subject-chart"></canvas>
            </div>
          ` : ''}
        ` : `
          <div class="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            <h3>No data yet</h3>
            <p>Start by adding your first income or expense</p>
          </div>
        `}
      </div>
    `;
    }

    async afterRender() {
        const income = await window.finlogDB.getAllIncome();
        const expenses = await window.finlogDB.getAllExpenses();

        if (income.length === 0 && expenses.length === 0) return;

        // Destroy existing charts
        Object.values(this.charts).forEach(chart => chart.destroy());
        this.charts = {};

        // Prepare monthly data (last 6 months)
        const monthlyData = this.prepareMonthlyData(income, expenses);
        this.renderMonthlyChart(monthlyData);

        // Subject breakdown
        if (income.length > 0) {
            const subjectData = this.prepareSubjectData(income);
            this.renderSubjectChart(subjectData);
        }

        // Animate count-up
        this.animateCountUp();
    }

    prepareMonthlyData(income, expenses) {
        const months = [];
        const earningsData = [];
        const expensesData = [];

        for (let i = 5; i >= 0; i--) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            const month = date.getMonth();
            const year = date.getFullYear();

            const monthName = date.toLocaleDateString('en-US', { month: 'short' });
            months.push(monthName);

            const monthIncome = income.filter(item => {
                const d = new Date(item.date);
                return d.getMonth() === month && d.getFullYear() === year;
            });

            const monthExpenses = expenses.filter(item => {
                const d = new Date(item.date);
                return d.getMonth() === month && d.getFullYear() === year;
            });

            const totalIncome = monthIncome.reduce((sum, i) => sum + i.amountLKR, 0);
            const totalExpense = monthExpenses.reduce((sum, e) => sum + e.amountLKR, 0);

            // Convert to display currency
            earningsData.push(window.currencyManager.convert(totalIncome));
            expensesData.push(window.currencyManager.convert(totalExpense));
        }

        return { months, earningsData, expensesData };
    }

    prepareSubjectData(income) {
        const subjectTotals = {};

        income.forEach(item => {
            if (!subjectTotals[item.subject]) {
                subjectTotals[item.subject] = 0;
            }
            subjectTotals[item.subject] += item.amountLKR;
        });

        const subjects = Object.keys(subjectTotals);
        const amounts = subjects.map(s => window.currencyManager.convert(subjectTotals[s]));

        return { subjects, amounts };
    }

    renderMonthlyChart(data) {
        const ctx = document.getElementById('monthly-chart');
        if (!ctx) return;

        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const textColor = isDark ? '#d1d5db' : '#6b7280';
        const gridColor = isDark ? '#374151' : '#e5e7eb';

        this.charts.monthly = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.months,
                datasets: [
                    {
                        label: 'Earnings',
                        data: data.earningsData,
                        backgroundColor: 'rgba(16, 185, 129, 0.8)',
                        borderColor: 'rgb(16, 185, 129)',
                        borderWidth: 2,
                        borderRadius: 8
                    },
                    {
                        label: 'Expenses',
                        data: data.expensesData,
                        backgroundColor: 'rgba(239, 68, 68, 0.8)',
                        borderColor: 'rgb(239, 68, 68)',
                        borderWidth: 2,
                        borderRadius: 8
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        labels: { color: textColor }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { color: textColor },
                        grid: { color: gridColor }
                    },
                    x: {
                        ticks: { color: textColor },
                        grid: { color: gridColor }
                    }
                }
            }
        });
    }

    renderSubjectChart(data) {
        const ctx = document.getElementById('subject-chart');
        if (!ctx) return;

        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const textColor = isDark ? '#d1d5db' : '#6b7280';

        const colors = [
            'rgba(99, 102, 241, 0.8)',
            'rgba(16, 185, 129, 0.8)',
            'rgba(245, 158, 11, 0.8)',
            'rgba(239, 68, 68, 0.8)',
            'rgba(168, 85, 247, 0.8)',
            'rgba(59, 130, 246, 0.8)'
        ];

        this.charts.subject = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: data.subjects,
                datasets: [{
                    data: data.amounts,
                    backgroundColor: colors,
                    borderWidth: 2,
                    borderColor: isDark ? '#1f2937' : '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { color: textColor, padding: 15 }
                    }
                }
            }
        });
    }

    animateCountUp() {
        const elements = document.querySelectorAll('.count-up');
        elements.forEach(el => {
            const value = parseFloat(el.getAttribute('data-value'));
            const duration = 1000;
            const start = performance.now();

            const animate = (currentTime) => {
                const elapsed = currentTime - start;
                const progress = Math.min(elapsed / duration, 1);

                const current = value * progress;
                el.textContent = window.currencyManager.format(current);

                if (progress < 1) {
                    requestAnimationFrame(animate);
                }
            };

            requestAnimationFrame(animate);
        });
    }
}

window.dashboardComponent = new Dashboard();
