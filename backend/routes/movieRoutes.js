const movieController = require('../controllers/movieController');

async function movieRoutes(fastify, options) {
  // Get all movies
  fastify.get('/movies', movieController.getAllMovies.bind(movieController));

  // Get movie by ID
  fastify.get('/movies/:id', movieController.getMovieById.bind(movieController));

  // Create movie
  fastify.post('/movies', movieController.createMovie.bind(movieController));

  // Update movie
  fastify.put('/movies/:id', movieController.updateMovie.bind(movieController));

  // Delete movie
  fastify.delete('/movies/:id', movieController.deleteMovie.bind(movieController));

  // Get screencap image
  fastify.get('/movies/:id/screencap/:name', movieController.getScreencap.bind(movieController));

  // Add actor to movie
  fastify.post('/movies/:id/actors/:actorId', movieController.addActor.bind(movieController));

  // Remove actor from movie
  fastify.delete('/movies/:id/actors/:actorId', movieController.removeActor.bind(movieController));

  // Add tag to movie
  fastify.post('/movies/:id/tags/:tagId', movieController.addTag.bind(movieController));

  // Remove tag from movie
  fastify.delete('/movies/:id/tags/:tagId', movieController.removeTag.bind(movieController));
}

module.exports = movieRoutes;

