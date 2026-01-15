// Templates Management Component
class TemplatesComponent {
    constructor() {
        this.editingId = null;
    }

    async render() {
        return `
      <div class="fade-in">
        <h2 class="card-title mb-4">Income Templates</h2>
        
        <div class="card mb-4">
          <h3 class="card-title">${this.editingId ? 'Edit Template' : 'Create New Template'}</h3>
          <form id="template-form">
            <div class="form-group">
              <label class="form-label" for="template-subject">Subject *</label>
              <input type="text" id="template-subject" class="form-input" placeholder="e.g., Mathematics" required>
            </div>

            <div class="form-group">
              <label class="form-label" for="template-rate">Rate per Student per Hour (LKR) *</label>
              <input type="number" id="template-rate" class="form-input" placeholder="600" min="0" step="0.01" required>
            </div>

            <div style="display: flex; gap: var(--space-3);">
              <button type="submit" class="btn btn-primary" style="flex: 1;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
                ${this.editingId ? 'Update Template' : 'Create Template'}
              </button>
              ${this.editingId ? `
                <button type="button" class="btn btn-secondary" onclick="window.templatesComponent.cancelEdit()">
                  Cancel
                </button>
              ` : ''}
            </div>
          </form>
        </div>

        <div class="card">
          <h3 class="card-title">Your Templates</h3>
          <div id="templates-list" class="template-list"></div>
        </div>
      </div>
    `;
    }

    async afterRender() {
        const form = document.getElementById('template-form');

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.handleSubmit();
        });

        await this.loadTemplates();
    }

    async handleSubmit() {
        const subject = document.getElementById('template-subject').value;
        const rate = parseFloat(document.getElementById('template-rate').value);

        if (this.editingId) {
            // Update existing template
            await window.finlogDB.updateTemplate({
                id: this.editingId,
                subject,
                ratePerStudentPerHour: rate
            });
            this.editingId = null;
        } else {
            // Create new template
            await window.finlogDB.addTemplate({
                subject,
                ratePerStudentPerHour: rate
            });
        }

        // Reset form
        document.getElementById('template-form').reset();

        // Reload templates
        await this.loadTemplates();

        // Update form title
        document.querySelector('#template-form').previousElementSibling.textContent = 'Create New Template';
    }

    async loadTemplates() {
        const templates = await window.finlogDB.getAllTemplates();
        const container = document.getElementById('templates-list');

        if (templates.length === 0) {
            container.innerHTML = `
        <div class="empty-state" style="padding: var(--space-8) var(--space-4);">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 60px; height: 60px;">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="12" y1="18" x2="12" y2="12"></line>
            <line x1="9" y1="15" x2="15" y2="15"></line>
          </svg>
          <h3>No templates yet</h3>
          <p>Create templates for quick income entry</p>
        </div>
      `;
            return;
        }

        container.innerHTML = templates.map(template => `
      <div class="template-item">
        <div class="template-info">
          <h3>${template.subject}</h3>
          <p>${window.currencyManager.formatWithSymbol(template.ratePerStudentPerHour, 'LKR')} per student per hour</p>
        </div>
        <div class="template-actions">
          <button class="btn-icon" onclick="window.templatesComponent.editTemplate(${template.id})" title="Edit">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>
          <button class="btn-icon danger" onclick="window.templatesComponent.deleteTemplate(${template.id})" title="Delete">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      </div>
    `).join('');
    }

    async editTemplate(id) {
        const template = await window.finlogDB.get('templates', id);

        if (template) {
            this.editingId = id;
            document.getElementById('template-subject').value = template.subject;
            document.getElementById('template-rate').value = template.ratePerStudentPerHour;

            // Update form title
            document.querySelector('#template-form').previousElementSibling.textContent = 'Edit Template';

            // Scroll to form
            document.querySelector('#template-form').scrollIntoView({ behavior: 'smooth' });
        }
    }

    cancelEdit() {
        this.editingId = null;
        document.getElementById('template-form').reset();
        document.querySelector('#template-form').previousElementSibling.textContent = 'Create New Template';
    }

    async deleteTemplate(id) {
        if (confirm('Delete this template? This will not affect existing income entries.')) {
            await window.finlogDB.deleteTemplate(id);
            await this.loadTemplates();
        }
    }
}

window.templatesComponent = new TemplatesComponent();
