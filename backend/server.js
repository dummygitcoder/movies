require('dotenv').config();
const fastify = require('fastify')({ logger: true });
const path = require('path');
const fsSync = require('fs');
const fs = require('fs').promises;
const mime = require('mime-types');
const { testConnection } = require('./db/connection');
const { MOVIE_ROOT } = require('./config/storage');

// Register plugins
fastify.register(require('@fastify/cors'), {
  origin: true, // Allow all origins (for development)
  // Or use specific origins:
  // origin: ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
});

fastify.register(require('@fastify/multipart'), {
  limits: {
    fileSize: 10 * 1024 * 1024 * 1024 // 10GB limit
  }
});

// Custom route handler for /movies/* that supports absolute Windows paths
fastify.get('/movies/*', async (request, reply) => {
  try {
    const requestedPath = decodeURIComponent(request.params['*']);
    
    // Check if it's an absolute Windows path (e.g., F:/Movies/MovieName/video.mp4)
    if (/^[A-Za-z]:/.test(requestedPath)) {
      // It's an absolute path, serve it directly
      const filePath = requestedPath.replace(/\//g, path.sep);
      
      if (fsSync.existsSync(filePath)) {
        const stats = fsSync.statSync(filePath);
        if (stats.isFile()) {
          const contentType = mime.lookup(filePath) || 'application/octet-stream';
          reply.type(contentType);
          // Set appropriate headers for video streaming
          if (contentType.startsWith('video/')) {
            reply.header('Accept-Ranges', 'bytes');
          }
          return fsSync.createReadStream(filePath);
        }
      }
      return reply.code(404).send({ error: 'File not found', path: filePath });
    }
    
    // Otherwise, let the static plugin handle it (relative to MOVIE_ROOT)
    return reply.callNotFound();
  } catch (error) {
    fastify.log.error('Error serving file:', error);
    return reply.code(500).send({ error: error.message });
  }
});

// Register static file serving for movies (from MOVIE_ROOT) - this handles relative paths
fastify.register(require('@fastify/static'), {
  root: MOVIE_ROOT,
  prefix: '/movies/',
  decorateReply: false
});

// Register routes
fastify.register(require('./routes/movieRoutes'), { prefix: '/api' });
fastify.register(require('./routes/actorRoutes'), { prefix: '/api' });
fastify.register(require('./routes/tagRoutes'), { prefix: '/api' });
fastify.register(require('./routes/favoriteRoutes'), { prefix: '/api' });
fastify.register(require('./routes/galleryRoutes'), { prefix: '/api' });

// Health check
fastify.get('/health', async (request, reply) => {
  return { status: 'ok', timestamp: new Date().toISOString() };
});

// Start server
const start = async () => {
  try {
    // Test database connection
    const dbConnected = await testConnection();
    if (!dbConnected) {
      console.error('❌ Cannot start server without database connection');
      process.exit(1);
    }

    // Ensure MOVIE_ROOT directory exists
    try {
      await fs.access(MOVIE_ROOT);
      console.log(`✅ Movie root directory exists: ${MOVIE_ROOT}`);
    } catch (error) {
      console.warn(`⚠️  Movie root directory does not exist: ${MOVIE_ROOT}`);
      console.warn('   Please create it or update MOVIE_ROOT in .env');
    }

    const host = process.env.HOST || '0.0.0.0';
    const port = parseInt(process.env.PORT) || 3001;

    await fastify.listen({ port, host });
    console.log(`🚀 Server running on http://${host}:${port}`);
    console.log(`📁 Movie root: ${MOVIE_ROOT}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down server...');
  await fastify.close();
  process.exit(0);
});

start();

