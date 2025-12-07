# 🚀 Quick Start Guide

## Step 1: Install Dependencies

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

## Step 2: Organize Your Movies (Optional)

If you have messy movie files, organize them first:

```bash
# Dry run to see what will happen
python organize_movies.py "D:\YourMoviesFolder" --dry-run

# Actually organize the files
python organize_movies.py "D:\YourMoviesFolder"
```

This will create the folder structure:
```
Movies/
  MovieName1/
    video.mp4
    screencaps.zip
  MovieName2/
    video.mp4
    screencaps.zip
```

## Step 3: Start the Application

```bash
# Start both backend and frontend
npm run dev
```

Or start them separately:

```bash
# Terminal 1: Backend
npm run dev:server

# Terminal 2: Frontend
npm run dev:client
```

## Step 4: Access the App

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

## Step 5: Add Your First Movie

1. Go to **Admin Dashboard** (http://localhost:3000/admin)
2. Click **Add Movie**
3. Fill in the form:
   - **Name**: Movie title
   - **Video Path**: Relative path from Movies folder (e.g., `MovieName/video.mp4`)
   - **Cover Path**: Path to cover image (e.g., `MovieName/cover.jpg`)
   - **Duration**: Movie length in minutes
   - **Year**: Release year
   - **Screencaps ZIP Path**: Path to screencaps ZIP (e.g., `MovieName/screencaps.zip`)
   - **360 VR Video**: Check if it's a 360 video

4. Click **Save**

## Step 6: Add Actors and Tags

1. In Admin Dashboard, switch to **Actors** tab
2. Add actors with profile and cover pictures
3. Switch to **Tags** tab
4. Add tags (e.g., "Action", "Comedy", "Sci-Fi")

## Step 7: Link Movies with Actors and Tags

After creating movies, actors, and tags, you can link them:

- Movies ↔ Actors: Many-to-many relationship
- Movies ↔ Tags: Many-to-many relationship
- Actors ↔ Tags: Many-to-many relationship

(You'll need to add API endpoints or UI for this, or do it directly in the database)

## Tips

- **Video Paths**: Always use relative paths from the `Movies/` folder
- **360 Videos**: Make sure to check the "360 VR Video" checkbox for 360 videos
- **Screencaps**: Store as ZIP files to save space
- **Database**: The SQLite database is created automatically at `server/database.db`

## Troubleshooting

### Videos not playing?
- Check that video paths are correct and relative to `Movies/` folder
- Ensure the video file exists at the specified path
- Check browser console for errors

### 360 videos not working?
- Make sure `is_360` is set to `1` in the database
- Check that videojs-vr plugin is loaded (check browser console)
- Try refreshing the page

### CORS errors?
- Backend CORS is enabled for all origins in development
- If issues persist, check `server/index.js` CORS configuration

### Database errors?
- Delete `server/database.db` to reset the database
- The schema will be recreated on next server start

