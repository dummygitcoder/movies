import { useEffect, useState } from 'react';
import { movieApi } from '../api/movieApi';
import { actorApi } from '../api/actorApi';
import { tagApi } from '../api/tagApi';
import SidebarAdmin from '../components/SidebarAdmin';
import MovieCard from '../components/MovieCard';
import ActorCard from '../components/ActorCard';
import TagBadge from '../components/TagBadge';

function AdminDashboard() {
  const [activeSection, setActiveSection] = useState('movies');
  const [movies, setMovies] = useState([]);
  const [actors, setActors] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({});
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    fetchData();
  }, [activeSection]);

  async function fetchData() {
    try {
      setLoading(true);
      if (activeSection === 'movies') {
        const data = await movieApi.getAll();
        setMovies(data);
      } else if (activeSection === 'actors') {
        const data = await actorApi.getAll();
        setActors(data);
      } else if (activeSection === 'tags') {
        const data = await tagApi.getAll();
        setTags(data);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }

  const handleEdit = (item) => {
    setEditing(item.id);
    setFormData(item);
    setError(null);
    setSuccess(null);
  };

  const handleCancel = () => {
    setEditing(null);
    setFormData({});
    setError(null);
    setSuccess(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    try {
      if (activeSection === 'movies') {
        if (editing) {
          await movieApi.update(editing, formData);
          setSuccess('Movie updated successfully');
        } else {
          await movieApi.create(formData);
          setSuccess('Movie created successfully');
        }
      } else if (activeSection === 'actors') {
        if (editing) {
          await actorApi.update(editing, formData);
          setSuccess('Actor updated successfully');
        } else {
          await actorApi.create(formData);
          setSuccess('Actor created successfully');
        }
      } else if (activeSection === 'tags') {
        if (editing) {
          setError('Tags cannot be edited, only created or deleted');
          return;
        } else {
          await tagApi.create(formData);
          setSuccess('Tag created successfully');
        }
      }

      setEditing(null);
      setFormData({});
      await fetchData();
    } catch (error) {
      setError(error.message || 'An error occurred');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) {
      return;
    }

    try {
      if (activeSection === 'movies') {
        await movieApi.delete(id);
      } else if (activeSection === 'actors') {
        await actorApi.delete(id);
      } else if (activeSection === 'tags') {
        await tagApi.delete(id);
      }
      setSuccess('Item deleted successfully');
      await fetchData();
    } catch (error) {
      setError(error.message || 'An error occurred');
    }
  };

  const handleFileInput = (field, e) => {
    const file = e.target.files[0];
    if (file) {
      // Store the file path (for Windows absolute paths, use the file path directly)
      // In a real app, you might want to upload the file first
      // For now, we'll use the file name or path
      setFormData({ ...formData, [field]: file.name });
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-900">
      <SidebarAdmin onSelect={setActiveSection} />

      <div className="flex-1 p-8">
        <h1 className="text-3xl font-bold text-white mb-6 capitalize">
          {activeSection} Management
        </h1>

        {error && (
          <div className="mb-4 p-4 bg-red-600 text-white rounded">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-4 bg-green-600 text-white rounded">
            {success}
          </div>
        )}

        {/* Form */}
        <div className="bg-gray-800 p-6 rounded-lg mb-6">
          <h2 className="text-xl font-semibold text-white mb-4">
            {editing ? 'Edit' : 'Create'} {activeSection.slice(0, -1)}
          </h2>
          <form onSubmit={handleSubmit}>
            {activeSection === 'movies' && (
              <>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Name
                  </label>
                  <input
                    type="text"
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 text-white rounded"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Video Path (Windows absolute path or relative)
                  </label>
                  <input
                    type="text"
                    value={formData.video_path || ''}
                    onChange={(e) => setFormData({ ...formData, video_path: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 text-white rounded"
                    placeholder="F:/Movies/MovieName/video.mp4"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Cover Path
                  </label>
                  <input
                    type="text"
                    value={formData.cover_path || ''}
                    onChange={(e) => setFormData({ ...formData, cover_path: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 text-white rounded"
                    placeholder="F:/Movies/MovieName/cover.jpg"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Screencaps ZIP Path
                  </label>
                  <input
                    type="text"
                    value={formData.screencaps_zip_path || ''}
                    onChange={(e) => setFormData({ ...formData, screencaps_zip_path: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 text-white rounded"
                    placeholder="F:/Movies/MovieName/screencaps.zip"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Duration (minutes)
                    </label>
                    <input
                      type="number"
                      value={formData.duration || ''}
                      onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) || null })}
                      className="w-full px-3 py-2 bg-gray-700 text-white rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Year
                    </label>
                    <input
                      type="number"
                      value={formData.year || ''}
                      onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) || null })}
                      className="w-full px-3 py-2 bg-gray-700 text-white rounded"
                    />
                  </div>
                </div>
                <div className="mb-4">
                  <label className="flex items-center text-gray-300">
                    <input
                      type="checkbox"
                      checked={formData.is_360 || false}
                      onChange={(e) => setFormData({ ...formData, is_360: e.target.checked })}
                      className="mr-2"
                    />
                    360° Video
                  </label>
                </div>
              </>
            )}

            {activeSection === 'actors' && (
              <>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Name
                  </label>
                  <input
                    type="text"
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 text-white rounded"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Profile Picture Path
                  </label>
                  <input
                    type="text"
                    value={formData.profile_pic || ''}
                    onChange={(e) => setFormData({ ...formData, profile_pic: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 text-white rounded"
                    placeholder="F:/Movies/Actors/actor_profile.jpg"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Cover Picture Path
                  </label>
                  <input
                    type="text"
                    value={formData.cover_pic || ''}
                    onChange={(e) => setFormData({ ...formData, cover_pic: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 text-white rounded"
                    placeholder="F:/Movies/Actors/actor_cover.jpg"
                  />
                </div>
              </>
            )}

            {activeSection === 'tags' && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Name
                </label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 text-white rounded"
                  required
                />
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                {editing ? 'Update' : 'Create'}
              </button>
              {editing && (
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* List */}
        <div>
          <h2 className="text-2xl font-semibold text-white mb-4">
            All {activeSection}
          </h2>
          {loading ? (
            <div className="text-center py-12 text-white">Loading...</div>
          ) : (
            <>
              {activeSection === 'movies' && (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {movies.map((movie) => (
                    <div key={movie.id} className="relative">
                      <MovieCard movie={movie} />
                      <div className="mt-2 flex gap-2">
                        <button
                          onClick={() => handleEdit(movie)}
                          className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(movie.id)}
                          className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeSection === 'actors' && (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {actors.map((actor) => (
                    <div key={actor.id} className="relative">
                      <ActorCard actor={actor} />
                      <div className="mt-2 flex gap-2">
                        <button
                          onClick={() => handleEdit(actor)}
                          className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(actor.id)}
                          className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeSection === 'tags' && (
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <div key={tag.id} className="relative">
                      <TagBadge tag={tag} />
                      <button
                        onClick={() => handleDelete(tag.id)}
                        className="ml-2 px-2 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;

