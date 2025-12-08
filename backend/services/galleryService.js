const { query } = require('../db/connection');

class GalleryService {
  // Get all screencaps from all movies
  async getAllScreencaps(options = {}) {
    const { sort = 'newest' } = options;
    
    let sql = `
      SELECT m.id as movie_id, m.name as movie_name, m.screencaps_zip_path
      FROM movies m
      WHERE m.screencaps_zip_path IS NOT NULL
    `;

    switch (sort) {
      case 'newest':
        sql += ' ORDER BY m.id DESC';
        break;
      case 'most_viewed':
        sql += ' ORDER BY m.views DESC';
        break;
      case 'a-z':
        sql += ' ORDER BY m.name ASC';
        break;
    }

    return await query(sql);
  }
}

module.exports = new GalleryService();

