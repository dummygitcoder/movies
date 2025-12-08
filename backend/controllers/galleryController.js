const galleryService = require('../services/galleryService');

class GalleryController {
  async getAllScreencaps(request, reply) {
    try {
      const { sort } = request.query;
      const screencaps = await galleryService.getAllScreencaps({ sort });
      return screencaps;
    } catch (error) {
      reply.code(500).send({ error: error.message });
    }
  }
}

module.exports = new GalleryController();

