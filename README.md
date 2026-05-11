# Audit Query Tool - Web Version

A modern web-based audit query system for IBM DB2 with REST API backend and responsive HTML/CSS/JS frontend.

## 🚀 Quick Start

### Frontend Only (No Backend)
```bash
# Option 1: Python HTTP Server
cd frontend
python -m http.server 8000

# Option 2: VS Code Live Server
# Right-click index.html → Open with Live Server
```

Open browser: `http://localhost:8000`

### Full Stack (Frontend + Backend)

**Terminal 1 - Start Backend:**
```bash
cd backend
pip install -r requirements.txt
python app.py
```
Backend runs at: `http://localhost:5000`

**Terminal 2 - Start Frontend:**
```bash
cd frontend
python -m http.server 8000
```
Frontend runs at: `http://localhost:8000`

## 📁 Project Structure

```
AuditQueryTool_Web/
├── frontend/              # HTML/CSS/JS web interface
│   ├── index.html        # Main page
│   ├── styles.css        # Responsive styles
│   ├── script.js         # JavaScript logic
│   └── README.md         # Frontend docs
│
├── backend/              # Flask REST API
│   ├── app.py           # API endpoints
│   ├── requirements.txt  # Python dependencies
│   ├── Procfile         # Deployment config
│   └── README.md        # Backend docs
│
└── README.md            # This file
```

## ✨ Features

### Query Types
- 🆔 Search by CIC (Customer ID)
- 🔄 Search by Flow IDs (comma-separated)
- 📋 Search by Request ID (comma-separated)

### Filtering & Search
- 📅 Date range filtering with time precision
- 🔍 Real-time full-text search
- ⚙️ Configurable result limit
- 📊 Column sorting (click headers)

### Data Management
- 📥 Export results to CSV
- 📈 Statistics dashboard (Total, Success, Error, Warning)
- 🎨 Color-coded rows by status
- 📱 Responsive design (desktop, tablet, mobile)

### UI/UX
- ⏳ Dynamic loading indicator
- 💾 Query history support
- ❓ Inline help documentation
- 🔌 Database connection status
- 🎯 Keyboard shortcuts

## 🔑 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/query/cic` | POST | Query by Customer ID |
| `/api/query/flow_ids` | POST | Query by Flow IDs |
| `/api/query/request_id` | POST | Query by Request ID |
| `/api/health` | GET | Health check |

### Example Request
```bash
curl -X POST http://localhost:5000/api/query/cic \
  -H "Content-Type: application/json" \
  -d '{
    "cic": "1234567890",
    "limit": 100,
    "from_date": "2026-05-01 00:00:00",
    "to_date": "2026-05-11 23:59:59"
  }'
```

## 🌐 Free Hosting Options

### Backend Hosting

1. **Render.com** (Recommended)
   - Free tier includes 750 hours/month
   - Easy GitHub integration
   - Auto-deploys on push
   - [Render Deployment Guide](backend/README.md#rendercom-free-tier)

2. **Heroku** (Legacy but still free)
   - Simple one-command deployment
   - [Heroku Deployment Guide](backend/README.md#heroku-free-tier)

3. **PythonAnywhere**
   - Beginner-friendly
   - Web-based setup
   - [PythonAnywhere Guide](backend/README.md#pythonanywhere-free-tier)

### Frontend Hosting

1. **GitHub Pages** (Recommended)
   - Free, built-in to GitHub
   - No configuration needed
   - [GitHub Pages Guide](frontend/README.md#github-pages-free)

2. **Netlify**
   - One-click deployment
   - [Netlify Guide](frontend/README.md#netlify-free)

3. **Vercel**
   - Zero-config deployment
   - [Vercel Guide](frontend/README.md#vercel-free)

## 🛠️ Configuration

### Connect Frontend to Backend

Edit `frontend/script.js` line 2:

```javascript
// Development
const API_BASE_URL = 'http://localhost:5000';

// Production (example)
const API_BASE_URL = 'https://audit-api-production.herokuapp.com';
```

### Database Connection

Edit `backend/app.py` line 10-17 to change database credentials:

```python
DB_CONFIG = {
    'DATABASE': 'RAJHIDB',
    'HOSTNAME': '172.21.161.35',
    'PORT': '50004',
    'UID': 'support',
    'PWD': 'support@2017'
}
```

**Security Note**: In production, use environment variables:
```bash
export DATABASE_HOST=your-host
export DATABASE_USER=your-user
export DATABASE_PASSWORD=your-password
```

## 📋 Requirements

### Backend
- Python 3.7+
- IBM DB2 CLI driver (for ibm_db library)
- Flask, CORS support, Gunicorn

### Frontend
- Modern browser (Chrome, Firefox, Safari, Edge)
- JavaScript enabled
- No additional dependencies

### Network
- Access to IBM DB2 server (172.21.161.35:50004)
- HTTPS recommended for production

## 🚀 Deployment Checklist

- [ ] Update API URL in `frontend/script.js`
- [ ] Test backend with `curl` or Postman
- [ ] Test frontend locally
- [ ] Deploy backend to Render/Heroku/PythonAnywhere
- [ ] Deploy frontend to GitHub Pages/Netlify/Vercel
- [ ] Update frontend API URL to production backend
- [ ] Test all queries in production
- [ ] Monitor error logs
- [ ] Set up HTTPS certificate

## 📊 Color Legend

| Color | Status | Meaning |
|-------|--------|---------|
| 🟢 Green | Success | Status = I000000 |
| 🔴 Red | Error | Status = E999999 |
| 🟡 Yellow | Warning | Status starts with E |
| ⚪ White | Other | All other statuses |

## 🐛 Troubleshooting

### API Connection Error
```
"Error: Failed to fetch"
```
**Solutions:**
- Check backend is running
- Verify API_BASE_URL in script.js
- Check CORS settings on backend
- Open DevTools (F12) → Network tab

### Database Connection Failed
```
"Error: Database connection failed"
```
**Solutions:**
- Verify IBM DB2 server is accessible
- Check database credentials
- Ensure IBM DB2 CLI driver is installed
- Test connection: `ibm_db_setup` command

### DLL Load Error (Windows)
```
"ImportError: DLL load failed while importing ibm_db"
```
**Solutions:**
- Install IBM Data Server Driver Package
- Add driver path to system PATH
- Restart Python/terminal
- See [Backend README](backend/README.md#dll-load-error)

## 📚 Documentation

- [Backend API Documentation](backend/README.md)
- [Frontend User Guide](frontend/README.md)
- [Database Schema](docs/database-schema.md) *(if available)*

## 👥 Support

For issues:
1. Check troubleshooting section above
2. Review error messages in browser console (F12)
3. Check backend logs for API errors
4. Open GitHub issue with:
   - Error message
   - Steps to reproduce
   - Screenshots (if applicable)

## 📄 License

© 2026 Ejada Company

Developed by: **Mohamed Mohsen**

## 🔗 Related Files

- [Desktop Application](../DB.Py) - Original Tkinter version
- [Project Structure](.) - All project files

---

**Happy Querying! 🎉**
