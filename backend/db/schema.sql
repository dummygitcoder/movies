-- Movie Streaming App Database Schema

CREATE DATABASE IF NOT EXISTS movie_streaming_app;
USE movie_streaming_app;

-- Movies table
CREATE TABLE IF NOT EXISTS movies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  video_path TEXT NOT NULL COMMENT 'Absolute Windows path or relative to MOVIE_ROOT',
  cover_path TEXT COMMENT 'Absolute Windows path or relative to MOVIE_ROOT',
  duration INT COMMENT 'Duration in minutes',
  year INT,
  screencaps_zip_path TEXT COMMENT 'Path to ZIP file if exists',
  views INT DEFAULT 0,
  is_360 TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Actors table
CREATE TABLE IF NOT EXISTS actors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  profile_pic TEXT COMMENT 'Absolute Windows path or relative to MOVIE_ROOT',
  cover_pic TEXT COMMENT 'Absolute Windows path or relative to MOVIE_ROOT',
  views INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tags table
CREATE TABLE IF NOT EXISTS tags (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Join tables
CREATE TABLE IF NOT EXISTS movie_actor (
  movie_id INT,
  actor_id INT,
  PRIMARY KEY (movie_id, actor_id),
  FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
  FOREIGN KEY (actor_id) REFERENCES actors(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS movie_tag (
  movie_id INT,
  tag_id INT,
  PRIMARY KEY (movie_id, tag_id),
  FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
  FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS actor_tag (
  actor_id INT,
  tag_id INT,
  PRIMARY KEY (actor_id, tag_id),
  FOREIGN KEY (actor_id) REFERENCES actors(id) ON DELETE CASCADE,
  FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
);

-- Favorites tables
CREATE TABLE IF NOT EXISTS favorite_movies (
  movie_id INT PRIMARY KEY,
  FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS favorite_actors (
  actor_id INT PRIMARY KEY,
  FOREIGN KEY (actor_id) REFERENCES actors(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_movies_year ON movies(year);
CREATE INDEX idx_movies_views ON movies(views);
CREATE INDEX idx_actors_views ON actors(views);

