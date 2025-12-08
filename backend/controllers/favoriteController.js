const favoriteService = require('../services/favoriteService');

class FavoriteController {
  async getFavoriteMovies(request, reply) {
    try {
      const movies = await favoriteService.getFavoriteMovies();
      return movies;
    } catch (error) {
      reply.code(500).send({ error: error.message });
    }
  }

  async addFavoriteMovie(request, reply) {
    try {
      const { id } = request.params;
      await favoriteService.addFavoriteMovie(id);
      return { success: true };
    } catch (error) {
      reply.code(400).send({ error: error.message });
    }
  }

  async removeFavoriteMovie(request, reply) {
    try {
      const { id } = request.params;
      await favoriteService.removeFavoriteMovie(id);
      return { success: true };
    } catch (error) {
      reply.code(500).send({ error: error.message });
    }
  }

  async isFavoriteMovie(request, reply) {
    try {
      const { id } = request.params;
      const isFavorite = await favoriteService.isFavoriteMovie(id);
      return { isFavorite };
    } catch (error) {
      reply.code(500).send({ error: error.message });
    }
  }

  async getFavoriteActors(request, reply) {
    try {
      const actors = await favoriteService.getFavoriteActors();
      return actors;
    } catch (error) {
      reply.code(500).send({ error: error.message });
    }
  }

  async addFavoriteActor(request, reply) {
    try {
      const { id } = request.params;
      await favoriteService.addFavoriteActor(id);
      return { success: true };
    } catch (error) {
      reply.code(400).send({ error: error.message });
    }
  }

  async removeFavoriteActor(request, reply) {
    try {
      const { id } = request.params;
      await favoriteService.removeFavoriteActor(id);
      return { success: true };
    } catch (error) {
      reply.code(500).send({ error: error.message });
    }
  }

  async isFavoriteActor(request, reply) {
    try {
      const { id } = request.params;
      const isFavorite = await favoriteService.isFavoriteActor(id);
      return { isFavorite };
    } catch (error) {
      reply.code(500).send({ error: error.message });
    }
  }
}

module.exports = new FavoriteController();

