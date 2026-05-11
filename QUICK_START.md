# Quick Start Guide

Get the Audit Query Tool running in 5 minutes.

## 🚀 Quickest Option: Run Locally

### Step 1: Install Python
- Download from https://www.python.org/downloads/
- Make sure to check "Add Python to PATH"

### Step 2: Install Dependencies
```bash
cd "d:\My Dump\AuditQueryTool_Web\backend"
pip install -r requirements.txt
```

### Step 3: Start Backend
```bash
python app.py
```
You should see: `Running on http://127.0.0.1:5000`

### Step 4: Open Frontend (New Terminal)
```bash
cd "d:\My Dump\AuditQueryTool_Web\frontend"
python -m http.server 8000
```

### Step 5: Use the App
Open browser: **http://localhost:8000**

---

## 🌐 Deploy to Internet (Free)

### Frontend (5 minutes)
1. Create GitHub account at https://github.com
2. Create new repository (name: `audit-query-tool`)
3. Upload `frontend/` files
4. Enable GitHub Pages in Settings
5. Your site: `https://username.github.io/audit-query-tool`

### Backend (10 minutes)
1. Sign up at https://render.com (free)
2. Create new Web Service
3. Connect your GitHub repository
4. Set build command: `pip install -r requirements.txt`
5. Set start command: `gunicorn app:app`
6. Deploy
7. Update API URL in frontend

**See [GITHUB_DEPLOYMENT.md](GITHUB_DEPLOYMENT.md) for detailed instructions**

---

## 📋 Common Questions

**Q: Do I need to be a developer?**
A: No! Just follow the steps above.

**Q: Is it really free?**
A: Yes! GitHub Pages + Render.com offer free hosting.

**Q: Can others use my app?**
A: Yes! Share the GitHub Pages link with anyone.

**Q: Do I need my own server?**
A: No! GitHub and Render host it for you.

---

## ⚠️ Important

- Backend must have access to your DB2 database (172.21.161.35)
- If database is internal-only, deploy backend inside your company network
- For external use, work with your IT team

---

## 🆘 Need Help?

See detailed guides:
- [Backend README](backend/README.md)
- [Frontend README](frontend/README.md)
- [GitHub Deployment Guide](GITHUB_DEPLOYMENT.md)

---

**That's it! You now have a web app. 🎉**
