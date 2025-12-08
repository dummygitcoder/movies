const path = require('path');

// Storage configuration for Windows absolute paths
const MOVIE_ROOT = process.env.MOVIE_ROOT || 'F:/Movies/';

// Helper to check if path is absolute Windows path
function isAbsoluteWindowsPath(p) {
  return /^[A-Za-z]:[\\/]/.test(p);
}

// Helper to preserve absolute Windows paths
function preservePath(inputPath) {
  if (!inputPath) return null;
  // If it's already an absolute Windows path, return as-is
  if (isAbsoluteWindowsPath(inputPath)) {
    return inputPath.replace(/\\/g, '/'); // Normalize to forward slashes for storage
  }
  // Otherwise, treat as relative to MOVIE_ROOT
  return path.join(MOVIE_ROOT, inputPath).replace(/\\/g, '/');
}

// Get full path for a movie file
function getMoviePath(relativePath) {
  if (!relativePath) return null;
  if (isAbsoluteWindowsPath(relativePath)) {
    return relativePath.replace(/\//g, '\\'); // Convert to Windows backslashes for FS
  }
  return path.join(MOVIE_ROOT, relativePath);
}

module.exports = {
  MOVIE_ROOT,
  preservePath,
  getMoviePath,
  isAbsoluteWindowsPath
};

