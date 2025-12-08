import api from './api';

export const movieApi = {
  getAll: (options = {}) => {
    const params = new URLSearchParams();
    if (options.sort) params.append('sort', options.sort);
    if (options.tag) params.append('tag', options.tag);
    if (options.actor) params.append('actor', options.actor);
    const query = params.toString();
    return api.get(`/movies${query ? `?${query}` : ''}`);
  },

  getById: (id) => api.get(`/movies/${id}`),

  create: (data) => api.post('/movies', data),

  update: (id, data) => api.put(`/movies/${id}`, data),

  delete: (id) => api.delete(`/movies/${id}`),

  addActor: (movieId, actorId) => api.post(`/movies/${movieId}/actors/${actorId}`),

  removeActor: (movieId, actorId) => api.delete(`/movies/${movieId}/actors/${actorId}`),

  addTag: (movieId, tagId) => api.post(`/movies/${movieId}/tags/${tagId}`),

  removeTag: (movieId, tagId) => api.delete(`/movies/${movieId}/tags/${tagId}`),

  getScreencapUrl: (movieId, imageName) => 
    `${import.meta.env.VITE_API_BASE || 'http://localhost:3001/api'}/movies/${movieId}/screencap/${encodeURIComponent(imageName)}`,
};

