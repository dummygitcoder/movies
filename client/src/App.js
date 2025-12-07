import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import AdminDashboard from './pages/AdminDashboard';
import MovieWatch from './pages/MovieWatch';
import ActorProfile from './pages/ActorProfile';
import Gallery from './pages/Gallery';
import AllMovies from './pages/AllMovies';
import AllActors from './pages/AllActors';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<AllMovies />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/movie/:id" element={<MovieWatch />} />
            <Route path="/actor/:id" element={<ActorProfile />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/movies" element={<AllMovies />} />
            <Route path="/actors" element={<AllActors />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;

