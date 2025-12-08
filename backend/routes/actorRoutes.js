const actorController = require('../controllers/actorController');

async function actorRoutes(fastify, options) {
  // Get all actors
  fastify.get('/actors', actorController.getAllActors.bind(actorController));

  // Get actor by ID
  fastify.get('/actors/:id', actorController.getActorById.bind(actorController));

  // Create actor
  fastify.post('/actors', actorController.createActor.bind(actorController));

  // Update actor
  fastify.put('/actors/:id', actorController.updateActor.bind(actorController));

  // Delete actor
  fastify.delete('/actors/:id', actorController.deleteActor.bind(actorController));
}

module.exports = actorRoutes;

