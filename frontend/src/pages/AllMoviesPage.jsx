import { useEffect, useState } from 'react';
import { movieApi } from '../api/movieApi';
import { tagApi } from '../api/tagApi';
import { actorApi } from '../api/actorApi';
import MovieCard from '../components/MovieCard';

function AllMoviesPage() {
  const [movies, setMovies] = useState([]);
  const [tags, setTags] = useState([]);
  const [actors, setActors] = useState([]);
  const [sort, setSort] = useState('newest');
  const [selectedTag, setSelectedTag] = useState('');
  const [selectedActor, setSelectedActor] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [moviesData, tagsData, actorsData] = await Promise.all([
          movieApi.getAll({ sort, tag: selectedTag || undefined, actor: selectedActor || undefined }),
          tagApi.getAll(),
          actorApi.getAll(),
        ]);
        setMovies(moviesData);
        setTags(tagsData);
        setActors(actorsData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [sort, selectedTag, selectedActor]);

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-6">All Movies</h1>

      {/* Filters */}
      <div className="bg-gray-800 p-4 rounded-lg mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Sort By</label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full px-3 py-2 bg-gray-700 text-white rounded"
            >
              <option value="newest">Newest</option>
              <option value="most_viewed">Most Viewed</option>
              <option value="a-z">A-Z</option>
              <option value="year">Year</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Filter by Tag</label>
            <select
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className="w-full px-3 py-2 bg-gray-700 text-white rounded"
            >
              <option value="">All Tags</option>
              {tags.map((tag) => (
                <option key={tag.id} value={tag.id}>
                  {tag.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Filter by Actor</label>
            <select
              value={selectedActor}
              onChange={(e) => setSelectedActor(e.target.value)}
              className="w-full px-3 py-2 bg-gray-700 text-white rounded"
            >
              <option value="">All Actors</option>
              {actors.map((actor) => (
                <option key={actor.id} value={actor.id}>
                  {actor.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Movies Grid */}
      {loading ? (
        <div className="text-center py-12 text-white">Loading...</div>
      ) : movies.length === 0 ? (
        <div className="text-center py-12 text-gray-400">No movies found</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
}

export default AllMoviesPage;

