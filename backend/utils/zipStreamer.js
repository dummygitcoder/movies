const yauzl = require('yauzl');
const { getMoviePath } = require('../config/storage');

/**
 * Stream a single entry from a ZIP file without loading the entire ZIP into memory
 * @param {string} zipPath - Path to the ZIP file
 * @param {string} entryName - Name of the entry to extract
 * @param {object} reply - Fastify reply object
 */
function streamZipEntry(zipPath, entryName, reply) {
  return new Promise((resolve, reject) => {
    const fullZipPath = getMoviePath(zipPath);
    
    yauzl.open(fullZipPath, { lazyEntries: true }, (err, zipfile) => {
      if (err) {
        return reject(err);
      }

      let found = false;

      zipfile.readEntry();
      
      zipfile.on('entry', (entry) => {
        if (entry.fileName === entryName || entry.fileName === decodeURIComponent(entryName)) {
          found = true;
          
          // Open the read stream for this entry
          zipfile.openReadStream(entry, (err, readStream) => {
            if (err) {
              zipfile.close();
              return reject(err);
            }

            // Set content type based on file extension
            const ext = entry.fileName.toLowerCase().split('.').pop();
            const contentType = 
              ext === 'png' ? 'image/png' :
              ext === 'gif' ? 'image/gif' :
              ext === 'webp' ? 'image/webp' :
              'image/jpeg';

            reply.type(contentType);
            
            // Pipe the stream to response
            readStream.pipe(reply.raw);
            
            readStream.on('end', () => {
              zipfile.close();
              resolve();
            });

            readStream.on('error', (err) => {
              zipfile.close();
              reject(err);
            });
          });
        } else {
          // Continue reading entries
          zipfile.readEntry();
        }
      });

      zipfile.on('end', () => {
        if (!found) {
          reject(new Error(`Entry "${entryName}" not found in ZIP`));
        }
      });

      zipfile.on('error', (err) => {
        reject(err);
      });
    });
  });
}

/**
 * List all image entries in a ZIP file without loading it into memory
 * @param {string} zipPath - Path to the ZIP file
 * @returns {Promise<Array>} Array of entry names
 */
function listZipEntries(zipPath) {
  return new Promise((resolve, reject) => {
    const fullZipPath = getMoviePath(zipPath);
    console.log('Opening ZIP file:', fullZipPath);
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
    const entries = [];

    yauzl.open(fullZipPath, { lazyEntries: true }, (err, zipfile) => {
      if (err) {
        console.error('Error opening ZIP file:', err);
        console.error('ZIP path:', fullZipPath);
        return reject(err);
      }

      zipfile.readEntry();

      zipfile.on('entry', (entry) => {
        if (!entry.fileName.endsWith('/')) {
          const ext = '.' + entry.fileName.toLowerCase().split('.').pop();
          if (imageExtensions.includes(ext)) {
            entries.push({
              name: entry.fileName,
              size: entry.uncompressedSize
            });
          }
        }
        zipfile.readEntry();
      });

      zipfile.on('end', () => {
        entries.sort((a, b) => a.name.localeCompare(b.name));
        resolve(entries);
      });

      zipfile.on('error', (err) => {
        reject(err);
      });
    });
  });
}

module.exports = {
  streamZipEntry,
  listZipEntries
};

