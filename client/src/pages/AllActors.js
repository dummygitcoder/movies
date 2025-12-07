import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './AllActors.css';

const API_BASE = 'http://localhost:3001/api';

function AllActors() {
  const [actors, setActors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActors();
  }, []);

  const fetchActors = async () => {
    try {
      const res = await fetch(`${API_BASE}/actors`);
      const data = await res.json();
      setActors(data);
    } catch (error) {
      console.error('Error fetching actors:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="all-actors">
      <h1>All Actors</h1>
      <div className="actors-grid">
        {actors.map(actor => (
          <Link key={actor.id} to={`/actor/${actor.id}`} className="actor-card">
            {actor.profile_pic && (
              <img src={`/movies/${actor.profile_pic}`} alt={actor.name} />
            )}
            <div className="card-content">
              <div className="card-title">{actor.name}</div>
              {actor.views && (
                <div className="card-meta">{actor.views} views</div>
              )}
            </div>
          </Link>
        ))}
      </div>

      {actors.length === 0 && (
        <div className="no-results">No actors found</div>
      )}
    </div>
  );
}

export default AllActors;

