const tagService = require('../services/tagService');

class TagController {
  async getAllTags(request, reply) {
    try {
      const tags = await tagService.getAllTags();
      return tags;
    } catch (error) {
      reply.code(500).send({ error: error.message });
    }
  }

  async createTag(request, reply) {
    try {
      const data = await request.json();
      const tag = await tagService.createTag(data);
      reply.code(201).send(tag);
    } catch (error) {
      if (error.message === 'Tag already exists') {
        reply.code(400).send({ error: error.message });
      } else {
        reply.code(500).send({ error: error.message });
      }
    }
  }

  async deleteTag(request, reply) {
    try {
      const { id } = request.params;
      await tagService.deleteTag(id);
      return { success: true };
    } catch (error) {
      reply.code(500).send({ error: error.message });
    }
  }
}

module.exports = new TagController();

