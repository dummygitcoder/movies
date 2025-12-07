import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import VideoPlayer from '../components/VideoPlayer';
import './MovieWatch.css';

const API_BASE = 'http://localhost:3001/api';

function MovieWatch() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [screencaps, setScreencaps] = useState([]);

  useEffect(() => {
    fetchMovie();
  }, [id]);

  const fetchMovie = async () => {
    try {
      const res = await fetch(`${API_BASE}/movies/${id}`);
      const data = await res.json();
      setMovie(data);
      
      // Fetch screencaps from ZIP file
      if (data.screencaps_zip_path) {
        try {
          const screencapsRes = await fetch(`${API_BASE}/screencaps/${id}/list`);
          if (screencapsRes.ok) {
            const screencapsData = await screencapsRes.json();
            setScreencaps(screencapsData.images || []);
          } else {
            setScreencaps([]);
          }
        } catch (error) {
          console.error('Error fetching screencaps:', error);
          setScreencaps([]);
        }
      } else {
        setScreencaps([]);
      }
    } catch (error) {
      console.error('Error fetching movie:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (!movie) return <div className="error">Movie not found</div>;

  // Ensure video path doesn't have "Movies/" prefix (it's already handled by static server)
  const cleanVideoPath = movie.video_path ? movie.video_path.replace(/^Movies[\/\\]/, '') : '';
  // Encode each path segment to handle special characters, but keep slashes
  const encodedPath = cleanVideoPath.split('/').map(segment => encodeURIComponent(segment)).join('/');
  // Use full backend URL for video streaming (proxy might not work well for large files)
  const videoUrl = `http://localhost:3001/movies/${encodedPath}`;
  
  // Debug logging
  console.log('Movie data:', movie);
  console.log('Video path:', movie.video_path);
  console.log('Clean video path:', cleanVideoPath);
  console.log('Encoded path:', encodedPath);
  console.log('Video URL:', videoUrl);

  return (
    <div className="movie-watch">
      <div className="movie-player-container">
        <VideoPlayer
          src={videoUrl}
          is360={movie.is_360 === 1}
        />
      </div>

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

        {screencaps.length > 0 && (
          <div className="movie-screencaps">
            <h2>Screencaps</h2>
            <div className="screencaps-grid">
              {screencaps.map((cap, idx) => (
                <div key={idx} className="screencap-item">
                  <img 
                    src={`${API_BASE}/screencaps/${id}/image/${encodeURIComponent(cap.name)}`} 
                    alt={`Screencap ${idx + 1}`}
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default MovieWatch;

