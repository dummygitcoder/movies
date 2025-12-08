import api from './api';

export const tagApi = {
  getAll: () => api.get('/tags'),

  create: (data) => api.post('/tags', data),

  delete: (id) => api.delete(`/tags/${id}`),
};

