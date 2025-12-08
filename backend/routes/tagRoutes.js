const tagController = require('../controllers/tagController');

async function tagRoutes(fastify, options) {
  // Get all tags
  fastify.get('/tags', tagController.getAllTags.bind(tagController));

  // Create tag
  fastify.post('/tags', tagController.createTag.bind(tagController));

  // Delete tag
  fastify.delete('/tags/:id', tagController.deleteTag.bind(tagController));
}

module.exports = tagRoutes;

