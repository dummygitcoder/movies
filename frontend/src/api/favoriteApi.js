import api from './api';

export const favoriteApi = {
  getFavoriteMovies: () => api.get('/favorites/movies'),
  addFavoriteMovie: (id) => api.post(`/favorites/movies/${id}`),
  removeFavoriteMovie: (id) => api.delete(`/favorites/movies/${id}`),
  isFavoriteMovie: (id) => api.get(`/favorites/movies/${id}`),

  getFavoriteActors: () => api.get('/favorites/actors'),
  addFavoriteActor: (id) => api.post(`/favorites/actors/${id}`),
  removeFavoriteActor: (id) => api.delete(`/favorites/actors/${id}`),
  isFavoriteActor: (id) => api.get(`/favorites/actors/${id}`),
};

