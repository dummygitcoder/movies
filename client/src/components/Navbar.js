import React from 'react';
import { Link } from 'react-router-dom';
import './Navbar.css';

function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          🎬 MovieStream
        </Link>
        <div className="navbar-links">
          <Link to="/movies">Movies</Link>
          <Link to="/actors">Actors</Link>
          <Link to="/gallery">Gallery</Link>
          <Link to="/admin">Admin</Link>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;

