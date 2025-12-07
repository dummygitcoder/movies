import React, { useState, useEffect } from 'react';
import './AdminDashboard.css';

const API_BASE = 'http://localhost:3001/api';

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('movies');
  const [movies, setMovies] = useState([]);
  const [actors, setActors] = useState([]);
  const [tags, setTags] = useState([]);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({});
  const [formActors, setFormActors] = useState([]);
  const [formTags, setFormTags] = useState([]);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    try {
      if (activeTab === 'movies') {
        const res = await fetch(`${API_BASE}/movies`);
        const data = await res.json();
        setMovies(data);
      } else if (activeTab === 'actors') {
        const res = await fetch(`${API_BASE}/actors`);
        const data = await res.json();
        setActors(data);
      } else if (activeTab === 'tags') {
        const res = await fetch(`${API_BASE}/tags`);
        const data = await res.json();
        setTags(data);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      alert('Error loading data. Please check the console.');
    }
  };

  // Fetch all actors and tags when needed for movie form
  useEffect(() => {
    if (editing && editing.type === 'movies') {
      fetch(`${API_BASE}/actors`)
        .then(res => res.json())
        .then(data => setFormActors(data))
        .catch(err => console.error('Error fetching actors:', err));
      
      fetch(`${API_BASE}/tags`)
        .then(res => res.json())
        .then(data => setFormTags(data))
        .catch(err => console.error('Error fetching tags:', err));
    }
  }, [editing]);

  const handleDelete = async (type, id) => {
    if (!window.confirm(`Delete this ${type}?`)) return;
    
    try {
      const response = await fetch(`${API_BASE}/${type}/${id}`, { method: 'DELETE' });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      alert(`${type.charAt(0).toUpperCase() + type.slice(1)} deleted successfully!`);
      fetchData();
    } catch (error) {
      console.error('Error deleting:', error);
      alert(`Error deleting ${type}: ${error.message}`);
    }
  };

  const handleEdit = async (item, type) => {
    if (type === 'movies' && item.id) {
      // Fetch full movie data with actors and tags
      try {
        const res = await fetch(`${API_BASE}/movies/${item.id}`);
        const movieData = await res.json();
        setEditing({ ...movieData, type });
        setFormData({
          ...movieData,
          selectedActors: movieData.actors ? movieData.actors.map(a => a.id) : [],
          selectedTags: movieData.tags ? movieData.tags.map(t => t.id) : []
        });
      } catch (error) {
        console.error('Error fetching movie:', error);
        alert('Error loading movie data');
      }
    } else {
      setEditing({ ...item, type });
      setFormData({
        ...item,
        selectedActors: [],
        selectedTags: []
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { type, id } = editing;

    try {
      const method = id ? 'PUT' : 'POST';
      const url = id ? `${API_BASE}/${type}/${id}` : `${API_BASE}/${type}`;

      if (type === 'movies') {
        // Handle file uploads for movies
        const formDataToSend = new FormData();
        
        // Add text fields
        formDataToSend.append('name', formData.name || '');
        formDataToSend.append('duration', formData.duration || '');
        formDataToSend.append('year', formData.year || '');
        formDataToSend.append('is_360', formData.is_360 ? '1' : '0');
        formDataToSend.append('cover_path', formData.cover_path || '');
        
        // Add files if they exist
        if (formData.video_file) {
          formDataToSend.append('video_file', formData.video_file);
        } else if (id && formData.video_path) {
          // When editing, preserve existing video path if no new file
          formDataToSend.append('video_path', formData.video_path);
        }
        
        if (formData.screencaps_file) {
          formDataToSend.append('screencaps_file', formData.screencaps_file);
        } else if (id && formData.screencaps_zip_path) {
          // When editing, preserve existing screencaps path if no new file
          formDataToSend.append('screencaps_zip_path', formData.screencaps_zip_path);
        }

        const response = await fetch(url, {
          method,
          body: formDataToSend
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
          throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
        }

        const movieData = await response.json();
        const movieId = movieData.id || id;

        // Handle actor associations
        if (movieId && formData.selectedActors) {
          // Get current actors if editing
          let currentActorIds = [];
          if (id && formData.actors) {
            currentActorIds = formData.actors.map(a => a.id);
          }

          // Remove actors that are no longer selected
          const actorsToRemove = currentActorIds.filter(aid => !formData.selectedActors.includes(aid));
          for (const actorId of actorsToRemove) {
            await fetch(`${API_BASE}/movies/${movieId}/actors/${actorId}`, { method: 'DELETE' });
          }

          // Add new actors
          const actorsToAdd = formData.selectedActors.filter(aid => !currentActorIds.includes(aid));
          for (const actorId of actorsToAdd) {
            await fetch(`${API_BASE}/movies/${movieId}/actors/${actorId}`, { method: 'POST' });
          }
        }

        // Handle tag associations
        if (movieId && formData.selectedTags) {
          // Get current tags if editing
          let currentTagIds = [];
          if (id && formData.tags) {
            currentTagIds = formData.tags.map(t => t.id);
          }

          // Remove tags that are no longer selected
          const tagsToRemove = currentTagIds.filter(tid => !formData.selectedTags.includes(tid));
          for (const tagId of tagsToRemove) {
            await fetch(`${API_BASE}/movies/${movieId}/tags/${tagId}`, { method: 'DELETE' });
          }

          // Add new tags
          const tagsToAdd = formData.selectedTags.filter(tid => !currentTagIds.includes(tid));
          for (const tagId of tagsToAdd) {
            await fetch(`${API_BASE}/movies/${movieId}/tags/${tagId}`, { method: 'POST' });
          }
        }

        alert('Movie saved successfully!');
      } else {
        // For other types, use JSON
        const response = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
          throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
        }

        alert(`${type.charAt(0).toUpperCase() + type.slice(1)} saved successfully!`);
      }

      setEditing(null);
      setFormData({});
      setFormActors([]);
      setFormTags([]);
      fetchData();
    } catch (error) {
      console.error('Error saving:', error);
      alert(`Error saving: ${error.message}`);
    }
  };

  const renderMovies = () => (
    <div>
      <div className="admin-header">
        <h2>Movies</h2>
        <button className="btn btn-primary" onClick={() => handleEdit({ type: 'movies' }, 'movies')}>
          Add Movie
        </button>
      </div>
      <div className="admin-grid">
        {movies.map(movie => (
          <div key={movie.id} className="admin-card">
            <div className="admin-card-content">
              <h3>{movie.name}</h3>
              <p>{movie.year} • {movie.duration}min</p>
              <p className="admin-path">{movie.video_path}</p>
              <div className="admin-actions">
                <button className="btn btn-secondary" onClick={() => handleEdit(movie, 'movies')}>
                  Edit
                </button>
                <button className="btn btn-danger" onClick={() => handleDelete('movies', movie.id)}>
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderActors = () => (
    <div>
      <div className="admin-header">
        <h2>Actors</h2>
        <button className="btn btn-primary" onClick={() => handleEdit({ type: 'actors' }, 'actors')}>
          Add Actor
        </button>
      </div>
      <div className="admin-grid">
        {actors.map(actor => (
          <div key={actor.id} className="admin-card">
            <div className="admin-card-content">
              <h3>{actor.name}</h3>
              <div className="admin-actions">
                <button className="btn btn-secondary" onClick={() => handleEdit(actor, 'actors')}>
                  Edit
                </button>
                <button className="btn btn-danger" onClick={() => handleDelete('actors', actor.id)}>
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderTags = () => (
    <div>
      <div className="admin-header">
        <h2>Tags</h2>
        <button className="btn btn-primary" onClick={() => handleEdit({ type: 'tags' }, 'tags')}>
          Add Tag
        </button>
      </div>
      <div className="admin-grid">
        {tags.map(tag => (
          <div key={tag.id} className="admin-card">
            <div className="admin-card-content">
              <h3>{tag.name}</h3>
              <div className="admin-actions">
                <button className="btn btn-danger" onClick={() => handleDelete('tags', tag.id)}>
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderForm = () => {
    if (!editing) return null;

    const { type } = editing;

    if (type === 'movies') {
      return (
        <form className="admin-form" onSubmit={handleSubmit}>
          <h3>{editing.id ? 'Edit' : 'Add'} Movie</h3>
          <div className="form-group">
            <label className="form-label">Name</label>
            <input
              className="form-input"
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Video File *</label>
            <input
              type="file"
              className="form-input"
              accept="video/*"
              onChange={(e) => setFormData({ ...formData, video_file: e.target.files[0], video_path: null })}
              required={!editing.id}
            />
            {editing.id && formData.video_path && !formData.video_file && (
              <p className="form-help">Current: {formData.video_path}</p>
            )}
            {formData.video_file && (
              <p className="form-help">Selected: {formData.video_file.name}</p>
            )}
          </div>
          <div className="form-group">
            <label className="form-label">Cover Path</label>
            <input
              className="form-input"
              value={formData.cover_path || ''}
              onChange={(e) => setFormData({ ...formData, cover_path: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Duration (minutes)</label>
            <input
              type="number"
              className="form-input"
              value={formData.duration || ''}
              onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Year</label>
            <input
              type="number"
              className="form-input"
              value={formData.year || ''}
              onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Screencaps ZIP File</label>
            <input
              type="file"
              className="form-input"
              accept=".zip,application/zip"
              onChange={(e) => setFormData({ ...formData, screencaps_file: e.target.files[0], screencaps_zip_path: null })}
            />
            {editing.id && formData.screencaps_zip_path && !formData.screencaps_file && (
              <p className="form-help">Current: {formData.screencaps_zip_path}</p>
            )}
            {formData.screencaps_file && (
              <p className="form-help">Selected: {formData.screencaps_file.name}</p>
            )}
          </div>
          <div className="form-group">
            <label>
              <input
                type="checkbox"
                className="form-checkbox"
                checked={formData.is_360 || false}
                onChange={(e) => setFormData({ ...formData, is_360: e.target.checked })}
              />
              360 VR Video
            </label>
          </div>
          <div className="form-group">
            <label className="form-label">Actors</label>
            <select
              multiple
              className="form-input"
              style={{ minHeight: '100px' }}
              value={(formData.selectedActors || []).map(String)}
              onChange={(e) => {
                const selected = Array.from(e.target.selectedOptions, option => parseInt(option.value));
                setFormData({ ...formData, selectedActors: selected });
              }}
            >
              {formActors.map(actor => (
                <option key={actor.id} value={actor.id}>
                  {actor.name}
                </option>
              ))}
            </select>
            <p className="form-help">Hold Ctrl/Cmd to select multiple actors</p>
            {formActors.length === 0 && (
              <p className="form-help" style={{ color: '#999' }}>No actors available. Add actors first.</p>
            )}
          </div>
          <div className="form-group">
            <label className="form-label">Tags</label>
            <select
              multiple
              className="form-input"
              style={{ minHeight: '100px' }}
              value={(formData.selectedTags || []).map(String)}
              onChange={(e) => {
                const selected = Array.from(e.target.selectedOptions, option => parseInt(option.value));
                setFormData({ ...formData, selectedTags: selected });
              }}
            >
              {formTags.map(tag => (
                <option key={tag.id} value={tag.id}>
                  {tag.name}
                </option>
              ))}
            </select>
            <p className="form-help">Hold Ctrl/Cmd to select multiple tags</p>
            {formTags.length === 0 && (
              <p className="form-help" style={{ color: '#999' }}>No tags available. Add tags first.</p>
            )}
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">Save</button>
            <button type="button" className="btn btn-secondary" onClick={() => {
              setEditing(null);
              setFormData({});
              setFormActors([]);
              setFormTags([]);
            }}>
              Cancel
            </button>
          </div>
        </form>
      );
    }

    if (type === 'actors') {
      return (
        <form className="admin-form" onSubmit={handleSubmit}>
          <h3>{editing.id ? 'Edit' : 'Add'} Actor</h3>
          <div className="form-group">
            <label className="form-label">Name</label>
            <input
              className="form-input"
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Profile Picture Path</label>
            <input
              className="form-input"
              value={formData.profile_pic || ''}
              onChange={(e) => setFormData({ ...formData, profile_pic: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Cover Picture Path</label>
            <input
              className="form-input"
              value={formData.cover_pic || ''}
              onChange={(e) => setFormData({ ...formData, cover_pic: e.target.value })}
            />
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">Save</button>
            <button type="button" className="btn btn-secondary" onClick={() => {
              setEditing(null);
              setFormData({});
              setFormActors([]);
              setFormTags([]);
            }}>
              Cancel
            </button>
          </div>
        </form>
      );
    }

    if (type === 'tags') {
      return (
        <form className="admin-form" onSubmit={handleSubmit}>
          <h3>Add Tag</h3>
          <div className="form-group">
            <label className="form-label">Name</label>
            <input
              className="form-input"
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">Save</button>
            <button type="button" className="btn btn-secondary" onClick={() => {
              setEditing(null);
              setFormData({});
              setFormActors([]);
              setFormTags([]);
            }}>
              Cancel
            </button>
          </div>
        </form>
      );
    }
  };

  return (
    <div className="admin-dashboard">
      <h1>Admin Dashboard</h1>
      <div className="admin-tabs">
        <button
          className={activeTab === 'movies' ? 'active' : ''}
          onClick={() => setActiveTab('movies')}
        >
          Movies
        </button>
        <button
          className={activeTab === 'actors' ? 'active' : ''}
          onClick={() => setActiveTab('actors')}
        >
          Actors
        </button>
        <button
          className={activeTab === 'tags' ? 'active' : ''}
          onClick={() => setActiveTab('tags')}
        >
          Tags
        </button>
      </div>

      {editing && (
        <div className="admin-form-overlay">
          <div className="admin-form-container">
            {renderForm()}
          </div>
        </div>
      )}

      <div className="admin-content">
        {activeTab === 'movies' && renderMovies()}
        {activeTab === 'actors' && renderActors()}
        {activeTab === 'tags' && renderTags()}
      </div>
    </div>
  );
}

export default AdminDashboard;

