import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { actorApi } from '../api/actorApi';
import { movieApi } from '../api/movieApi';
import MovieCard from '../components/MovieCard';
import TagBadge from '../components/TagBadge';
import ScreencapGrid from '../components/ScreencapGrid';

function ActorPage() {
  const { id } = useParams();
  const [actor, setActor] = useState(null);
  const [screencaps, setScreencaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchActor() {
      try {
        setLoading(true);
        const data = await actorApi.getById(id);
        setActor(data);

        // Fetch screencaps from all movies
        if (data.movies && data.movies.length > 0) {
          const allScreencaps = [];
          for (const movie of data.movies) {
            if (movie.screencaps_zip_path) {
              try {
                const movieData = await movieApi.getById(movie.id);
                if (movieData.screencaps) {
                  allScreencaps.push(...movieData.screencaps);
                }
              } catch (err) {
                console.error(`Error fetching screencaps for movie ${movie.id}:`, err);
              }
            }
          }
          setScreencaps(allScreencaps);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchActor();
  }, [id]);

  if (loading) {
    return <div className="text-center py-12 text-white">Loading...</div>;
  }

  if (error || !actor) {
    return <div className="text-center py-12 text-red-500">Error: {error || 'Actor not found'}</div>;
  }

  const coverUrl = actor.cover_pic 
    ? (actor.cover_pic.startsWith('http') 
        ? actor.cover_pic 
        : `http://localhost:3001/movies/${actor.cover_pic.replace(/^F:\//, '').replace(/\\/g, '/')}`)
    : null;

  const profileUrl = actor.profile_pic 
    ? (actor.profile_pic.startsWith('http') 
        ? actor.profile_pic 
        : `http://localhost:3001/movies/${actor.profile_pic.replace(/^F:\//, '').replace(/\\/g, '/')}`)
    : null;

  return (
    <div className="max-w-7xl mx-auto">
      {/* Cover Image */}
      {coverUrl && (
        <div className="mb-6 h-64 overflow-hidden rounded-lg">
          <img 
            src={coverUrl} 
            alt={actor.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        </div>
      )}

      <div className="flex gap-6 mb-8">
        {/* Profile Picture */}
        {profileUrl && (
          <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-800 flex-shrink-0">
            <img 
              src={profileUrl} 
              alt={actor.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          </div>
        )}

        {/* Actor Info */}
        <div className="flex-1">
          <h1 className="text-4xl font-bold text-white mb-2">{actor.name}</h1>
          {actor.views !== undefined && (
            <p className="text-gray-400 mb-4">{actor.views} views</p>
          )}

          {actor.tags && actor.tags.length > 0 && (
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-white mb-2">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {actor.tags.map((tag) => (
                  <TagBadge key={tag.id} tag={tag} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Movies */}
      {actor.movies && actor.movies.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-white mb-4">Movies</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {actor.movies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        </div>
      )}

      {/* Screencaps */}
      {screencaps.length > 0 && (
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-white mb-3">Screencaps</h2>
          <ScreencapGrid screencaps={screencaps} />
        </div>
      )}
    </div>
  );
}

export default ActorPage;

