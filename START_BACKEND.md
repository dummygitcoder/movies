# How to Start the Backend Server

## Quick Fix for "ERR_CONNECTION_REFUSED"

The error means the backend server is not running. Follow these steps:

### Step 1: Verify Database is Running

Make sure MySQL is running on your system:
```powershell
# Check if MySQL service is running
Get-Service -Name MySQL* | Select-Object Name, Status
```

If MySQL is not running, start it:
```powershell
# Start MySQL service (adjust service name if different)
Start-Service MySQL80
# or
net start MySQL80
```

### Step 2: Create/Verify Database

```powershell
# Login to MySQL
mysql -u root -p

# Then run:
CREATE DATABASE IF NOT EXISTS movie_streaming_app;
USE movie_streaming_app;
# Then run the SQL from backend/db/schema.sql
```

Or run the schema file directly:
```powershell
cd backend
mysql -u root -p < db/schema.sql
```

### Step 3: Verify .env File

Make sure `backend/.env` exists and has correct values:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=movie_streaming_app
MOVIE_ROOT=F:/Movies/
PORT=3001
HOST=0.0.0.0
CORS_ORIGIN=http://localhost:5173
```

### Step 4: Start the Backend Server

Open a **new terminal/PowerShell window** and run:

```powershell
cd backend
npm run dev
```

You should see output like:
```
✅ Database connection successful
✅ Movie root directory exists: F:/Movies/
🚀 Server running on http://0.0.0.0:3001
📁 Movie root: F:/Movies/
```

### Step 5: Verify Server is Running

In another terminal, test the connection:
```powershell
curl http://localhost:3001/health
# or
Invoke-WebRequest -Uri "http://localhost:3001/health"
```

You should get: `{"status":"ok","timestamp":"..."}`

### Step 6: Keep Server Running

**IMPORTANT**: Keep the terminal window with `npm run dev` open. The server must stay running for the frontend to work.

## Troubleshooting

### "Database connection failed"
- Check MySQL is running
- Verify database `movie_streaming_app` exists
- Check username/password in `.env`
- Try connecting manually: `mysql -u root -p`

### "Port 3001 already in use"
- Another process is using port 3001
- Change PORT in `.env` to a different port (e.g., 3002)
- Update CORS_ORIGIN if you change the port

### "Movie root directory does not exist"
- Create the directory: `F:\Movies\`
- Or update MOVIE_ROOT in `.env` to an existing path

