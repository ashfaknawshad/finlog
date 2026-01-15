// Income Entry Component
class IncomeComponent {
  constructor() {
    this.templates = [];
  }

  async render() {
    this.templates = await window.finlogDB.getAllTemplates();

    const today = new Date().toISOString().split('T')[0];

    return `
      <div class="fade-in">
        <h2 class="card-title mb-4">Add Income</h2>
        
        <div class="card">
          <form id="income-form">
            ${this.templates.length > 0 ? `
              <div class="form-group">
                <label class="form-label">Quick Add from Template</label>
                <select id="template-select" class="form-select">
                  <option value="">-- Select a template --</option>
                  ${this.templates.map(t => `
                    <option value="${t.id}">${t.subject} - ${window.currencyManager.formatWithSymbol(t.ratePerStudentPerHour, 'LKR')}/student/hour</option>
                  `).join('')}
                </select>
              </div>
            ` : ''}

            <div class="form-group">
              <label class="form-label" for="income-date">Date *</label>
              <input type="date" id="income-date" class="form-input" value="${today}" required>
            </div>

            <div class="form-group">
              <label class="form-label" for="income-subject">Subject *</label>
              <input type="text" id="income-subject" class="form-input" placeholder="e.g., Mathematics" required>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="income-hours">Hours Taught *</label>
                <input type="number" id="income-hours" class="form-input" placeholder="2" step="0.5" min="0" required>
              </div>

              <div class="form-group">
                <label class="form-label" for="income-students">Number of Students *</label>
                <input type="number" id="income-students" class="form-input" placeholder="3" min="1" required>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="income-rate">Rate per Student per Hour (LKR) *</label>
              <input type="number" id="income-rate" class="form-input" placeholder="600" min="0" required>
            </div>

            <div class="form-group">
              <label class="form-label">Total Amount (LKR)</label>
              <div class="summary-amount" id="income-total" style="font-size: var(--font-size-2xl); color: var(--color-success);">
                Rs. 0.00
              </div>
            </div>

            <button type="submit" class="btn btn-primary btn-block">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              Add Income
            </button>
          </form>
        </div>

        <div class="card mt-4">
          <h3 class="card-title">Recent Income</h3>
          <div id="recent-income-list"></div>
        </div>
      </div>
    `;
  }

  async afterRender() {
    const form = document.getElementById('income-form');
    const templateSelect = document.getElementById('template-select');
    const hoursInput = document.getElementById('income-hours');
    const studentsInput = document.getElementById('income-students');
    const rateInput = document.getElementById('income-rate');
    const subjectInput = document.getElementById('income-subject');
    const totalDisplay = document.getElementById('income-total');

    // Template selection
    if (templateSelect) {
      templateSelect.addEventListener('change', (e) => {
        const templateId = parseInt(e.target.value);
        const template = this.templates.find(t => t.id === templateId);

        if (template) {
          subjectInput.value = template.subject;
          rateInput.value = template.ratePerStudentPerHour;
          this.updateTotal();
        }
      });
    }

    // Auto-calculate total
    const updateTotal = () => this.updateTotal();
    hoursInput.addEventListener('input', updateTotal);
    studentsInput.addEventListener('input', updateTotal);
    rateInput.addEventListener('input', updateTotal);

    // Form submission
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      await this.handleSubmit();
    });

    // Load recent income
    await this.loadRecentIncome();
  }

  updateTotal() {
    const hours = parseFloat(document.getElementById('income-hours').value) || 0;
    const students = parseInt(document.getElementById('income-students').value) || 0;
    const rate = parseFloat(document.getElementById('income-rate').value) || 0;

    const total = hours * students * rate;
    const totalDisplay = document.getElementById('income-total');
    totalDisplay.textContent = window.currencyManager.formatWithSymbol(total, 'LKR');
  }

  async handleSubmit() {
    const date = document.getElementById('income-date').value;
    const subject = document.getElementById('income-subject').value;
    const hours = parseFloat(document.getElementById('income-hours').value);
    const students = parseInt(document.getElementById('income-students').value);
    const rate = parseFloat(document.getElementById('income-rate').value);

    const amountLKR = hours * students * rate;

    await window.finlogDB.addIncome({
      date,
      subject,
      hours,
      students,
      ratePerStudentPerHour: rate,
      amountLKR
    });

    // Reset form
    document.getElementById('income-form').reset();
    document.getElementById('income-date').value = new Date().toISOString().split('T')[0];
    this.updateTotal();

    // Reload recent income
    await this.loadRecentIncome();

    // Show success feedback
    this.showSuccess();
  }

  async loadRecentIncome() {
    const income = await window.finlogDB.getAllIncome();
    const recent = income.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

    const container = document.getElementById('recent-income-list');

    if (recent.length === 0) {
      container.innerHTML = '<p class="text-center" style="color: var(--color-text-tertiary); padding: var(--space-4);">No income entries yet</p>';
      return;
    }

    container.innerHTML = recent.map(item => `
      <div class="template-item">
        <div class="template-info">
          <h3>${item.subject}</h3>
          <p>${new Date(item.date).toLocaleDateString()} • ${item.hours}h × ${item.students} students</p>
        </div>
        <div style="text-align: right;">
          <div style="font-size: var(--font-size-lg); font-weight: var(--font-weight-semibold); color: var(--color-success);">
            ${window.currencyManager.format(item.amountLKR)}
          </div>
          <button class="btn-icon danger" onclick="window.incomeComponent.deleteIncome(${item.id})">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      </div>
    `).join('');
  }

  async deleteIncome(id) {
    if (confirm('Delete this income entry?')) {
      await window.finlogDB.deleteIncome(id);
      await this.loadRecentIncome();

      // Refresh dashboard if it exists
      if (window.app && window.app.currentView === 'income') {
        // Just reload the income list
      } else if (window.app && window.app.currentView === 'dashboard') {
        // Refresh dashboard to update totals
        await window.app.navigateTo('dashboard');
      }
    }
  }

  showSuccess() {
    const totalDisplay = document.getElementById('income-total');
    const originalText = totalDisplay.textContent;
    totalDisplay.textContent = '✓ Added!';
    totalDisplay.style.color = 'var(--color-success)';

    setTimeout(() => {
      totalDisplay.textContent = 'Rs. 0.00';
      totalDisplay.style.color = 'var(--color-success)';
    }, 1500);
  }
}

window.incomeComponent = new IncomeComponent();
