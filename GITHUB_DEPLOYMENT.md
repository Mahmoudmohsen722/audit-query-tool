# GitHub Deployment Guide

Complete step-by-step guide to deploy Audit Query Tool on GitHub.

## Prerequisites

- GitHub account (free at https://github.com)
- Git installed on your computer
- Backend deployed (Render, Heroku, or PythonAnywhere)

## Step 1: Create GitHub Repository

### Option A: New Repository

1. Go to https://github.com/new
2. Repository name: `audit-query-tool`
3. Description: `A web-based audit query system for IBM DB2`
4. Choose "Public" (for free GitHub Pages)
5. Click **Create Repository**

### Option B: Existing Repository

Skip to Step 2

## Step 2: Prepare Local Repository

```bash
# Navigate to project folder
cd "d:\My Dump\AuditQueryTool_Web"

# Initialize Git (if not already done)
git init

# Add all files
git add .

# Commit files
git commit -m "Initial commit: Audit Query Tool web version"
```

## Step 3: Connect to GitHub

```bash
# Add remote repository (replace with YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/audit-query-tool.git

# Rename branch if needed
git branch -M main

# Push to GitHub
git push -u origin main
```

## Step 4: Enable GitHub Pages for Frontend

### Using `docs` Folder (Recommended)

1. **In your repository**, click **Settings** → **Pages**
2. Under "Source", select:
   - Branch: `main`
   - Folder: `/docs` (OR `/`)
3. Click **Save**
4. Wait 2-5 minutes for build
5. Your site is now at: `https://YOUR_USERNAME.github.io/audit-query-tool`

**Option**: Put frontend files in `/docs` folder:
```bash
mkdir docs
copy frontend/* docs/
```

### Using `username.github.io` Repository (Alternative)

Create a special repository:
- Name: `YOUR_USERNAME.github.io`
- Add only frontend files
- Your site: `https://YOUR_USERNAME.github.io`

## Step 5: Update Frontend API URL

1. Edit `frontend/script.js` line 2 (or `docs/script.js`)

2. Change:
```javascript
const API_BASE_URL = 'http://localhost:5000';
```

To your production backend:
```javascript
const API_BASE_URL = 'https://your-backend-api.com';
// Examples:
// const API_BASE_URL = 'https://audit-api.onrender.com';  // Render
// const API_BASE_URL = 'https://your-app.herokuapp.com';   // Heroku
// const API_BASE_URL = 'https://yourusername.pythonanywhere.com'; // PythonAnywhere
```

3. Commit and push:
```bash
git add frontend/script.js  # or docs/script.js
git commit -m "Update API URL to production backend"
git push origin main
```

## Step 6: Deploy Backend (Choose One)

### Option A: Render.com

1. Go to https://render.com/dashboard
2. Click **New** → **Web Service**
3. Connect GitHub repository
4. Set build command: `pip install -r requirements.txt`
5. Set start command: `gunicorn --bind 0.0.0.0:$PORT app:app`
6. Click **Create Web Service**
7. Copy your Render URL (e.g., `https://audit-api-xyz.onrender.com`)
8. Update API URL in frontend

### Option B: Heroku

1. Go to https://www.heroku.com/
2. Click **Deploy** → **GitHub**
3. Sign in and authorize
4. Search and select your repository
5. Click **Deploy Branch**
6. Copy Heroku app URL (e.g., `https://your-app.herokuapp.com`)
7. Update API URL in frontend

### Option C: PythonAnywhere

1. Go to https://www.pythonanywhere.com/
2. Create account (free tier available)
3. Upload backend files
4. Set up Flask app
5. Get your URL (e.g., `https://username.pythonanywhere.com`)
6. Update API URL in frontend

## Step 7: Verify Deployment

### Test Frontend
1. Go to: `https://YOUR_USERNAME.github.io/audit-query-tool`
2. Should see the web interface

### Test API Connection
1. Open browser **DevTools** (F12)
2. Go to **Console** tab
3. Run:
```javascript
fetch('https://your-backend-api.com/api/health')
  .then(r => r.json())
  .then(d => console.log(d))
```
4. Should see: `{status: "healthy", database: "..."}` OR connection error

### Test Query
1. In frontend, click **Search by CIC**
2. Enter a CIC number
3. Should return results or show error

## Step 8: Update Documentation

Edit README.md with your deployed URLs:

```markdown
## Live Demo

- **Frontend**: https://YOUR_USERNAME.github.io/audit-query-tool
- **Backend API**: https://your-backend-api.com
- **API Docs**: https://your-backend-api.com/

## GitHub Repository

https://github.com/YOUR_USERNAME/audit-query-tool
```

Push changes:
```bash
git add README.md
git commit -m "Add live demo links"
git push origin main
```

## Step 9: Share Your App

Share links to:
- Frontend: `https://YOUR_USERNAME.github.io/audit-query-tool`
- GitHub: `https://github.com/YOUR_USERNAME/audit-query-tool`

## Troubleshooting

### GitHub Pages Not Working
- Wait 5+ minutes for first build
- Check **Settings** → **Pages** → look for build status
- Check **Actions** tab for build errors

### Frontend Can't Reach API
- Open DevTools Console (F12)
- Check error messages
- Verify API URL is correct
- Check CORS on backend
- Backend must be running

### 404 on Frontend
- Verify files are in correct location (`docs/` or `/`)
- Check filenames (case-sensitive on Linux)
- Verify index.html exists

### Continuous Deployment

GitHub automatically redeploys when you push:
```bash
# Make changes locally
git add .
git commit -m "Your changes"
git push origin main
# Wait 1-2 minutes - site updates automatically
```

## File Structure on GitHub

```
audit-query-tool/
├── frontend/
│   ├── index.html
│   ├── styles.css
│   ├── script.js
│   └── README.md
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   ├── Procfile
│   └── README.md
├── docs/              # (If using docs folder for Pages)
│   ├── index.html
│   ├── styles.css
│   └── script.js
└── README.md
```

## Environment Variables (Backend)

For sensitive data, use GitHub Secrets:

1. Go to **Settings** → **Secrets and variables** → **Actions**
2. Click **New repository secret**
3. Add variables like `DATABASE_PASSWORD`
4. Use in backend:
```python
import os
db_password = os.environ.get('DATABASE_PASSWORD')
```

## Backup & Updates

### Regular Backup
```bash
git push origin main  # After any changes
```

### Pull Latest from Remote
```bash
git pull origin main
```

### Switch between branches
```bash
git branch -a           # List all branches
git checkout main       # Switch to main
git checkout develop    # Switch to develop
```

## Next Steps

1. ✅ Repository created and pushed to GitHub
2. ✅ Frontend deployed to GitHub Pages
3. ✅ Backend deployed to Render/Heroku/PythonAnywhere
4. ✅ API URL updated in frontend
5. ✅ Everything tested and working
6. 📊 Monitor usage in deployed services
7. 🐛 Fix bugs and add features
8. 📈 Scale as needed

## Support

- GitHub Issues: Report bugs or request features
- GitHub Discussions: Ask questions
- Documentation: Check README files for help

---

**Your app is now live on the internet! 🎉**
