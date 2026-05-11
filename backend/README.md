# Audit Query Tool - Backend API

Flask-based REST API for querying IBM DB2 audit data.

## Setup

### Local Development

1. **Install dependencies:**
```bash
pip install -r requirements.txt
```

2. **Run the application:**
```bash
python app.py
```

The API will be available at `http://localhost:5000`

### Environment Variables

Create a `.env` file (optional):
```
FLASK_ENV=development
DATABASE=RAJHIDB
HOSTNAME=172.21.161.35
PORT=50004
UID=support
PWD=support@2017
```

## API Endpoints

### 1. Query by CIC
**POST** `/api/query/cic`

Request body:
```json
{
  "cic": "1234567890",
  "limit": 100,
  "from_date": "2026-05-01 00:00:00",
  "to_date": "2026-05-11 23:59:59"
}
```

### 2. Query by Flow IDs
**POST** `/api/query/flow_ids`

Request body:
```json
{
  "flow_ids": "FLOW001,FLOW002,FLOW003",
  "limit": 100,
  "from_date": "2026-05-01 00:00:00",
  "to_date": "2026-05-11 23:59:59"
}
```

### 3. Query by Request ID
**POST** `/api/query/request_id`

Request body:
```json
{
  "request_id": "REQ001,REQ002",
  "limit": 100,
  "from_date": "2026-05-01 00:00:00",
  "to_date": "2026-05-11 23:59:59"
}
```

### 4. Health Check
**GET** `/api/health`

Response:
```json
{
  "status": "healthy",
  "database": "connected"
}
```

## Deployment

### Heroku (Free Tier)

1. **Create Heroku account** at https://www.heroku.com/

2. **Install Heroku CLI** from https://devcenter.heroku.com/articles/heroku-cli

3. **Login to Heroku:**
```bash
heroku login
```

4. **Create Heroku app:**
```bash
heroku create your-app-name
```

5. **Deploy:**
```bash
git push heroku main
```

### Render.com (Free Tier)

1. **Create Render account** at https://render.com

2. **Connect GitHub repository**

3. **Create new Web Service**
   - Select your repository
   - Build command: `pip install -r requirements.txt`
   - Start command: `gunicorn --bind 0.0.0.0:$PORT app:app`

4. **Deploy** - automatic on GitHub push

### PythonAnywhere (Free Tier)

1. **Sign up** at https://www.pythonanywhere.com/

2. **Upload your files** via their web interface or Git

3. **Create Web app** → select Flask framework

4. **Configure WSGI file** to point to `app:app`

## Database Configuration

The application connects to IBM DB2 using these default credentials:
- **Database**: RAJHIDB
- **Host**: 172.21.161.35
- **Port**: 50004
- **User**: support
- **Password**: support@2017

**Important**: For security, use environment variables in production!

## CORS Configuration

CORS is enabled for all origins. For production, restrict to specific domains:

```python
from flask_cors import CORS

CORS(app, resources={
    r"/api/*": {
        "origins": ["https://your-frontend-domain.com"]
    }
})
```

## Testing

Test endpoints using curl:

```bash
# Query by CIC
curl -X POST http://localhost:5000/api/query/cic \
  -H "Content-Type: application/json" \
  -d '{"cic":"1234567890","limit":10}'

# Health check
curl http://localhost:5000/api/health
```

## Troubleshooting

### DLL Load Error
If you get `ImportError: DLL load failed while importing ibm_db`:
- Install IBM DB2 CLI driver
- Add the driver to PATH
- Restart application

### Port Already in Use
```bash
# Linux/Mac
lsof -i :5000
kill -9 <PID>

# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### Database Connection Failed
- Verify database server is online
- Check network connectivity
- Confirm credentials
- Test connection with IBM DB2 tools

## License

© 2026 Ejada Company
