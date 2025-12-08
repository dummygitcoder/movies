import { Link } from 'react-router-dom';

function MovieCard({ movie }) {
  const coverUrl = movie.cover_path 
    ? (movie.cover_path.startsWith('http') 
        ? movie.cover_path 
        : `http://localhost:3001/movies/${movie.cover_path.replace(/^F:\//, '').replace(/\\/g, '/')}`)
    : null;

  return (
    <Link to={`/movie/${movie.id}`} className="block">
      <div className="bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-700 transition">
        {coverUrl && (
          <div className="aspect-video bg-gray-900">
            <img 
              src={coverUrl} 
              alt={movie.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          </div>
        )}
        <div className="p-4">
          <h3 className="text-lg font-semibold text-white mb-2">{movie.name}</h3>
          <div className="flex gap-4 text-sm text-gray-400">
            {movie.year && <span>{movie.year}</span>}
            {movie.duration && <span>{movie.duration} min</span>}
            {movie.views !== undefined && <span>{movie.views} views</span>}
          </div>
          {movie.is_360 && (
            <span className="inline-block mt-2 px-2 py-1 bg-blue-600 text-white text-xs rounded">
              360°
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export default MovieCard;

