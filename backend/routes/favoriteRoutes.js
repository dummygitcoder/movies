const favoriteController = require('../controllers/favoriteController');

async function favoriteRoutes(fastify, options) {
  // Movies
  fastify.get('/favorites/movies', favoriteController.getFavoriteMovies.bind(favoriteController));
  fastify.post('/favorites/movies/:id', favoriteController.addFavoriteMovie.bind(favoriteController));
  fastify.delete('/favorites/movies/:id', favoriteController.removeFavoriteMovie.bind(favoriteController));
  fastify.get('/favorites/movies/:id', favoriteController.isFavoriteMovie.bind(favoriteController));

  // Actors
  fastify.get('/favorites/actors', favoriteController.getFavoriteActors.bind(favoriteController));
  fastify.post('/favorites/actors/:id', favoriteController.addFavoriteActor.bind(favoriteController));
  fastify.delete('/favorites/actors/:id', favoriteController.removeFavoriteActor.bind(favoriteController));
  fastify.get('/favorites/actors/:id', favoriteController.isFavoriteActor.bind(favoriteController));
}

module.exports = favoriteRoutes;

