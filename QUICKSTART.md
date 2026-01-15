# Quick Start Guide - Finlog PWA

## 🚀 Deploy to Vercel (Recommended)

### Option 1: Vercel CLI (Fastest)

```bash
# Install Vercel CLI globally
npm install -g vercel

# Navigate to project
cd c:\Users\SNC\finlog

# Deploy to production
vercel --prod
```

Follow the prompts:
- **Set up and deploy**: Yes
- **Which scope**: Your account
- **Link to existing project**: No
- **Project name**: finlog
- **Directory**: `./`
- **Override settings**: No

Your app will be live at: `https://finlog-[random].vercel.app`

### Option 2: Vercel Dashboard

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **"Add New Project"**
3. Click **"Browse"** and select the `c:\Users\SNC\finlog` folder
4. Configure:
   - Framework Preset: **Other**
   - Build Command: *(leave empty)*
   - Output Directory: `./`
5. Click **"Deploy"**

---

## 🧪 Test Locally First

```bash
# Navigate to project
cd c:\Users\SNC\finlog

# Start local server (choose one):
python -m http.server 8080
# OR
npx http-server -p 8080

# Open in browser
http://localhost:8080
```

### Test Checklist

- [ ] Create a template (e.g., "Mathematics - Rs. 600")
- [ ] Add income using the template
- [ ] Add an expense
- [ ] View dashboard with charts
- [ ] Toggle dark/light mode
- [ ] Change currency (USD, EUR, etc.)
- [ ] Test offline (DevTools → Network → Offline)

---

## 📱 Install on iPhone

After deploying to Vercel:

1. Open the deployed URL in **Safari** on iPhone
2. Tap the **Share** button (square with arrow)
3. Scroll down and tap **"Add to Home Screen"**
4. Tap **"Add"**
5. Open Finlog from your home screen

The app will run in standalone mode (no browser UI).

---

## 🔧 Troubleshooting

### Service Worker Not Registering
- Make sure you're accessing via HTTPS (Vercel provides this)
- Clear browser cache and reload

### Charts Not Showing
- Check browser console for errors
- Ensure Chart.js CDN is accessible

### Currency Conversion Not Working
- First load requires internet to fetch rates
- After first fetch, works offline with cached rates

### Data Not Persisting
- Check if IndexedDB is enabled in browser
- Private/Incognito mode may block IndexedDB

---

## 📊 Project Structure

```
finlog/
├── index.html          # Main app
├── manifest.json       # PWA config
├── service-worker.js   # Offline support
├── vercel.json        # Deployment config
├── README.md          # Full documentation
├── css/
│   ├── variables.css  # Design tokens
│   └── main.css      # Styles
├── js/
│   ├── app.js        # Main controller
│   ├── db.js         # Database
│   ├── currency.js   # Currency manager
│   └── components/   # UI components
└── icons/            # PWA icons
```

---

## 🎯 Key Features

✅ **100% Offline** - Works without internet after first load  
✅ **Multi-Currency** - Display in LKR, USD, EUR, GBP, JPY, AUD  
✅ **Quick Entry** - Template-based income tracking  
✅ **Visual Reports** - Charts and monthly summaries  
✅ **Dark Mode** - Auto-detects system preference  
✅ **Zero Cost** - No paid APIs or services  

---

## 📖 Full Documentation

See [README.md](file:///c:/Users/SNC/finlog/README.md) for complete documentation including:
- Detailed feature descriptions
- API documentation
- Advanced deployment options
- Usage guide

---

## 🆘 Support

For issues or questions:
1. Check browser console for errors
2. Verify all files are present
3. Test in different browsers
4. Check Vercel deployment logs

---

**Ready to deploy!** 🚀

Run `vercel --prod` in the finlog directory to go live.
