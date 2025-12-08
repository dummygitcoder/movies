const { query, queryResult } = require('../db/connection');

class ActorService {
  // Get all actors
  async getAllActors() {
    return await query('SELECT * FROM actors ORDER BY name ASC');
  }

  // Get actor by ID with related data
  async getActorById(id) {
    const actors = await query('SELECT * FROM actors WHERE id = ?', [id]);
    if (actors.length === 0) {
      return null;
    }

    const actor = actors[0];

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

    // Get screencaps from all movies
    const screencaps = await query(`
      SELECT DISTINCT m.id as movie_id, m.screencaps_zip_path 
      FROM movies m
      INNER JOIN movie_actor ma ON m.id = ma.movie_id
      WHERE ma.actor_id = ? AND m.screencaps_zip_path IS NOT NULL
    `, [id]);

    return { ...actor, movies, tags, screencaps };
  }

  // Create actor
  async createActor(data) {
    const { name, profile_pic, cover_pic } = data;
    
    const result = await queryResult(`
      INSERT INTO actors (name, profile_pic, cover_pic)
      VALUES (?, ?, ?)
    `, [name, profile_pic, cover_pic]);

    return { id: result.insertId, ...data };
  }

  // Update actor
  async updateActor(id, data) {
    const { name, profile_pic, cover_pic } = data;
    
    await query(`
      UPDATE actors 
      SET name = ?, profile_pic = ?, cover_pic = ?
      WHERE id = ?
    `, [name, profile_pic, cover_pic, id]);

    return { id, ...data };
  }

  // Delete actor
  async deleteActor(id) {
    await query('DELETE FROM actors WHERE id = ?', [id]);
    return { success: true };
  }

  // Increment views
  async incrementViews(id) {
    await query('UPDATE actors SET views = views + 1 WHERE id = ?', [id]);
  }
}

module.exports = new ActorService();

