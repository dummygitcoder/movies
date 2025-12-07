# 🎬 Movie Streaming Web App

A personal movie streaming web application built with Node.js, Fastify, React, and SQLite.

## 🛠️ Tech Stack

- **Backend:** Node.js + Fastify
- **Frontend:** React
- **Database:** SQLite (better-sqlite3)
- **Video Player:** Video.js with VR support
- **Storage:** External NVMe SSD (1TB)

## 📦 Installation

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Python 3 (for organizing script)

### Setup

1. **Install backend dependencies:**
   ```bash
   npm install
   ```

2. **Install frontend dependencies:**
   ```bash
   cd client
   npm install
   cd ..
   ```

3. **Create Movies directory:**
   ```bash
   mkdir Movies
   ```

4. **Start development servers:**
   ```bash
   npm run dev
   ```

   This will start:
   - Backend server on `http://localhost:3001`
   - Frontend dev server on `http://localhost:3000`

## 📁 Project Structure

```
.
├── server/
│   └── index.js          # Fastify backend server
├── client/
│   ├── src/
│   │   ├── components/   # React components
│   │   └── pages/        # Page components
│   └── public/
├── Movies/               # Movie storage (external NVMe)
│   └── MovieName/
│       ├── video.mp4
│       └── screencaps.zip
├── organize_movies.py    # Python script to organize files
└── package.json
```

## 🎯 Features

### 1. Admin Dashboard
- Add/Edit/Delete Movies, Actors, Tags
- Simple CRUD interface

### 2. Movie Watch Page
- Video player (normal or 360 VR)
- Movie metadata (title, year, duration, views)
- Tags and actors
- Screencaps gallery

### 3. Actor Profile Page
- Cover and profile pictures
- Stats (views, movie count)
- Movies grid
- Actor tags
- Screencaps from movies

### 4. Gallery Page
- All screencaps from all movies
- Sortable (newest, most viewed, A-Z)

### 5. All Movies Page
- Sortable by: Newest, Most Viewed, A-Z, Year
- Filterable by: Tag, Actor

### 6. All Actors Page
- Clean grid of actor cards
- Links to actor profiles

## 🗄️ Database Schema

- **movies:** id, name, video_path, cover_path, duration, year, screencaps_zip_path, views, is_360
- **actors:** id, name, profile_pic, cover_pic, views
- **tags:** id, name
- **movie_actor:** Many-to-many relationship
- **movie_tag:** Many-to-many relationship
- **actor_tag:** Many-to-many relationship
- **favorite_movies:** Favorite movies
- **favorite_actors:** Favorite actors

## 📂 File Organization

Movies should be organized in the following structure:

```
/Movies/
   /MovieName/
       video.mp4
       screencaps.zip
```

## 🔧 Organizing Existing Files

If you have messy movie files, use the Python script to organize them:

```bash
# Dry run (see what would be done)
python organize_movies.py "D:\Movies" --dry-run

# Actually organize files
python organize_movies.py "D:\Movies"
```

The script will:
1. Detect video files
2. Find corresponding screencap ZIP files
3. Create organized folder structure
4. Move files into folders

## 🚀 Production Build

1. **Build frontend:**
   ```bash
   npm run build
   ```

2. **Start production server:**
   ```bash
   npm start
   ```

## 📝 API Endpoints

### Movies
- `GET /api/movies` - List all movies (with sorting/filtering)
- `GET /api/movies/:id` - Get movie details
- `POST /api/movies` - Create movie
- `PUT /api/movies/:id` - Update movie
- `DELETE /api/movies/:id` - Delete movie

### Actors
- `GET /api/actors` - List all actors
- `GET /api/actors/:id` - Get actor details
- `POST /api/actors` - Create actor
- `PUT /api/actors/:id` - Update actor
- `DELETE /api/actors/:id` - Delete actor

### Tags
- `GET /api/tags` - List all tags
- `POST /api/tags` - Create tag
- `DELETE /api/tags/:id` - Delete tag

### Gallery
- `GET /api/gallery` - Get all screencaps

## 🎥 Video Player

The app uses Video.js with VR plugin support for 360 videos. Set `is_360: true` in the database for 360 videos.

## 📌 Notes

- Video files are served statically from the `/Movies` directory
- Screencaps are stored as ZIP files to save space
- The database is automatically initialized on first run
- Views are automatically incremented when watching a movie

## 🔒 Security

This is a personal app, not designed for multi-user systems. For production use, add authentication and authorization.

