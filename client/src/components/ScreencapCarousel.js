import React, { useState } from 'react';
import './ScreencapCarousel.css';

function ScreencapCarousel({ screencaps, movieId }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const API_BASE = 'http://localhost:3001/api';

  if (!screencaps || screencaps.length === 0) {
    return null;
  }

  const nextImage = () => {
    setCurrentIndex((prev) => (prev + 1) % screencaps.length);
  };

  const prevImage = () => {
    setCurrentIndex((prev) => (prev - 1 + screencaps.length) % screencaps.length);
  };

  const goToImage = (index) => {
    setCurrentIndex(index);
  };

  const getImageUrl = (cap) => {
    if (cap.url) {
      return cap.url;
    }
    if (cap.name && movieId) {
      return `${API_BASE}/movies/${movieId}/screencap/${encodeURIComponent(cap.name)}`;
    }
    return cap;
  };

  return (
    <div className="screencap-carousel">
      <div className="carousel-header">
        <h2>Screencaps</h2>
        <span className="carousel-counter">
          {currentIndex + 1} / {screencaps.length}
        </span>
      </div>
      
      <div className="carousel-container">
        <button 
          className="carousel-button carousel-button-prev" 
          onClick={prevImage}
          aria-label="Previous image"
        >
          ‹
        </button>
        
        <div className="carousel-main">
          <img 
            src={getImageUrl(screencaps[currentIndex])} 
            alt={`Screencap ${currentIndex + 1}`}
            className="carousel-main-image"
            loading="lazy"
            onError={(e) => {
              console.error('Error loading image:', getImageUrl(screencaps[currentIndex]));
              e.target.style.display = 'none';
            }}
          />
        </div>
        
        <button 
          className="carousel-button carousel-button-next" 
          onClick={nextImage}
          aria-label="Next image"
        >
          ›
        </button>
      </div>

      {screencaps.length > 1 && (
        <div className="carousel-thumbnails">
          {screencaps.map((cap, idx) => (
            <button
              key={idx}
              className={`carousel-thumbnail ${idx === currentIndex ? 'active' : ''}`}
              onClick={() => goToImage(idx)}
              aria-label={`Go to screencap ${idx + 1}`}
            >
              <img 
                src={getImageUrl(cap)} 
                alt={`Thumbnail ${idx + 1}`}
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default ScreencapCarousel;

