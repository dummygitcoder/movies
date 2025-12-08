const movieService = require('../services/movieService');
const { getMoviePath } = require('../config/storage');
const { streamZipEntry } = require('../utils/zipStreamer');
const fs = require('fs');
const path = require('path');

class MovieController {
  async getAllMovies(request, reply) {
    try {
      const { sort, tag, actor } = request.query;
      const movies = await movieService.getAllMovies({ sort, tag, actor });
      return movies;
    } catch (error) {
      reply.code(500).send({ error: error.message });
    }
  }

  async getMovieById(request, reply) {
    try {
      const { id } = request.params;
      const movie = await movieService.getMovieById(id);
      
      if (!movie) {
        return reply.code(404).send({ error: 'Movie not found' });
      }

      // Increment views
      await movieService.incrementViews(id);

      return movie;
    } catch (error) {
      reply.code(500).send({ error: error.message });
    }
  }

  async createMovie(request, reply) {
    try {
      let data = {};
      
      // Check if request is multipart/form-data
      const contentType = request.headers['content-type'] || '';
      if (contentType.includes('multipart/form-data')) {
        const parts = request.parts();
        for await (const part of parts) {
          if (part.type === 'file') {
            // For file uploads, we'll use the filename or existing path
            // Since we're using file paths (not uploads), we'll ignore the file
            // and use the path field if provided
            if (part.fieldname === 'video_file' && !data.video_path) {
              data.video_path = part.filename || '';
            } else if (part.fieldname === 'screencaps_file' && !data.screencaps_zip_path) {
              data.screencaps_zip_path = part.filename || '';
            }
          } else {
            // Text fields - prioritize path fields over file uploads
            if (part.fieldname === 'video_path') {
              data.video_path = part.value || '';
            } else if (part.fieldname === 'screencaps_zip_path') {
              data.screencaps_zip_path = part.value || '';
            } else {
              data[part.fieldname] = part.value;
            }
          }
        }
        
        // Convert string values to proper types
        if (data.duration) data.duration = parseInt(data.duration) || null;
        if (data.year) data.year = parseInt(data.year) || null;
        if (data.is_360) data.is_360 = data.is_360 === '1' || data.is_360 === true;
      } else {
        // JSON request
        data = await request.json();
      }
      
      const movie = await movieService.createMovie(data);
      reply.code(201).send(movie);
    } catch (error) {
      console.error('Error creating movie:', error);
      reply.code(500).send({ error: error.message || 'Internal server error' });
    }
  }

  async updateMovie(request, reply) {
    try {
      const { id } = request.params;
      let data = {};
      
      // Check if request is multipart/form-data
      const contentType = request.headers['content-type'] || '';
      if (contentType.includes('multipart/form-data')) {
        const parts = request.parts();
        for await (const part of parts) {
          if (part.type === 'file') {
            // For file uploads, we'll use the filename or existing path
            if (part.fieldname === 'video_file' && !data.video_path) {
              data.video_path = part.filename || '';
            } else if (part.fieldname === 'screencaps_file' && !data.screencaps_zip_path) {
              data.screencaps_zip_path = part.filename || '';
            }
          } else {
            // Text fields - prioritize path fields over file uploads
            if (part.fieldname === 'video_path') {
              data.video_path = part.value || '';
            } else if (part.fieldname === 'screencaps_zip_path') {
              data.screencaps_zip_path = part.value || '';
            } else {
              data[part.fieldname] = part.value;
            }
          }
        }
        
        // Convert string values to proper types
        if (data.duration) data.duration = parseInt(data.duration) || null;
        if (data.year) data.year = parseInt(data.year) || null;
        if (data.is_360) data.is_360 = data.is_360 === '1' || data.is_360 === true;
      } else {
        // JSON request
        data = await request.json();
      }
      
      const movie = await movieService.updateMovie(id, data);
      return movie;
    } catch (error) {
      console.error('Error updating movie:', error);
      reply.code(500).send({ error: error.message || 'Internal server error' });
    }
  }

  async deleteMovie(request, reply) {
    try {
      const { id } = request.params;
      await movieService.deleteMovie(id);
      return { success: true };
    } catch (error) {
      reply.code(500).send({ error: error.message });
    }
  }

  async getScreencap(request, reply) {
    try {
      const { id, name } = request.params;
      
      // Get movie to find screencaps path
      const movie = await movieService.getMovieById(id);
      if (!movie || !movie.screencaps_zip_path) {
        return reply.code(404).send({ error: 'Screencaps not found' });
      }

      const zipPath = getMoviePath(movie.screencaps_zip_path);
      
      // Check if extracted screencaps folder exists
      const movieDir = path.dirname(zipPath);
      const screencapsDir = path.join(movieDir, 'screencaps');
      const imagePath = path.join(screencapsDir, decodeURIComponent(name));
      
      try {
        // Mode 1: Try to serve from extracted folder
        if (fs.existsSync(imagePath)) {
          const ext = path.extname(name).toLowerCase();
          const contentType = 
            ext === '.png' ? 'image/png' :
            ext === '.gif' ? 'image/gif' :
            ext === '.webp' ? 'image/webp' :
            'image/jpeg';
          
          reply.type(contentType);
          return fs.createReadStream(imagePath);
        }
      } catch (error) {
        // Folder doesn't exist, continue to ZIP mode
      }

      // Mode 2: Stream from ZIP
      try {
        await streamZipEntry(movie.screencaps_zip_path, decodeURIComponent(name), reply);
      } catch (error) {
        return reply.code(404).send({ error: 'Screencap not found' });
      }
    } catch (error) {
      reply.code(500).send({ error: error.message });
    }
  }

  async addActor(request, reply) {
    try {
      const { id, actorId } = request.params;
      await movieService.addActor(id, actorId);
      return { success: true };
    } catch (error) {
      reply.code(400).send({ error: error.message });
    }
  }

  async removeActor(request, reply) {
    try {
      const { id, actorId } = request.params;
      await movieService.removeActor(id, actorId);
      return { success: true };
    } catch (error) {
      reply.code(500).send({ error: error.message });
    }
  }

  async addTag(request, reply) {
    try {
      const { id, tagId } = request.params;
      await movieService.addTag(id, tagId);
      return { success: true };
    } catch (error) {
      reply.code(400).send({ error: error.message });
    }
  }

  async removeTag(request, reply) {
    try {
      const { id, tagId } = request.params;
      await movieService.removeTag(id, tagId);
      return { success: true };
    } catch (error) {
      reply.code(500).send({ error: error.message });
    }
  }
}

module.exports = new MovieController();

