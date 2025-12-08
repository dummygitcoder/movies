import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import VideoPlayer from '../components/VideoPlayer';
import ScreencapCarousel from '../components/ScreencapCarousel';
import './MovieWatch.css';

const API_BASE = 'http://localhost:3001/api';

function MovieWatch() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [screencaps, setScreencaps] = useState([]);

  useEffect(() => {
    fetchMovie();
  }, [id]);

  const fetchMovie = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${API_BASE}/movies/${id}`);
      
      if (!res.ok) {
        throw new Error(`Failed to fetch movie: ${res.status} ${res.statusText}`);
      }
      
      const data = await res.json();
      console.log('Movie data received:', data);
      console.log('Screencaps in data:', data.screencaps);
      setMovie(data);
      
      // Screencaps are already included in the movie data from the backend
      if (data.screencaps && Array.isArray(data.screencaps) && data.screencaps.length > 0) {
        console.log('Setting screencaps:', data.screencaps);
        setScreencaps(data.screencaps);
      } else {
        console.log('No screencaps found in movie data');
        setScreencaps([]);
      }
    } catch (error) {
      console.error('Error fetching movie:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading" style={{ padding: '2rem', textAlign: 'center', color: '#fff' }}>
        Loading movie...
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="error" style={{ padding: '2rem', textAlign: 'center', color: '#ff4444' }}>
        {error || 'Movie not found'}
      </div>
    );
  }

  // Build video URL - handle both absolute Windows paths and relative paths
  let videoUrl = null;
  if (movie.video_path) {
    // If it's an absolute Windows path (starts with drive letter)
    if (/^[A-Za-z]:[\\/]/.test(movie.video_path)) {
      // Use absolute path directly - the server will handle it
      // F:\Movies\MovieName\video.mp4 -> F:/Movies/MovieName/video.mp4
      const normalizedPath = movie.video_path.replace(/\\/g, '/');
      videoUrl = `http://localhost:3001/movies/${normalizedPath}`;
    } else {
      // Relative path (relative to MOVIE_ROOT)
      const cleanVideoPath = movie.video_path.replace(/^Movies[\/\\]/, '');
      const encodedPath = cleanVideoPath.split('/').map(segment => encodeURIComponent(segment)).join('/');
      videoUrl = `http://localhost:3001/movies/${encodedPath}`;
    }
  }
  
  // Debug logging
  console.log('Movie data:', movie);
  console.log('Video path:', movie.video_path);
  console.log('Video URL:', videoUrl);

  return (
    <div className="movie-watch">
      {videoUrl ? (
        <div className="movie-player-container">
          <VideoPlayer
            src={videoUrl}
            is360={movie.is_360 === 1}
          />
        </div>
      ) : (
        <div style={{ padding: '2rem', background: '#1a1a1a', borderRadius: '8px', textAlign: 'center', color: '#ff4444', marginBottom: '2rem' }}>
          Video path not available. Please check the movie configuration.
          <br />
          <small style={{ color: '#999' }}>Video path: {movie.video_path || 'Not set'}</small>
        </div>
      )}

      <div className="movie-info">
        <h1>{movie.name}</h1>
        <div className="movie-meta">
          {movie.year && <span>{movie.year}</span>}
          {movie.duration && <span>{movie.duration} min</span>}
          <span>{movie.views} views</span>
        </div>

        {movie.tags && movie.tags.length > 0 && (
          <div className="movie-tags">
            {movie.tags.map(tag => (
              <span key={tag.id} className="tag">{tag.name}</span>
            ))}
          </div>
        )}

        {movie.actors && movie.actors.length > 0 && (
          <div className="movie-actors">
            <h2>Cast</h2>
            <div className="actors-grid">
              {movie.actors.map(actor => (
                <a key={actor.id} href={`/actor/${actor.id}`} className="actor-card">
                  {actor.profile_pic && (
                    <img src={`/movies/${actor.profile_pic}`} alt={actor.name} />
                  )}
                  <div className="actor-name">{actor.name}</div>
                </a>
              ))}
            </div>
          </div>
        )}

        {screencaps && screencaps.length > 0 ? (
          <ScreencapCarousel screencaps={screencaps} movieId={id} />
        ) : movie.screencaps_zip_path ? (
          <div style={{ padding: '1rem', color: '#999', fontStyle: 'italic' }}>
            Screencaps are configured but not available. Check the screencaps ZIP file.
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default MovieWatch;

