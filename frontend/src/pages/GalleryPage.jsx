import { useEffect, useState } from 'react';
import { galleryApi } from '../api/galleryApi';
import { movieApi } from '../api/movieApi';
import { Link } from 'react-router-dom';

function GalleryPage() {
  const [screencaps, setScreencaps] = useState([]);
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchScreencaps() {
      try {
        setLoading(true);
        const movies = await galleryApi.getAll(sort);
        
        // Fetch screencaps for each movie
        const allScreencaps = [];
        for (const movie of movies) {
          if (movie.screencaps_zip_path) {
            try {
              const movieData = await movieApi.getById(movie.movie_id);
              if (movieData.screencaps && movieData.screencaps.length > 0) {
                // Add first screencap as preview
                allScreencaps.push({
                  ...movieData.screencaps[0],
                  movie_id: movie.movie_id,
                  movie_name: movie.movie_name,
                });
              }
            } catch (err) {
              console.error(`Error fetching screencaps for movie ${movie.movie_id}:`, err);
            }
          }
        }
        setScreencaps(allScreencaps);
      } catch (error) {
        console.error('Error fetching gallery:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchScreencaps();
  }, [sort]);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-white">Gallery</h1>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="px-3 py-2 bg-gray-700 text-white rounded"
        >
          <option value="newest">Newest</option>
          <option value="most_viewed">Most Viewed</option>
          <option value="a-z">A-Z</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center py-12 text-white">Loading...</div>
      ) : screencaps.length === 0 ? (
        <div className="text-center py-12 text-gray-400">No screencaps found</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {screencaps.map((cap, idx) => (
            <Link key={idx} to={`/movie/${cap.movie_id}`}>
              <div className="bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-700 transition group">
                <div className="aspect-video bg-gray-900">
                  <img 
                    src={cap.url} 
                    alt={cap.movie_name || `Screencap ${idx + 1}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                </div>
                <div className="p-3">
                  <p className="text-sm text-white group-hover:text-blue-400">
                    {cap.movie_name}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default GalleryPage;

