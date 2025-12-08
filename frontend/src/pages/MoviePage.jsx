import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { movieApi } from '../api/movieApi';
import VideoPlayer from '../components/VideoPlayer';
import TagBadge from '../components/TagBadge';
import ActorCard from '../components/ActorCard';
import ScreencapGrid from '../components/ScreencapGrid';

function MoviePage() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchMovie() {
      try {
        setLoading(true);
        const data = await movieApi.getById(id);
        setMovie(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchMovie();
  }, [id]);

  if (loading) {
    return <div className="text-center py-12 text-white">Loading...</div>;
  }

  if (error || !movie) {
    return <div className="text-center py-12 text-red-500">Error: {error || 'Movie not found'}</div>;
  }

  const videoUrl = movie.video_path 
    ? (movie.video_path.startsWith('http') 
        ? movie.video_path 
        : `http://localhost:3001/movies/${movie.video_path.replace(/^F:\//, '').replace(/\\/g, '/')}`)
    : null;

  const coverUrl = movie.cover_path 
    ? (movie.cover_path.startsWith('http') 
        ? movie.cover_path 
        : `http://localhost:3001/movies/${movie.cover_path.replace(/^F:\//, '').replace(/\\/g, '/')}`)
    : null;

  const screencaps = movie.screencaps || [];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-4xl font-bold text-white mb-2">{movie.name}</h1>
        <div className="flex gap-4 text-gray-400 mb-4">
          {movie.year && <span>Year: {movie.year}</span>}
          {movie.duration && <span>Duration: {movie.duration} min</span>}
          {movie.views !== undefined && <span>Views: {movie.views}</span>}
          {movie.is_360 && <span className="text-blue-400">360° Video</span>}
        </div>
      </div>

      {videoUrl && (
        <div className="mb-8">
          <VideoPlayer src={videoUrl} is360={movie.is_360 === 1} />
        </div>
      )}

      {movie.tags && movie.tags.length > 0 && (
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-white mb-3">Tags</h2>
          <div className="flex flex-wrap gap-2">
            {movie.tags.map((tag) => (
              <TagBadge key={tag.id} tag={tag} />
            ))}
          </div>
        </div>
      )}

      {movie.actors && movie.actors.length > 0 && (
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-white mb-3">Actors</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {movie.actors.map((actor) => (
              <ActorCard key={actor.id} actor={actor} />
            ))}
          </div>
        </div>
      )}

      {screencaps.length > 0 && (
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-white mb-3">Screencaps</h2>
          <ScreencapGrid screencaps={screencaps} />
        </div>
      )}
    </div>
  );
}

export default MoviePage;

