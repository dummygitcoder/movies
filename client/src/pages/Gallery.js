import React, { useState, useEffect } from 'react';
import './Gallery.css';

const API_BASE = 'http://localhost:3001/api';

function Gallery() {
  const [screencaps, setScreencaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    fetchScreencaps();
  }, [sort]);

  const fetchScreencaps = async () => {
    try {
      const res = await fetch(`${API_BASE}/gallery?sort=${sort}`);
      const data = await res.json();
      
      // For each movie, get the first image from its ZIP file
      const screencapsWithImages = await Promise.all(
        data.map(async (item) => {
          if (item.screencaps_zip_path) {
            try {
              const imagesRes = await fetch(`${API_BASE}/screencaps/${item.movie_id}/list`);
              if (imagesRes.ok) {
                const imagesData = await imagesRes.json();
                const firstImage = imagesData.images && imagesData.images.length > 0 
                  ? imagesData.images[0] 
                  : null;
                return { ...item, firstImage };
              }
            } catch (error) {
              console.error(`Error fetching images for movie ${item.movie_id}:`, error);
            }
          }
          return { ...item, firstImage: null };
        })
      );
      
      setScreencaps(screencapsWithImages);
    } catch (error) {
      console.error('Error fetching screencaps:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="gallery">
      <div className="gallery-header">
        <h1>Gallery</h1>
        <select
          className="sort-select"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="newest">Newest</option>
          <option value="most_viewed">Most Viewed</option>
          <option value="a-z">A-Z</option>
        </select>
      </div>

      <div className="gallery-grid">
        {screencaps.map((item) => (
          <div key={item.movie_id} className="gallery-item">
            {item.firstImage ? (
              <img
                src={`${API_BASE}/screencaps/${item.movie_id}/image/${encodeURIComponent(item.firstImage.name)}`}
                alt={item.movie_name}
                loading="lazy"
              />
            ) : (
              <div className="gallery-placeholder">No screencaps</div>
            )}
            <div className="gallery-overlay">
              <span>{item.movie_name}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Gallery;

