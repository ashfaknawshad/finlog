// Expense Entry Component
class ExpenseComponent {
  constructor() {
    this.categories = [
      'Transport',
      'Food',
      'Internet',
      'Utilities',
      'Education',
      'Health',
      'Entertainment',
      'Other'
    ];
  }

  async render() {
    const today = new Date().toISOString().split('T')[0];

    return `
      <div class="fade-in">
        <h2 class="card-title mb-4">Add Expense</h2>
        
        <div class="card">
          <form id="expense-form">
            <div class="form-group">
              <label class="form-label" for="expense-date">Date *</label>
              <input type="date" id="expense-date" class="form-input" value="${today}" required>
            </div>

            <div class="form-group">
              <label class="form-label" for="expense-category">Category *</label>
              <select id="expense-category" class="form-select" required>
                <option value="">-- Select category --</option>
                ${this.categories.map(cat => `<option value="${cat}">${cat}</option>`).join('')}
              </select>
            </div>

            <div class="form-group">
              <label class="form-label" for="expense-amount">Amount (LKR) *</label>
              <input type="number" id="expense-amount" class="form-input" placeholder="500" min="0" step="0.01" required>
            </div>

            <div class="form-group">
              <label class="form-label" for="expense-note">Note (Optional)</label>
              <textarea id="expense-note" class="form-textarea" placeholder="Add details about this expense..." rows="3"></textarea>
            </div>

            <button type="submit" class="btn btn-primary btn-block">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              Add Expense
            </button>
          </form>
        </div>

        <div class="card mt-4">
          <h3 class="card-title">Recent Expenses</h3>
          <div id="recent-expense-list"></div>
        </div>
      </div>
    `;
  }

  async afterRender() {
    const form = document.getElementById('expense-form');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      await this.handleSubmit();
    });

    await this.loadRecentExpenses();
  }

  async handleSubmit() {
    const date = document.getElementById('expense-date').value;
    const category = document.getElementById('expense-category').value;
    const amount = parseFloat(document.getElementById('expense-amount').value);
    const note = document.getElementById('expense-note').value;

    await window.finlogDB.addExpense({
      date,
      category,
      amountLKR: amount,
      note
    });

    // Reset form
    document.getElementById('expense-form').reset();
    document.getElementById('expense-date').value = new Date().toISOString().split('T')[0];

    // Reload recent expenses
    await this.loadRecentExpenses();

    // Show success
    this.showSuccess();
  }

  async loadRecentExpenses() {
    const expenses = await window.finlogDB.getAllExpenses();
    const recent = expenses.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

    const container = document.getElementById('recent-expense-list');

    if (recent.length === 0) {
      container.innerHTML = '<p class="text-center" style="color: var(--color-text-tertiary); padding: var(--space-4);">No expense entries yet</p>';
      return;
    }

    container.innerHTML = recent.map(item => `
      <div class="template-item">
        <div class="template-info">
          <h3>${item.category}</h3>
          <p>${new Date(item.date).toLocaleDateString()}${item.note ? ' • ' + item.note : ''}</p>
        </div>
        <div style="text-align: right;">
          <div style="font-size: var(--font-size-lg); font-weight: var(--font-weight-semibold); color: var(--color-danger);">
            ${window.currencyManager.format(item.amountLKR)}
          </div>
          <button class="btn-icon danger" onclick="window.expenseComponent.deleteExpense(${item.id})">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      </div>
    `).join('');
  }

  async deleteExpense(id) {
    if (confirm('Delete this expense?')) {
      await window.finlogDB.deleteExpense(id);
      await this.loadRecentExpenses();

      // Refresh dashboard if it exists
      if (window.app && window.app.currentView === 'expense') {
        // Just reload the expense list
      } else if (window.app && window.app.currentView === 'dashboard') {
        // Refresh dashboard to update totals
        await window.app.navigateTo('dashboard');
      }
    }
  }

  showSuccess() {
    const btn = document.querySelector('#expense-form button[type="submit"]');
    const originalHTML = btn.innerHTML;
    btn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg> Added!';
    btn.disabled = true;

    setTimeout(() => {
      btn.innerHTML = originalHTML;
      btn.disabled = false;
    }, 1500);
  }
}

window.expenseComponent = new ExpenseComponent();
