const fastify = require('fastify')({ logger: true });
const path = require('path');
const fs = require('fs').promises;
const fsSync = require('fs');
const mysql = require('mysql2/promise');
const AdmZip = require('adm-zip');

// Register plugins
fastify.register(require('@fastify/cors'), {
  origin: true
});

fastify.register(require('@fastify/multipart'), {
  limits: {
    fileSize: 10 * 1024 * 1024 * 1024 // 10GB limit
  }
});

fastify.register(require('@fastify/static'), {
  root: path.join(__dirname, '../Movies'),
  prefix: '/movies/',
});

// Database setup
const dbConfig = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: '',
  database: 'movie_streaming_app',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

const pool = mysql.createPool(dbConfig);

// Helper function to execute queries
async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

// Helper function to execute queries and return result (for INSERT/UPDATE)
async function queryResult(sql, params = []) {
  const [result] = await pool.execute(sql, params);
  return result;
}

// Initialize database schema
async function initDatabase() {
  try {
  // Movies table
    await query(`
    CREATE TABLE IF NOT EXISTS movies (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
      video_path TEXT NOT NULL,
      cover_path TEXT,
        duration INT,
        year INT,
      screencaps_zip_path TEXT,
        views INT DEFAULT 0,
        is_360 TINYINT(1) DEFAULT 0
    )
  `);

  // Actors table
    await query(`
    CREATE TABLE IF NOT EXISTS actors (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
      profile_pic TEXT,
      cover_pic TEXT,
        views INT DEFAULT 0
    )
  `);

  // Tags table
    await query(`
    CREATE TABLE IF NOT EXISTS tags (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL
    )
  `);

  // Join tables
    await query(`
    CREATE TABLE IF NOT EXISTS movie_actor (
        movie_id INT,
        actor_id INT,
      PRIMARY KEY (movie_id, actor_id),
        FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
        FOREIGN KEY (actor_id) REFERENCES actors(id) ON DELETE CASCADE
    )
  `);

    await query(`
    CREATE TABLE IF NOT EXISTS movie_tag (
        movie_id INT,
        tag_id INT,
      PRIMARY KEY (movie_id, tag_id),
        FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
        FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
    )
  `);

    await query(`
    CREATE TABLE IF NOT EXISTS actor_tag (
        actor_id INT,
        tag_id INT,
      PRIMARY KEY (actor_id, tag_id),
        FOREIGN KEY (actor_id) REFERENCES actors(id) ON DELETE CASCADE,
        FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
    )
  `);

  // Favorites tables
    await query(`
    CREATE TABLE IF NOT EXISTS favorite_movies (
        movie_id INT PRIMARY KEY,
        FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
    )
  `);

    await query(`
    CREATE TABLE IF NOT EXISTS favorite_actors (
        actor_id INT PRIMARY KEY,
        FOREIGN KEY (actor_id) REFERENCES actors(id) ON DELETE CASCADE
      )
    `);

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
}

// Routes
fastify.register(async function (fastify) {
  // Movies routes
  fastify.get('/api/movies', async (request, reply) => {
    try {
    const { sort = 'newest', tag, actor } = request.query;
    
      let querySql = 'SELECT * FROM movies';
    const params = [];
    const conditions = [];

    if (tag) {
      conditions.push('id IN (SELECT movie_id FROM movie_tag WHERE tag_id = ?)');
        params.push(parseInt(tag));
    }

    if (actor) {
      conditions.push('id IN (SELECT movie_id FROM movie_actor WHERE actor_id = ?)');
        params.push(parseInt(actor));
    }

    if (conditions.length > 0) {
        querySql += ' WHERE ' + conditions.join(' AND ');
    }

    switch (sort) {
      case 'newest':
          querySql += ' ORDER BY id DESC';
        break;
      case 'most_viewed':
          querySql += ' ORDER BY views DESC';
        break;
      case 'a-z':
          querySql += ' ORDER BY name ASC';
        break;
      case 'year':
          querySql += ' ORDER BY year DESC';
        break;
    }

      const movies = await query(querySql, params);
    return movies;
    } catch (error) {
      fastify.log.error('Error fetching movies:', error);
      return reply.code(500).send({ error: error.message || 'Internal server error' });
    }
  });

  fastify.get('/api/movies/:id', async (request, reply) => {
    try {
    const { id } = request.params;
      const movies = await query('SELECT * FROM movies WHERE id = ?', [id]);
      const movie = movies[0];
    
    if (!movie) {
      return reply.code(404).send({ error: 'Movie not found' });
    }

    // Increment views
      await query('UPDATE movies SET views = views + 1 WHERE id = ?', [id]);

    // Get tags
      const tags = await query(`
      SELECT t.* FROM tags t
      INNER JOIN movie_tag mt ON t.id = mt.tag_id
      WHERE mt.movie_id = ?
      `, [id]);

    // Get actors
      const actors = await query(`
      SELECT a.* FROM actors a
      INNER JOIN movie_actor ma ON a.id = ma.actor_id
      WHERE ma.movie_id = ?
      `, [id]);

    return { ...movie, tags, actors };
    } catch (error) {
      fastify.log.error('Error fetching movie:', error);
      return reply.code(500).send({ error: error.message || 'Internal server error' });
    }
  });

  fastify.post('/api/movies', async (request, reply) => {
    try {
      const moviesDir = path.join(__dirname, '../Movies');
      
      let name, video_path, cover_path, duration, year, screencaps_zip_path, is_360;
      const tempFiles = [];
      const uploadPromises = [];

      // First pass: collect form data and handle file streams immediately
      const parts = request.parts();
      for await (const part of parts) {
        if (part.type === 'file') {
          // Handle files immediately using streams to temp location
          // We'll move them to final location after we have the movie name
          const tempDir = path.join(moviesDir, '.temp');
          await fs.mkdir(tempDir, { recursive: true });
          const tempId = Date.now() + Math.random().toString(36).substring(7);
          
          if (part.fieldname === 'video_file') {
            const videoExt = path.extname(part.filename) || '.mp4';
            const tempPath = path.join(tempDir, `video_${tempId}${videoExt}`);
            const writeStream = fsSync.createWriteStream(tempPath);
            
            const uploadPromise = new Promise((resolve, reject) => {
              part.file.pipe(writeStream);
              writeStream.on('finish', () => {
                tempFiles.push({ type: 'video', path: tempPath, ext: videoExt });
                resolve();
              });
              writeStream.on('error', reject);
              part.file.on('error', reject);
            });
            uploadPromises.push(uploadPromise);
          } else if (part.fieldname === 'screencaps_file') {
            const tempPath = path.join(tempDir, `screencaps_${tempId}.zip`);
            const writeStream = fsSync.createWriteStream(tempPath);
            
            const uploadPromise = new Promise((resolve, reject) => {
              part.file.pipe(writeStream);
              writeStream.on('finish', () => {
                tempFiles.push({ type: 'screencaps', path: tempPath });
                resolve();
              });
              writeStream.on('error', reject);
              part.file.on('error', reject);
            });
            uploadPromises.push(uploadPromise);
          }
        } else {
          const value = part.value;
          if (part.fieldname === 'name') name = value;
          else if (part.fieldname === 'duration') duration = value ? parseInt(value) : null;
          else if (part.fieldname === 'year') year = value ? parseInt(value) : null;
          else if (part.fieldname === 'is_360') is_360 = value === '1';
          else if (part.fieldname === 'cover_path') cover_path = value;
          else if (part.fieldname === 'video_path') video_path = value;
          else if (part.fieldname === 'screencaps_zip_path') screencaps_zip_path = value;
        }
      }

      // Wait for all file uploads to complete
      await Promise.all(uploadPromises);

      if (!name) {
        // Clean up temp files
        for (const tempFile of tempFiles) {
          try {
            await fs.unlink(tempFile.path);
          } catch (e) {}
        }
        return reply.code(400).send({ error: 'Movie name is required' });
      }

      // Create movie directory
      const movieDirName = name.replace(/[^a-zA-Z0-9]/g, '_');
      const movieDir = path.join(moviesDir, movieDirName);
      await fs.mkdir(movieDir, { recursive: true });

      // Move temp files to final location
      for (const tempFile of tempFiles) {
        if (tempFile.type === 'video' && !video_path) {
          const videoFileName = `video${tempFile.ext}`;
          video_path = path.join(movieDirName, videoFileName).replace(/\\/g, '/');
          const videoDest = path.join(movieDir, videoFileName);
          await fs.rename(tempFile.path, videoDest);
        } else if (tempFile.type === 'screencaps' && !screencaps_zip_path) {
          const screencapsFileName = 'screencaps.zip';
          screencaps_zip_path = path.join(movieDirName, screencapsFileName).replace(/\\/g, '/');
          const screencapsDest = path.join(movieDir, screencapsFileName);
          await fs.rename(tempFile.path, screencapsDest);
        } else {
          // Clean up unused temp file
          try {
            await fs.unlink(tempFile.path);
          } catch (e) {}
        }
      }

      if (!video_path) {
        return reply.code(400).send({ error: 'Video file or path is required' });
      } else {
        // Remove "Movies/" prefix if present in existing path
        video_path = video_path.replace(/^Movies[\/\\]/, '').replace(/\\/g, '/');
      }

      if (screencaps_zip_path) {
        // Remove "Movies/" prefix if present in existing path
        screencaps_zip_path = screencaps_zip_path.replace(/^Movies[\/\\]/, '').replace(/\\/g, '/');
      }
      
      const result = await queryResult(`
      INSERT INTO movies (name, video_path, cover_path, duration, year, screencaps_zip_path, is_360)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [name, video_path, cover_path, duration, year, screencaps_zip_path, is_360 ? 1 : 0]);

      return { id: result.insertId, name, video_path, cover_path, duration, year, screencaps_zip_path, is_360 };
    } catch (error) {
      fastify.log.error('Error creating movie:', error);
      return reply.code(500).send({ error: error.message || 'Internal server error' });
    }
  });

  fastify.put('/api/movies/:id', async (request, reply) => {
    try {
    const { id } = request.params;
      const moviesDir = path.join(__dirname, '../Movies');
      
      // Get existing movie data
      const existingMovies = await query('SELECT * FROM movies WHERE id = ?', [id]);
      if (existingMovies.length === 0) {
        return reply.code(404).send({ error: 'Movie not found' });
      }
      const existing = existingMovies[0];
      
      let name = existing.name, video_path = existing.video_path, cover_path = existing.cover_path;
      let duration = existing.duration, year = existing.year, screencaps_zip_path = existing.screencaps_zip_path;
      let is_360 = existing.is_360;
      let video_file, screencaps_file;

      // Parse multipart data and handle file streams immediately
      const tempFiles = [];
      const uploadPromises = [];
      const parts = request.parts();
      
      for await (const part of parts) {
        if (part.type === 'file') {
          // Handle files immediately using streams
          const movieDirName = name.replace(/[^a-zA-Z0-9]/g, '_');
          const movieDir = path.join(moviesDir, movieDirName);
          await fs.mkdir(movieDir, { recursive: true });
          
          if (part.fieldname === 'video_file') {
            const videoExt = path.extname(part.filename) || '.mp4';
            const videoFileName = `video${videoExt}`;
            video_path = path.join(movieDirName, videoFileName).replace(/\\/g, '/');
            const videoDest = path.join(movieDir, videoFileName);
            
            const writeStream = fsSync.createWriteStream(videoDest);
            const uploadPromise = new Promise((resolve, reject) => {
              part.file.pipe(writeStream);
              writeStream.on('finish', resolve);
              writeStream.on('error', reject);
              part.file.on('error', reject);
            });
            uploadPromises.push(uploadPromise);
          } else if (part.fieldname === 'screencaps_file') {
            const screencapsFileName = 'screencaps.zip';
            screencaps_zip_path = path.join(movieDirName, screencapsFileName).replace(/\\/g, '/');
            const screencapsDest = path.join(movieDir, screencapsFileName);
            
            const writeStream = fsSync.createWriteStream(screencapsDest);
            const uploadPromise = new Promise((resolve, reject) => {
              part.file.pipe(writeStream);
              writeStream.on('finish', resolve);
              writeStream.on('error', reject);
              part.file.on('error', reject);
            });
            uploadPromises.push(uploadPromise);
          }
        } else {
          const value = part.value;
          if (part.fieldname === 'name') name = value || existing.name;
          else if (part.fieldname === 'duration') duration = value ? parseInt(value) : existing.duration;
          else if (part.fieldname === 'year') year = value ? parseInt(value) : existing.year;
          else if (part.fieldname === 'is_360') is_360 = value === '1';
          else if (part.fieldname === 'cover_path') cover_path = value || existing.cover_path;
          else if (part.fieldname === 'video_path') video_path = value || existing.video_path;
          else if (part.fieldname === 'screencaps_zip_path') screencaps_zip_path = value || existing.screencaps_zip_path;
        }
      }

      // Wait for all file uploads to complete
      await Promise.all(uploadPromises);

      // Ensure movie directory exists
      const movieDirName = name.replace(/[^a-zA-Z0-9]/g, '_');
      const movieDir = path.join(moviesDir, movieDirName);
      await fs.mkdir(movieDir, { recursive: true });

      if (video_path) {
        // Remove "Movies/" prefix if present in existing path
        video_path = video_path.replace(/^Movies[\/\\]/, '').replace(/\\/g, '/');
      }

      if (screencaps_zip_path) {
        // Remove "Movies/" prefix if present in existing path
        screencaps_zip_path = screencaps_zip_path.replace(/^Movies[\/\\]/, '').replace(/\\/g, '/');
      }
      
      await query(`
      UPDATE movies 
      SET name = ?, video_path = ?, cover_path = ?, duration = ?, year = ?, screencaps_zip_path = ?, is_360 = ?
      WHERE id = ?
      `, [name, video_path, cover_path, duration, year, screencaps_zip_path, is_360 ? 1 : 0, id]);

      return { id, name, video_path, cover_path, duration, year, screencaps_zip_path, is_360 };
    } catch (error) {
      fastify.log.error('Error updating movie:', error);
      return reply.code(500).send({ error: error.message || 'Internal server error' });
    }
  });

  fastify.delete('/api/movies/:id', async (request, reply) => {
    try {
      const { id } = request.params;
      await query('DELETE FROM movies WHERE id = ?', [id]);
      return { success: true };
    } catch (error) {
      fastify.log.error('Error deleting movie:', error);
      return reply.code(500).send({ error: error.message || 'Internal server error' });
    }
  });

  // Actors routes
  fastify.get('/api/actors', async (request, reply) => {
    try {
      const actors = await query('SELECT * FROM actors ORDER BY name ASC');
    return actors;
    } catch (error) {
      fastify.log.error('Error fetching actors:', error);
      return reply.code(500).send({ error: error.message || 'Internal server error' });
    }
  });

  fastify.get('/api/actors/:id', async (request, reply) => {
    try {
    const { id } = request.params;
      const actors = await query('SELECT * FROM actors WHERE id = ?', [id]);
      const actor = actors[0];
    
    if (!actor) {
      return reply.code(404).send({ error: 'Actor not found' });
    }

    // Get movies
      const movies = await query(`
      SELECT m.* FROM movies m
      INNER JOIN movie_actor ma ON m.id = ma.movie_id
      WHERE ma.actor_id = ?
      ORDER BY m.year DESC
      `, [id]);

    // Get tags
      const tags = await query(`
      SELECT t.* FROM tags t
      INNER JOIN actor_tag at ON t.id = at.tag_id
      WHERE at.actor_id = ?
      `, [id]);

      // Get screencaps from all movies with movie IDs
      const screencaps = await query(`
        SELECT DISTINCT m.id as movie_id, m.screencaps_zip_path 
      FROM movies m
      INNER JOIN movie_actor ma ON m.id = ma.movie_id
      WHERE ma.actor_id = ? AND m.screencaps_zip_path IS NOT NULL
      `, [id]);

    return { ...actor, movies, tags, screencaps };
    } catch (error) {
      fastify.log.error('Error fetching actor:', error);
      return reply.code(500).send({ error: error.message || 'Internal server error' });
    }
  });

  fastify.post('/api/actors', async (request, reply) => {
    try {
    const data = await request.json();
    const { name, profile_pic, cover_pic } = data;
    
      const result = await queryResult(`
      INSERT INTO actors (name, profile_pic, cover_pic)
      VALUES (?, ?, ?)
      `, [name, profile_pic, cover_pic]);

      return { id: result.insertId, ...data };
    } catch (error) {
      fastify.log.error('Error creating actor:', error);
      return reply.code(500).send({ error: error.message || 'Internal server error' });
    }
  });

  fastify.put('/api/actors/:id', async (request, reply) => {
    try {
    const { id } = request.params;
    const data = await request.json();
    const { name, profile_pic, cover_pic } = data;
    
      await query(`
      UPDATE actors 
      SET name = ?, profile_pic = ?, cover_pic = ?
      WHERE id = ?
      `, [name, profile_pic, cover_pic, id]);

    return { id, ...data };
    } catch (error) {
      fastify.log.error('Error updating actor:', error);
      return reply.code(500).send({ error: error.message || 'Internal server error' });
    }
  });

  fastify.delete('/api/actors/:id', async (request, reply) => {
    try {
      const { id } = request.params;
      await query('DELETE FROM actors WHERE id = ?', [id]);
      return { success: true };
    } catch (error) {
      fastify.log.error('Error deleting actor:', error);
      return reply.code(500).send({ error: error.message || 'Internal server error' });
    }
  });

  // Tags routes
  fastify.get('/api/tags', async (request, reply) => {
    try {
      const tags = await query('SELECT * FROM tags ORDER BY name ASC');
      return tags;
    } catch (error) {
      fastify.log.error('Error fetching tags:', error);
      return reply.code(500).send({ error: error.message || 'Internal server error' });
    }
  });

  fastify.post('/api/tags', async (request, reply) => {
    try {
    const data = await request.json();
    const { name } = data;
    
      const result = await queryResult('INSERT INTO tags (name) VALUES (?)', [name]);
      return { id: result.insertId, name };
    } catch (error) {
      fastify.log.error('Error creating tag:', error);
      if (error.code === 'ER_DUP_ENTRY') {
        return reply.code(400).send({ error: 'Tag already exists' });
      }
      return reply.code(500).send({ error: error.message || 'Internal server error' });
    }
  });

  fastify.delete('/api/tags/:id', async (request, reply) => {
    try {
      const { id } = request.params;
      await query('DELETE FROM tags WHERE id = ?', [id]);
      return { success: true };
    } catch (error) {
      fastify.log.error('Error deleting tag:', error);
      return reply.code(500).send({ error: error.message || 'Internal server error' });
    }
  });

  // Join table routes
  fastify.post('/api/movies/:movieId/actors/:actorId', async (request, reply) => {
    try {
      const { movieId, actorId } = request.params;
      await query('INSERT INTO movie_actor (movie_id, actor_id) VALUES (?, ?)', [movieId, actorId]);
      return { success: true };
    } catch (error) {
      fastify.log.error('Error adding actor to movie:', error);
      if (error.code === 'ER_DUP_ENTRY') {
        return reply.code(400).send({ error: 'Relationship already exists' });
      }
      return reply.code(500).send({ error: error.message || 'Internal server error' });
    }
  });

  fastify.delete('/api/movies/:movieId/actors/:actorId', async (request, reply) => {
    try {
      const { movieId, actorId } = request.params;
      await query('DELETE FROM movie_actor WHERE movie_id = ? AND actor_id = ?', [movieId, actorId]);
      return { success: true };
    } catch (error) {
      fastify.log.error('Error removing actor from movie:', error);
      return reply.code(500).send({ error: error.message || 'Internal server error' });
    }
  });

  fastify.post('/api/movies/:movieId/tags/:tagId', async (request, reply) => {
    try {
      const { movieId, tagId } = request.params;
      await query('INSERT INTO movie_tag (movie_id, tag_id) VALUES (?, ?)', [movieId, tagId]);
      return { success: true };
    } catch (error) {
      fastify.log.error('Error adding tag to movie:', error);
      if (error.code === 'ER_DUP_ENTRY') {
        return reply.code(400).send({ error: 'Relationship already exists' });
      }
      return reply.code(500).send({ error: error.message || 'Internal server error' });
    }
  });

  fastify.delete('/api/movies/:movieId/tags/:tagId', async (request, reply) => {
    try {
      const { movieId, tagId } = request.params;
      await query('DELETE FROM movie_tag WHERE movie_id = ? AND tag_id = ?', [movieId, tagId]);
      return { success: true };
    } catch (error) {
      fastify.log.error('Error removing tag from movie:', error);
      return reply.code(500).send({ error: error.message || 'Internal server error' });
    }
  });

  // Gallery route - get all screencaps
  fastify.get('/api/gallery', async (request, reply) => {
    try {
    const { sort = 'newest' } = request.query;
    
      let querySql = `
      SELECT m.id as movie_id, m.name as movie_name, m.screencaps_zip_path
      FROM movies m
      WHERE m.screencaps_zip_path IS NOT NULL
    `;

    switch (sort) {
      case 'newest':
          querySql += ' ORDER BY m.id DESC';
        break;
      case 'most_viewed':
          querySql += ' ORDER BY m.views DESC';
        break;
      case 'a-z':
          querySql += ' ORDER BY m.name ASC';
        break;
    }

      const screencaps = await query(querySql);
    return screencaps;
    } catch (error) {
      fastify.log.error('Error fetching gallery:', error);
      return reply.code(500).send({ error: error.message || 'Internal server error' });
    }
  });

  // Get list of images from a ZIP file
  fastify.get('/api/screencaps/:movieId/list', async (request, reply) => {
    try {
      const { movieId } = request.params;
      const movies = await query('SELECT screencaps_zip_path FROM movies WHERE id = ?', [movieId]);
      
      if (movies.length === 0 || !movies[0].screencaps_zip_path) {
        return reply.code(404).send({ error: 'Screencaps not found' });
      }

      const zipPath = path.join(__dirname, '../Movies', movies[0].screencaps_zip_path);
      
      // Check if file exists
      try {
        await fs.access(zipPath);
      } catch {
        return reply.code(404).send({ error: 'ZIP file not found' });
      }

      // Extract ZIP and get image list
      const zip = new AdmZip(zipPath);
      const zipEntries = zip.getEntries();
      
      // Filter for image files only
      const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
      const images = zipEntries
        .filter(entry => {
          const ext = path.extname(entry.entryName).toLowerCase();
          return !entry.isDirectory && imageExtensions.includes(ext);
        })
        .map(entry => ({
          name: entry.entryName,
          size: entry.header.size
        }))
        .sort((a, b) => a.name.localeCompare(b.name));

      return { images, movieId };
    } catch (error) {
      fastify.log.error('Error listing screencaps:', error);
      return reply.code(500).send({ error: error.message || 'Internal server error' });
    }
  });

  // Serve individual image from ZIP file
  fastify.get('/api/screencaps/:movieId/image/:imageName', async (request, reply) => {
    try {
      const { movieId, imageName } = request.params;
      const movies = await query('SELECT screencaps_zip_path FROM movies WHERE id = ?', [movieId]);
      
      if (movies.length === 0 || !movies[0].screencaps_zip_path) {
        return reply.code(404).send({ error: 'Screencaps not found' });
      }

      const zipPath = path.join(__dirname, '../Movies', movies[0].screencaps_zip_path);
      
      // Check if file exists
      try {
        await fs.access(zipPath);
      } catch {
        return reply.code(404).send({ error: 'ZIP file not found' });
      }

      // Extract and serve the image
      const zip = new AdmZip(zipPath);
      const entry = zip.getEntry(decodeURIComponent(imageName));
      
      if (!entry || entry.isDirectory) {
        return reply.code(404).send({ error: 'Image not found in ZIP' });
      }

      const imageBuffer = entry.getData();
      const ext = path.extname(entry.entryName).toLowerCase();
      const contentType = ext === '.png' ? 'image/png' : 
                          ext === '.gif' ? 'image/gif' : 
                          ext === '.webp' ? 'image/webp' : 'image/jpeg';

      reply.type(contentType);
      return imageBuffer;
    } catch (error) {
      fastify.log.error('Error serving screencap image:', error);
      return reply.code(500).send({ error: error.message || 'Internal server error' });
    }
  });
});

// Start server
const start = async () => {
  try {
    // Initialize database
    await initDatabase();

    // Ensure Movies directory exists
    const moviesDir = path.join(__dirname, '../Movies');
    await fs.mkdir(moviesDir, { recursive: true });

    await fastify.listen({ port: 3001, host: '0.0.0.0' });
    console.log('Server running on http://localhost:3001');
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  await pool.end();
  process.exit(0);
});

start();
