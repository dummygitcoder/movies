# Movie Streaming App

A full-stack movie streaming application with support for 360° videos, actor profiles, tags, and screencap galleries.

## Project Structure

```
/
├── backend/          # Fastify + MySQL backend
├── frontend/         # React + Vite frontend
└── tools/            # Utility scripts
```

## Features

- 🎬 Movie streaming with 360° VR support
- 👤 Actor profiles with movies and screencaps
- 🏷️ Tag-based organization
- 📸 Screencap gallery
- 🔍 Advanced filtering and sorting
- ⚙️ Admin dashboard for CRUD operations
- 📦 ZIP-based screencap storage with streaming

## Prerequisites

- Node.js 18+ and npm
- MySQL 8.0+
- Python 3.8+ (for organize_movies.py tool)

## Setup

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from `.env.example`:
```bash
cp .env.example .env
```

4. Update `.env` with your MySQL credentials:
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=movie_streaming_app
MOVIE_ROOT=F:/Movies/
PORT=3001
CORS_ORIGIN=http://localhost:5173
```

5. Create the database:
```bash
mysql -u root -p < db/schema.sql
```

6. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:3001`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## Usage

### Organizing Movies

Use the Python tool to organize your movie files:

```bash
cd tools
python organize_movies.py
```

Set environment variables:
```bash
# Windows PowerShell
$env:SOURCE_FOLDER="C:\Users\YourName\Downloads"
$env:MOVIE_ROOT="F:\Movies"

# Linux/Mac
export SOURCE_FOLDER="/path/to/source"
export MOVIE_ROOT="/path/to/movies"
```

The tool will:
- Scan for video files (.mp4, .mkv, .avi, etc.)
- Match them with screencap ZIP files
- Organize into `F:/Movies/MovieName/` folders
- Skip existing folders (unless overwrite is enabled)

### Admin Dashboard

Access the admin dashboard at `http://localhost:5173/admin` to:
- Create/edit/delete movies, actors, and tags
- Manage movie-actor and movie-tag associations
- Set file paths (Windows absolute paths supported)

### Windows Path Storage

The app supports Windows absolute paths like `F:\Movies\MovieName\video.mp4`. These are stored exactly as provided and normalized for cross-platform compatibility.

## API Endpoints

### Movies
- `GET /api/movies` - Get all movies (with filters)
- `GET /api/movies/:id` - Get movie by ID
- `POST /api/movies` - Create movie
- `PUT /api/movies/:id` - Update movie
- `DELETE /api/movies/:id` - Delete movie
- `GET /api/movies/:id/screencap/:name` - Get screencap image

### Actors
- `GET /api/actors` - Get all actors
- `GET /api/actors/:id` - Get actor by ID
- `POST /api/actors` - Create actor
- `PUT /api/actors/:id` - Update actor
- `DELETE /api/actors/:id` - Delete actor

### Tags
- `GET /api/tags` - Get all tags
- `POST /api/tags` - Create tag
- `DELETE /api/tags/:id` - Delete tag

### Gallery
- `GET /api/gallery` - Get all screencaps

### Favorites
- `GET /api/favorites/movies` - Get favorite movies
- `POST /api/favorites/movies/:id` - Add favorite movie
- `DELETE /api/favorites/movies/:id` - Remove favorite movie

## Screencap Handling

The app supports two modes for screencaps:

1. **Extracted Folder Mode**: If `screencaps/` folder exists in the movie directory, images are served directly from the filesystem.

2. **ZIP Mode**: If only a ZIP file exists, individual images are streamed on-demand using `yauzl` without loading the entire ZIP into memory.

## Technologies

### Backend
- Fastify v4
- MySQL2
- yauzl (ZIP streaming)
- @fastify/multipart
- @fastify/static

### Frontend
- React 18
- Vite
- React Router
- Zustand
- TailwindCSS
- Video.js + videojs-vr

## License

ISC
