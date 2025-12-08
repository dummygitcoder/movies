const { query, queryResult } = require('../db/connection');

class FavoriteService {
  // Get favorite movies
  async getFavoriteMovies() {
    return await query(`
      SELECT m.* FROM movies m
      INNER JOIN favorite_movies fm ON m.id = fm.movie_id
      ORDER BY fm.created_at DESC
    `);
  }

  // Add favorite movie
  async addFavoriteMovie(movieId) {
    try {
      await queryResult('INSERT INTO favorite_movies (movie_id) VALUES (?)', [movieId]);
      return { success: true };
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new Error('Movie already in favorites');
      }
      throw error;
    }
  }

  // Remove favorite movie
  async removeFavoriteMovie(movieId) {
    await query('DELETE FROM favorite_movies WHERE movie_id = ?', [movieId]);
    return { success: true };
  }

  // Check if movie is favorite
  async isFavoriteMovie(movieId) {
    const result = await query('SELECT 1 FROM favorite_movies WHERE movie_id = ?', [movieId]);
    return result.length > 0;
  }

  // Get favorite actors
  async getFavoriteActors() {
    return await query(`
      SELECT a.* FROM actors a
      INNER JOIN favorite_actors fa ON a.id = fa.actor_id
      ORDER BY fa.created_at DESC
    `);
  }

  // Add favorite actor
  async addFavoriteActor(actorId) {
    try {
      await queryResult('INSERT INTO favorite_actors (actor_id) VALUES (?)', [actorId]);
      return { success: true };
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new Error('Actor already in favorites');
      }
      throw error;
    }
  }

  // Remove favorite actor
  async removeFavoriteActor(actorId) {
    await query('DELETE FROM favorite_actors WHERE actor_id = ?', [actorId]);
    return { success: true };
  }

  // Check if actor is favorite
  async isFavoriteActor(actorId) {
    const result = await query('SELECT 1 FROM favorite_actors WHERE actor_id = ?', [actorId]);
    return result.length > 0;
  }
}

module.exports = new FavoriteService();

