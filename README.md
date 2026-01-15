# Finlog - Personal Finance Tracker PWA

A mobile-first, offline-first Progressive Web App for personal finance tracking, optimized for freelance tutors.

## Features

✨ **Offline-First Architecture**
- Works 100% offline using IndexedDB
- Service Worker for asset caching
- Automatic sync when online

💰 **Multi-Currency Support**
- Base currency: LKR (Sri Lankan Rupees)
- Display in USD, EUR, GBP, JPY, AUD
- Live exchange rates with offline caching
- All data stored in LKR internally

📊 **Income & Expense Tracking**
- Quick income entry with templates
- Expense categorization
- Monthly summaries and reports
- Interactive charts (Chart.js)

⚡ **Quick Templates**
- Create reusable income templates
- Auto-calculate earnings (hours × students × rate)
- Edit and delete templates

🎨 **Modern UI/UX**
- Mobile-first responsive design
- Dark/Light mode with system detection
- Smooth animations and transitions
- iPhone-optimized

## Tech Stack

- **Frontend**: Vanilla JavaScript (no framework)
- **Storage**: IndexedDB
- **Charts**: Chart.js
- **PWA**: Service Worker, Web App Manifest
- **Styling**: CSS Custom Properties
- **API**: Free Exchange Rate API (no auth required)

## Local Development

1. **Clone or download the project**

2. **Serve locally** (choose one method):

   Using Python:
   ```bash
   python -m http.server 8080
   ```

   Using Node.js:
   ```bash
   npx http-server -p 8080
   ```

   Using PHP:
   ```bash
   php -S localhost:8080
   ```

3. **Open in browser**:
   ```
   http://localhost:8080
   ```

4. **Test offline mode**:
   - Open DevTools → Network tab
   - Check "Offline" checkbox
   - Reload page and verify app works

## Deployment to Vercel

### Option 1: Vercel CLI

1. **Install Vercel CLI**:
   ```bash
   npm i -g vercel
   ```

2. **Deploy**:
   ```bash
   cd finlog
   vercel
   ```

3. **Follow prompts**:
   - Set up and deploy: Yes
   - Which scope: Your account
   - Link to existing project: No
   - Project name: finlog (or your choice)
   - Directory: ./
   - Override settings: No

4. **Production deployment**:
   ```bash
   vercel --prod
   ```

### Option 2: Vercel Dashboard

1. Go to [vercel.com](https://vercel.com)
2. Sign in with GitHub/GitLab/Bitbucket
3. Click "Add New Project"
4. Import your repository or upload the folder
5. Configure:
   - Framework Preset: Other
   - Build Command: (leave empty)
   - Output Directory: ./
6. Click "Deploy"

### Option 3: GitHub Integration

1. Push code to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin YOUR_REPO_URL
   git push -u origin main
   ```

2. Import to Vercel from GitHub
3. Auto-deploy on every push

## Post-Deployment

After deployment:

1. **Test PWA installation**:
   - Open deployed URL on iPhone Safari
   - Tap Share → Add to Home Screen
   - Open from home screen
   - Verify standalone mode

2. **Verify offline functionality**:
   - Add some data while online
   - Turn off WiFi/data
   - Verify app loads and works

3. **Test currency conversion**:
   - Change display currency
   - Verify amounts convert correctly
   - Check "Last updated" timestamp

## Project Structure

```
finlog/
├── index.html              # Main HTML shell
├── manifest.json           # PWA manifest
├── service-worker.js       # Service worker for offline support
├── vercel.json            # Vercel deployment config
├── css/
│   ├── variables.css      # CSS custom properties
│   └── main.css          # Main styles
├── js/
│   ├── app.js            # Main app controller
│   ├── db.js             # IndexedDB wrapper
│   ├── currency.js       # Currency conversion
│   └── components/
│       ├── dashboard.js  # Dashboard view
│       ├── income.js     # Income entry
│       ├── expense.js    # Expense entry
│       └── templates.js  # Template management
└── icons/
    ├── icon-192.png      # PWA icon 192x192
    ├── icon-512.png      # PWA icon 512x512
    └── apple-touch-icon.png  # iOS icon 180x180
```

## Usage Guide

### Adding Income

1. Navigate to "Income" tab
2. (Optional) Select a template for quick entry
3. Fill in:
   - Date
   - Subject
   - Hours taught
   - Number of students
   - Rate per student per hour
4. Total auto-calculates
5. Click "Add Income"

### Adding Expense

1. Navigate to "Expense" tab
2. Fill in:
   - Date
   - Category
   - Amount (LKR)
   - Note (optional)
3. Click "Add Expense"

### Creating Templates

1. Navigate to "Templates" tab
2. Enter:
   - Subject name
   - Rate per student per hour
3. Click "Create Template"
4. Use template in Income tab for quick entry

### Viewing Dashboard

- Monthly earnings, expenses, and net balance
- Last 6 months bar chart
- Earnings breakdown by subject (pie chart)
- All amounts shown in selected display currency

### Changing Currency

1. Use currency selector in header
2. Select desired currency (LKR, USD, EUR, GBP, JPY, AUD)
3. All amounts convert automatically
4. Check "Last updated" info for exchange rate freshness

## Browser Compatibility

- ✅ Safari (iOS 11.3+)
- ✅ Chrome (Android/Desktop)
- ✅ Firefox
- ✅ Edge

## License

MIT License - Free to use and modify

## Support

For issues or questions, please open an issue on the repository.
