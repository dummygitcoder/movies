import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import AdminDashboard from './pages/AdminDashboard';
import MoviePage from './pages/MoviePage';
import ActorPage from './pages/ActorPage';
import AllMoviesPage from './pages/AllMoviesPage';
import AllActorsPage from './pages/AllActorsPage';
import GalleryPage from './pages/GalleryPage';

function App() {
  return (
    <div className="min-h-screen bg-gray-900">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <Routes>
          <Route path="/" element={<AllMoviesPage />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/movie/:id" element={<MoviePage />} />
          <Route path="/actor/:id" element={<ActorPage />} />
          <Route path="/movies" element={<AllMoviesPage />} />
          <Route path="/actors" element={<AllActorsPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;

