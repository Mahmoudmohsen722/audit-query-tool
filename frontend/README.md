# Audit Query Tool - Frontend

Modern, responsive HTML/CSS/JavaScript interface for querying audit data.

## Features

- **Query Options**
  - Search by CIC (Customer ID)
  - Search by Flow IDs (comma-separated)
  - Search by Request ID (comma-separated)

- **Filtering & Search**
  - Date range selection with time
  - Full-text search across all columns
  - Result limit control
  - Column sorting (click headers)

- **Data Export**
  - Export results to CSV

- **UI/UX**
  - Responsive design (mobile-friendly)
  - Color-coded rows (Success/Error/Warning)
  - Real-time search
  - Loading indicator
  - Help documentation

## Setup

### Local Development

1. **Simple HTTP Server** (Python 3):
```bash
python -m http.server 8000
```

Then open: `http://localhost:8000`

2. **Using Live Server** (VS Code):
- Install "Live Server" extension
- Right-click `index.html` → "Open with Live Server"

### Configuration

Edit the API URL in `script.js`:

```javascript
// Development
const API_BASE_URL = 'http://localhost:5000';

// Production
const API_BASE_URL = 'https://your-backend-api.com';
```

## Deployment

### GitHub Pages (Free)

1. **Create GitHub repository** (must be named `username.github.io` OR create a `docs` folder in existing repo)

2. **Push frontend files:**
```bash
git add .
git commit -m "Initial commit"
git push origin main
```

3. **Enable GitHub Pages:**
   - Go to Settings → Pages
   - Select `main` branch (or `docs` folder)
   - Your site is live at `https://username.github.io`

4. **Update API URL** in `script.js` to point to your deployed backend

### Netlify (Free)

1. **Connect GitHub** at https://netlify.com

2. **Drag and drop** your frontend folder

3. **Or use Netlify CLI:**
```bash
npm install -g netlify-cli
netlify deploy --prod --dir=.
```

### Vercel (Free)

1. **Sign up** at https://vercel.com

2. **Import GitHub repository**

3. **Deploy** - automatic on push

## File Structure

```
frontend/
├── index.html      # Main HTML file
├── styles.css      # Styling
├── script.js       # JavaScript logic
└── README.md       # This file
```

## Browser Compatibility

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Performance

- No dependencies (vanilla JavaScript)
- Lightweight (~50KB total)
- Client-side filtering and sorting
- Responsive table with scrolling

## Security Notes

- Frontend is public and visible to users
- Never put sensitive credentials in frontend code
- API credentials should be in backend only
- Use HTTPS in production
- Implement authentication if needed

## Troubleshooting

### API Connection Error
- Check `API_BASE_URL` in `script.js`
- Ensure backend is running
- Check CORS settings on backend
- Open browser DevTools (F12) → Console for error details

### Table Not Displaying
- Verify API response in Network tab
- Check browser console for JavaScript errors
- Ensure headers and data match

### Export Not Working
- Check browser console for errors
- Verify data is loaded
- Try different export format

## Accessibility

- Semantic HTML structure
- ARIA labels where needed
- Keyboard navigation support
- Color contrast WCAG AA compliant
- Mobile-responsive design

## Future Enhancements

- [ ] Column width adjustment (resizable headers)
- [ ] Bulk operations
- [ ] Advanced filtering UI
- [ ] Data visualization (charts)
- [ ] User authentication
- [ ] Query history/favorites
- [ ] Dark mode
- [ ] Multi-language support

## License

© 2026 Ejada Company
