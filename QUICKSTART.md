# Quick Start Guide

## Prerequisites Check

- ✅ Node.js 18+ installed
- ✅ MySQL 8.0+ running on localhost:3306
- ✅ Python 3.8+ (optional, for organize_movies.py)

## Step-by-Step Setup

### 1. Database Setup

```bash
# Login to MySQL
mysql -u root -p

# Create database
mysql -u root -p < backend/db/schema.sql
```

Or manually:
```sql
CREATE DATABASE movie_streaming_app;
USE movie_streaming_app;
-- Then run the SQL from backend/db/schema.sql
```

### 2. Backend Setup

```bash
cd backend
npm install

# Create .env file (copy from .env.example or create manually)
# Edit .env with your MySQL credentials:
# DB_HOST=localhost
# DB_PORT=3306
# DB_USER=root
# DB_PASSWORD=your_password
# DB_NAME=movie_streaming_app
# MOVIE_ROOT=F:/Movies/
# PORT=3001
# CORS_ORIGIN=http://localhost:5173

npm run dev
```

Backend should start on `http://localhost:3001`

### 3. Frontend Setup

```bash
# In a new terminal
cd frontend
npm install
npm run dev
```

Frontend should start on `http://localhost:5173`

### 4. Verify Installation

1. Open `http://localhost:5173` in your browser
2. Navigate to Admin Dashboard
3. Create a test movie, actor, or tag
4. Check that data appears in MySQL database

## Common Issues

### Database Connection Error
- Verify MySQL is running: `mysql -u root -p`
- Check credentials in `backend/.env`
- Ensure database `movie_streaming_app` exists

### Port Already in Use
- Change `PORT` in `backend/.env`
- Update `CORS_ORIGIN` if port changed
- Update `vite.config.js` proxy if backend port changed

### Movie Files Not Found
- Verify `MOVIE_ROOT` path exists (e.g., `F:/Movies/`)
- Ensure video files are in correct structure:
  ```
  F:/Movies/
    MovieName/
      video.mp4
      cover.jpg
      screencaps.zip (optional)
  ```

### CORS Errors
- Ensure `CORS_ORIGIN` in backend `.env` matches frontend URL
- Default: `http://localhost:5173`

## Next Steps

1. Use `tools/organize_movies.py` to organize your movie files
2. Add movies via Admin Dashboard
3. Associate actors and tags with movies
4. Enjoy streaming!
