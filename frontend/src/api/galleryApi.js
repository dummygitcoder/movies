import api from './api';

export const galleryApi = {
  getAll: (sort = 'newest') => api.get(`/gallery?sort=${sort}`),
};

