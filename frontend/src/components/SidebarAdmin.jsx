import { useState } from 'react';

function SidebarAdmin({ onSelect }) {
  const [active, setActive] = useState('movies');

  const handleSelect = (section) => {
    setActive(section);
    if (onSelect) onSelect(section);
  };

  return (
    <aside className="w-64 bg-gray-800 min-h-screen p-4">
      <h2 className="text-xl font-bold mb-4 text-white">Admin Panel</h2>
      <nav className="space-y-2">
        <button
          onClick={() => handleSelect('movies')}
          className={`w-full text-left px-4 py-2 rounded ${
            active === 'movies' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'
          }`}
        >
          Movies
        </button>
        <button
          onClick={() => handleSelect('actors')}
          className={`w-full text-left px-4 py-2 rounded ${
            active === 'actors' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'
          }`}
        >
          Actors
        </button>
        <button
          onClick={() => handleSelect('tags')}
          className={`w-full text-left px-4 py-2 rounded ${
            active === 'tags' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'
          }`}
        >
          Tags
        </button>
      </nav>
    </aside>
  );
}

export default SidebarAdmin;

