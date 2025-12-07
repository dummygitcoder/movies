import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import './ActorProfile.css';

const API_BASE = 'http://localhost:3001/api';

function ActorProfile() {
  const { id } = useParams();
  const [actor, setActor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [screencapImages, setScreencapImages] = useState([]);

  useEffect(() => {
    fetchActor();
  }, [id]);

  const fetchActor = async () => {
    try {
      const res = await fetch(`${API_BASE}/actors/${id}`);
      const data = await res.json();
      setActor(data);
      
      // Fetch images from all screencap ZIP files
      if (data.screencaps && data.screencaps.length > 0) {
        const allImages = [];
        for (const cap of data.screencaps) {
          if (cap.screencaps_zip_path && cap.movie_id) {
            try {
              const imagesRes = await fetch(`${API_BASE}/screencaps/${cap.movie_id}/list`);
              if (imagesRes.ok) {
                const imagesData = await imagesRes.json();
                if (imagesData.images && imagesData.images.length > 0) {
                  // Find movie name
                  const movie = data.movies?.find(m => m.id === cap.movie_id);
                  // Add first few images from each ZIP
                  imagesData.images.slice(0, 3).forEach(img => {
                    allImages.push({
                      movieId: cap.movie_id,
                      imageName: img.name,
                      movieName: movie?.name || 'Unknown'
                    });
                  });
                }
              }
            } catch (error) {
              console.error(`Error fetching images from movie ${cap.movie_id}:`, error);
            }
          }
        }
        setScreencapImages(allImages);
      }
    } catch (error) {
      console.error('Error fetching actor:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (!actor) return <div className="error">Actor not found</div>;

  return (
    <div className="actor-profile">
      <div className="actor-header">
        {actor.cover_pic && (
          <div className="actor-cover">
            <img src={`/movies/${actor.cover_pic}`} alt={actor.name} />
          </div>
        )}
        <div className="actor-main-info">
          {actor.profile_pic && (
            <div className="actor-profile-pic">
              <img src={`/movies/${actor.profile_pic}`} alt={actor.name} />
            </div>
          )}
          <div className="actor-details">
            <h1>{actor.name}</h1>
            <div className="actor-stats">
              <span>{actor.views || 0} views</span>
              {actor.movies && <span>{actor.movies.length} movies</span>}
            </div>
          </div>
        </div>
      </div>

      {actor.tags && actor.tags.length > 0 && (
        <div className="actor-tags">
          {actor.tags.map(tag => (
            <span key={tag.id} className="tag">{tag.name}</span>
          ))}
        </div>
      )}

      {actor.movies && actor.movies.length > 0 && (
        <div className="actor-movies">
          <h2>Movies</h2>
          <div className="movies-grid">
            {actor.movies.map(movie => (
              <Link key={movie.id} to={`/movie/${movie.id}`} className="movie-card">
                {movie.cover_path && (
                  <img src={`/movies/${movie.cover_path}`} alt={movie.name} />
                )}
                <div className="card-content">
                  <div className="card-title">{movie.name}</div>
                  <div className="card-meta">{movie.year}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {screencapImages.length > 0 && (
        <div className="actor-screencaps">
          <h2>Screencaps</h2>
          <div className="screencaps-grid">
            {screencapImages.map((item, idx) => (
              <div key={idx} className="screencap-item">
                <img 
                  src={`${API_BASE}/screencaps/${item.movieId}/image/${encodeURIComponent(item.imageName)}`} 
                  alt={`Screencap from ${item.movieName}`}
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ActorProfile;

