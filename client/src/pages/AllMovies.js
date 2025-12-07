import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './AllMovies.css';

const API_BASE = 'http://localhost:3001/api';

function AllMovies() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('newest');
  const [tags, setTags] = useState([]);
  const [actors, setActors] = useState([]);
  const [selectedTag, setSelectedTag] = useState('');
  const [selectedActor, setSelectedActor] = useState('');

  useEffect(() => {
    fetchMovies();
    fetchTags();
    fetchActors();
  }, [sort, selectedTag, selectedActor]);

  const fetchMovies = async () => {
    try {
      const params = new URLSearchParams({ sort });
      if (selectedTag) params.append('tag', selectedTag);
      if (selectedActor) params.append('actor', selectedActor);
      
      const res = await fetch(`${API_BASE}/movies?${params}`);
      const data = await res.json();
      setMovies(data);
    } catch (error) {
      console.error('Error fetching movies:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTags = async () => {
    try {
      const res = await fetch(`${API_BASE}/tags`);
      const data = await res.json();
      setTags(data);
    } catch (error) {
      console.error('Error fetching tags:', error);
    }
  };

  const fetchActors = async () => {
    try {
      const res = await fetch(`${API_BASE}/actors`);
      const data = await res.json();
      setActors(data);
    } catch (error) {
      console.error('Error fetching actors:', error);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="all-movies">
      <div className="movies-header">
        <h1>All Movies</h1>
        <div className="movies-filters">
          <select
            className="filter-select"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="newest">Newest</option>
            <option value="most_viewed">Most Viewed</option>
            <option value="a-z">A-Z</option>
            <option value="year">Year</option>
          </select>
          <select
            className="filter-select"
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
          >
            <option value="">All Tags</option>
            {tags.map(tag => (
              <option key={tag.id} value={tag.id}>{tag.name}</option>
            ))}
          </select>
          <select
            className="filter-select"
            value={selectedActor}
            onChange={(e) => setSelectedActor(e.target.value)}
          >
            <option value="">All Actors</option>
            {actors.map(actor => (
              <option key={actor.id} value={actor.id}>{actor.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="movies-grid">
        {movies.map(movie => (
          <Link key={movie.id} to={`/movie/${movie.id}`} className="movie-card">
            {movie.cover_path && (
              <img src={`/movies/${movie.cover_path}`} alt={movie.name} />
            )}
            <div className="card-content">
              <div className="card-title">{movie.name}</div>
              <div className="card-meta">
                {movie.year && <span>{movie.year}</span>}
                {movie.duration && <span>{movie.duration} min</span>}
                <span>{movie.views} views</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {movies.length === 0 && (
        <div className="no-results">No movies found</div>
      )}
    </div>
  );
}

export default AllMovies;

