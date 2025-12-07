# 📁 Project Structure

## Current Project Organization

```
movie-streaming-app/
│
├── 📄 package.json                 # Root package.json (runs both backend & frontend)
├── 📄 .gitignore                   # Git ignore file
├── 📄 README.md                    # Main documentation
├── 📄 QUICKSTART.md                # Quick start guide
├── 📄 SETUP.md                     # Setup instructions
├── 📄 organize_movies.py           # Python script to organize movie files
│
├── 📂 server/                      # Backend Server
│   ├── index.js                    # Fastify server + API routes + Database
│   └── database.db                 # SQLite database (auto-created)
│
├── 📂 client/                       # Frontend React App
│   ├── package.json                # Frontend dependencies
│   ├── public/
│   │   └── index.html              # HTML template
│   └── src/
│       ├── index.js                # React entry point
│       ├── index.css               # Global styles
│       ├── App.js                  # Main App component with routing
│       ├── App.css                 # App styles
│       │
│       ├── 📂 components/          # Reusable components
│       │   ├── Navbar.js           # Navigation bar
│       │   ├── Navbar.css
│       │   └── VideoPlayer.js       # Video.js player component
│       │
│       └── 📂 pages/               # Page components
│           ├── AdminDashboard.js   # Admin CRUD interface
│           ├── AdminDashboard.css
│           ├── MovieWatch.js       # Movie watch page with player
│           ├── MovieWatch.css
│           ├── ActorProfile.js     # Actor profile page
│           ├── ActorProfile.css
│           ├── Gallery.js          # Screencaps gallery
│           ├── Gallery.css
│           ├── AllMovies.js        # All movies listing
│           ├── AllMovies.css
│           ├── AllActors.js        # All actors listing
│           └── AllActors.css
│
└── 📂 Movies/                      # Movie Storage (External NVMe)
    └── MovieName/                  # Each movie in its own folder
        ├── video.mp4
        └── screencaps.zip
```

## 📋 File Descriptions

### Root Level
- **package.json** - Root package with scripts to run both servers
- **organize_movies.py** - Python script to organize messy movie files into folders

### Backend (`server/`)
- **index.js** - Complete Fastify server with:
  - Database initialization (SQLite)
  - All API routes (movies, actors, tags, gallery)
  - Static file serving for Movies directory
  - CORS configuration

### Frontend (`client/`)
- **src/App.js** - Main app with React Router setup
- **src/components/** - Reusable UI components
- **src/pages/** - Page-level components for each route

### Storage (`Movies/`)
- Organized by movie name
- Each movie has its own folder with video and screencaps

## 🔄 How It Works

1. **Backend** (`server/index.js`):
   - Runs on port 3001
   - Serves API at `/api/*`
   - Serves static files from `Movies/` at `/movies/*`
   - SQLite database auto-creates on first run

2. **Frontend** (`client/`):
   - Runs on port 3000 (React dev server)
   - Makes API calls to `http://localhost:3001/api`
   - Uses React Router for navigation

3. **Running the App**:
   ```bash
   npm run dev          # Runs both (from root)
   npm run dev:server   # Backend only
   npm run dev:client   # Frontend only
   ```

## 📊 Database Structure

Database file: `server/database.db`

**Tables:**
- `movies` - Movie information
- `actors` - Actor information
- `tags` - Tag information
- `movie_actor` - Many-to-many relationship
- `movie_tag` - Many-to-many relationship
- `actor_tag` - Many-to-many relationship
- `favorite_movies` - User favorites
- `favorite_actors` - User favorites

## 🎯 Key Paths

- **API Base URL**: `http://localhost:3001/api`
- **Movies Storage**: `/Movies/` (relative to project root)
- **Database**: `server/database.db`
- **Frontend**: `http://localhost:3000`

