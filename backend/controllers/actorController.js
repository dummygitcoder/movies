const actorService = require('../services/actorService');

class ActorController {
  async getAllActors(request, reply) {
    try {
      const actors = await actorService.getAllActors();
      return actors;
    } catch (error) {
      reply.code(500).send({ error: error.message });
    }
  }

  async getActorById(request, reply) {
    try {
      const { id } = request.params;
      const actor = await actorService.getActorById(id);
      
      if (!actor) {
        return reply.code(404).send({ error: 'Actor not found' });
      }

      // Increment views
      await actorService.incrementViews(id);

      return actor;
    } catch (error) {
      reply.code(500).send({ error: error.message });
    }
  }

  async createActor(request, reply) {
    try {
      const data = await request.json();
      const actor = await actorService.createActor(data);
      reply.code(201).send(actor);
    } catch (error) {
      reply.code(500).send({ error: error.message });
    }
  }

  async updateActor(request, reply) {
    try {
      const { id } = request.params;
      const data = await request.json();
      const actor = await actorService.updateActor(id, data);
      return actor;
    } catch (error) {
      reply.code(500).send({ error: error.message });
    }
  }

  async deleteActor(request, reply) {
    try {
      const { id } = request.params;
      await actorService.deleteActor(id);
      return { success: true };
    } catch (error) {
      reply.code(500).send({ error: error.message });
    }
  }
}

module.exports = new ActorController();

