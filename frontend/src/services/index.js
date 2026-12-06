import api from './api';

export const authApi = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  me: () => api.get('/auth/me'),
};

export const foodApi = {
  list: (params) => api.get('/foods', { params }),
  get: (id) => api.get(`/foods/${id}`),
  create: (payload) => api.post('/foods', payload),
  update: (id, payload) => api.put(`/foods/${id}`, payload),
  setAvailability: (id, available) => api.patch(`/foods/${id}/availability`, { available }),
  remove: (id) => api.delete(`/foods/${id}`),
};

export const categoryApi = {
  list: () => api.get('/categories'),
  create: (payload) => api.post('/categories', payload),
  update: (id, payload) => api.put(`/categories/${id}`, payload),
  remove: (id) => api.delete(`/categories/${id}`),
};

export const orderApi = {
  create: (payload) => api.post('/orders', payload),
  list: (params) => api.get('/orders', { params }),
  get: (id) => api.get(`/orders/${id}`),
  track: (params) => api.get('/orders/track', { params }),
  updateStatus: (id, status) => api.put(`/orders/${id}/status`, { status }),
  cancel: (id) => api.put(`/orders/${id}/cancel`),
  myOrders: () => api.get('/orders/my'),
};

export const customerApi = {
  list: (params) => api.get('/customers', { params }),
  get: (id) => api.get(`/customers/${id}`),
};

export const dashboardApi = {
  stats: () => api.get('/dashboard/stats'),
  sales: () => api.get('/dashboard/sales'),
};

export const contactApi = {
  submit: (payload) => api.post('/contact', payload),
  list: (params) => api.get('/contact', { params }),
  markRead: (id) => api.patch(`/contact/${id}/read`),
};

export const settingsApi = {
  get: () => api.get('/settings'),
  update: (payload) => api.put('/settings', payload),
};

export const uploadApi = {
  image: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return api.post('/uploads', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};
