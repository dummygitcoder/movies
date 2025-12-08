import { Link } from 'react-router-dom';

function Header() {
  return (
    <header className="bg-gray-800 border-b border-gray-700">
      <div className="container mx-auto px-4 py-4">
        <nav className="flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold text-white hover:text-blue-400">
            MovieStream
          </Link>
          <div className="flex gap-4">
            <Link to="/movies" className="text-gray-300 hover:text-white px-3 py-2">
              Movies
            </Link>
            <Link to="/actors" className="text-gray-300 hover:text-white px-3 py-2">
              Actors
            </Link>
            <Link to="/gallery" className="text-gray-300 hover:text-white px-3 py-2">
              Gallery
            </Link>
            <Link to="/admin" className="text-gray-300 hover:text-white px-3 py-2 bg-blue-600 rounded">
              Admin
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}

export default Header;

