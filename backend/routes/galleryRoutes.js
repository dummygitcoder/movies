const galleryController = require('../controllers/galleryController');

async function galleryRoutes(fastify, options) {
  // Get all screencaps
  fastify.get('/gallery', galleryController.getAllScreencaps.bind(galleryController));
}

module.exports = galleryRoutes;

