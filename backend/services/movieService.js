const { query, queryResult } = require('../db/connection');
const { getMoviePath, MOVIE_ROOT } = require('../config/storage');
const fs = require('fs').promises;
const path = require('path');
const { listZipEntries } = require('../utils/zipStreamer');

class MovieService {
  // Get all movies with optional filtering and sorting
  async getAllMovies(options = {}) {
    const { sort = 'newest', tag, actor } = options;
    
    let sql = 'SELECT * FROM movies';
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
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    switch (sort) {
      case 'newest':
        sql += ' ORDER BY id DESC';
        break;
      case 'most_viewed':
        sql += ' ORDER BY views DESC';
        break;
      case 'a-z':
        sql += ' ORDER BY name ASC';
        break;
      case 'year':
        sql += ' ORDER BY year DESC';
        break;
    }

    return await query(sql, params);
  }

  // Get single movie with related data
  async getMovieById(id) {
    const movies = await query('SELECT * FROM movies WHERE id = ?', [id]);
    if (movies.length === 0) {
      return null;
    }

    const movie = movies[0];

    // Get actors
    const actors = await query(`
      SELECT a.* FROM actors a
      INNER JOIN movie_actor ma ON a.id = ma.actor_id
      WHERE ma.movie_id = ?
    `, [id]);

    // Get tags
    const tags = await query(`
      SELECT t.* FROM tags t
      INNER JOIN movie_tag mt ON t.id = mt.tag_id
      WHERE mt.movie_id = ?
    `, [id]);

    // Get screencaps list
    const screencaps = await this.getScreencapsList(movie);

    return {
      ...movie,
      actors,
      tags,
      screencaps
    };
  }

  // Get screencaps list (from folder or ZIP)
  async getScreencapsList(movie) {
    if (!movie.screencaps_zip_path) {
      return [];
    }

    const zipPath = getMoviePath(movie.screencaps_zip_path);
    
    // Check if extracted screencaps folder exists
    const movieDir = path.dirname(zipPath);
    const screencapsDir = path.join(movieDir, 'screencaps');
    
    try {
      const stats = await fs.stat(screencapsDir);
      if (stats.isDirectory()) {
        // Mode 1: Serve from extracted folder
        const files = await fs.readdir(screencapsDir);
        const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
        const { MOVIE_ROOT } = require('../config/storage');
        const relativePath = path.relative(MOVIE_ROOT.replace(/\//g, path.sep), screencapsDir).replace(/\\/g, '/');
        return files
          .filter(file => {
            const ext = path.extname(file).toLowerCase();
            return imageExtensions.includes(ext);
          })
          .sort()
          .map(file => ({
            name: file,
            source: 'folder',
            url: `http://localhost:3001/movies/${relativePath}/${file}`
          }));
      }
    } catch (error) {
      // Folder doesn't exist, continue to ZIP mode
    }

    // Mode 2: List entries from ZIP
    try {
      const entries = await listZipEntries(movie.screencaps_zip_path);
      console.log(`Found ${entries.length} entries in ZIP: ${zipPath}`);
      return entries.map(entry => ({
        name: entry.name,
        source: 'zip',
        url: `http://localhost:3001/api/movies/${movie.id}/screencap/${encodeURIComponent(entry.name)}`
      }));
    } catch (error) {
      console.error('Error listing ZIP entries:', error);
      console.error('ZIP path:', zipPath);
      console.error('Original screencaps_zip_path:', movie.screencaps_zip_path);
      return [];
    }
  }

  // Create movie
  async createMovie(data) {
    const { name, video_path, cover_path, duration, year, screencaps_zip_path, is_360 } = data;
    
    const result = await queryResult(`
      INSERT INTO movies (name, video_path, cover_path, duration, year, screencaps_zip_path, is_360)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [name, video_path, cover_path, duration, year, screencaps_zip_path, is_360 ? 1 : 0]);

    return { id: result.insertId, ...data };
  }

  // Update movie
  async updateMovie(id, data) {
    const { name, video_path, cover_path, duration, year, screencaps_zip_path, is_360 } = data;
    
    await query(`
      UPDATE movies 
      SET name = ?, video_path = ?, cover_path = ?, duration = ?, year = ?, screencaps_zip_path = ?, is_360 = ?
      WHERE id = ?
    `, [name, video_path, cover_path, duration, year, screencaps_zip_path, is_360 ? 1 : 0, id]);

    return { id, ...data };
  }

  // Delete movie
  async deleteMovie(id) {
    await query('DELETE FROM movies WHERE id = ?', [id]);
    return { success: true };
  }

  // Increment views
  async incrementViews(id) {
    await query('UPDATE movies SET views = views + 1 WHERE id = ?', [id]);
  }

  // Add actor to movie
  async addActor(movieId, actorId) {
    try {
      await query('INSERT INTO movie_actor (movie_id, actor_id) VALUES (?, ?)', [movieId, actorId]);
      return { success: true };
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new Error('Actor already associated with this movie');
      }
      throw error;
    }
  }

  // Remove actor from movie
  async removeActor(movieId, actorId) {
    await query('DELETE FROM movie_actor WHERE movie_id = ? AND actor_id = ?', [movieId, actorId]);
    return { success: true };
  }

  // Add tag to movie
  async addTag(movieId, tagId) {
    try {
      await query('INSERT INTO movie_tag (movie_id, tag_id) VALUES (?, ?)', [movieId, tagId]);
      return { success: true };
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new Error('Tag already associated with this movie');
      }
      throw error;
    }
  }

  // Remove tag from movie
  async removeTag(movieId, tagId) {
    await query('DELETE FROM movie_tag WHERE movie_id = ? AND tag_id = ?', [movieId, tagId]);
    return { success: true };
  }
}

module.exports = new MovieService();

