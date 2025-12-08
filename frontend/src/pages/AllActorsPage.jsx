import { useEffect, useState } from 'react';
import { actorApi } from '../api/actorApi';
import ActorCard from '../components/ActorCard';

function AllActorsPage() {
  const [actors, setActors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchActors() {
      try {
        setLoading(true);
        const data = await actorApi.getAll();
        setActors(data);
      } catch (error) {
        console.error('Error fetching actors:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchActors();
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-6">All Actors</h1>

      {loading ? (
        <div className="text-center py-12 text-white">Loading...</div>
      ) : actors.length === 0 ? (
        <div className="text-center py-12 text-gray-400">No actors found</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {actors.map((actor) => (
            <ActorCard key={actor.id} actor={actor} />
          ))}
        </div>
      )}
    </div>
  );
}

export default AllActorsPage;

