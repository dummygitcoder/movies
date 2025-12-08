import api from './api';

export const actorApi = {
  getAll: () => api.get('/actors'),

  getById: (id) => api.get(`/actors/${id}`),

  create: (data) => api.post('/actors', data),

  update: (id, data) => api.put(`/actors/${id}`, data),

  delete: (id) => api.delete(`/actors/${id}`),
};

