import { Link } from 'react-router-dom';

function ActorCard({ actor }) {
  const profileUrl = actor.profile_pic 
    ? (actor.profile_pic.startsWith('http') 
        ? actor.profile_pic 
        : `http://localhost:3001/movies/${actor.profile_pic.replace(/^F:\//, '').replace(/\\/g, '/')}`)
    : null;

  return (
    <Link to={`/actor/${actor.id}`} className="block">
      <div className="bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-700 transition text-center">
        {profileUrl && (
          <div className="aspect-square bg-gray-900">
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
        <div className="p-4">
          <h3 className="text-lg font-semibold text-white mb-2">{actor.name}</h3>
          {actor.views !== undefined && (
            <p className="text-sm text-gray-400">{actor.views} views</p>
          )}
        </div>
      </div>
    </Link>
  );
}

export default ActorCard;

