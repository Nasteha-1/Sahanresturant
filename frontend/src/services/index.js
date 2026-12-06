import api from './api';
import * as local from './localBackend';

// A deployed static build (e.g. Netlify) has no API server, so requests to
// `/api/*` are answered with the SPA `index.html` (HTTP 200, text/html) or fail
// with a network error. In those cases we transparently fall back to bundled
// seed data (reads) and localStorage (orders/contact) so the public site keeps
// working. When a real backend answers with JSON, its response is always used.
const isJsonResponse = (error) => {
  const contentType = error?.response?.headers?.['content-type'] || '';
  return String(contentType).includes('application/json');
};

const isBackendUnavailable = (error) => {
  if (!error) return false;
  // No response (network error / timeout) or a response that did not come from
  // our JSON API (static host HTML, 405 from a static file, gateway errors).
  if (!error.response) return true;
  return !isJsonResponse(error);
};

const withFallback = (remoteCall, localCall, isValid = () => true) => async (...args) => {
  try {
    const response = await remoteCall(...args);
    return isValid(response) ? response : localCall(...args);
  } catch (error) {
    if (isBackendUnavailable(error)) return localCall(...args);
    throw error;
  }
};

const isArrayPayload = (response) => Array.isArray(response?.data?.data);
const hasData = (response) => Boolean(response?.data?.data);
const hasOrder = (response) => Boolean(response?.data?.data?.orderNumber);

const hasUser = (response) => Boolean(response?.data?.data?.user);

export const authApi = {
  register: withFallback(
    (payload) => api.post('/auth/register', payload),
    (payload) => local.register(payload),
    hasUser
  ),
  login: withFallback(
    (payload) => api.post('/auth/login', payload),
    (payload) => local.login(payload),
    hasUser
  ),
  me: withFallback(
    () => api.get('/auth/me'),
    () => local.me(),
    hasUser
  ),
};

export const foodApi = {
  list: withFallback(
    (params) => api.get('/foods', { params }),
    (params) => local.listFoods(params),
    isArrayPayload
  ),
  get: withFallback(
    (id) => api.get(`/foods/${id}`),
    (id) => local.getFood(id),
    hasData
  ),
  create: (payload) => api.post('/foods', payload),
  update: (id, payload) => api.put(`/foods/${id}`, payload),
  setAvailability: (id, available) => api.patch(`/foods/${id}/availability`, { available }),
  remove: (id) => api.delete(`/foods/${id}`),
};

export const categoryApi = {
  list: withFallback(
    () => api.get('/categories'),
    () => local.listCategories(),
    isArrayPayload
  ),
  create: (payload) => api.post('/categories', payload),
  update: (id, payload) => api.put(`/categories/${id}`, payload),
  remove: (id) => api.delete(`/categories/${id}`),
};

export const orderApi = {
  create: async (payload) => {
    // Prefer the serverless order store; cache the result locally so tracking
    // works immediately in this browser even before it propagates.
    try {
      const response = await api.post('/orders', payload);
      if (hasOrder(response)) {
        local.cacheOrder(response.data.data);
        return response;
      }
    } catch (error) {
      if (!isBackendUnavailable(error)) throw error;
    }
    return local.createOrder(payload);
  },
  list: withFallback(
    (params) => api.get('/orders', { params }),
    (params) => local.listOrders(params),
    isArrayPayload
  ),
  get: withFallback(
    (id) => api.get(`/orders/${id}`),
    (id) => local.getOrder(id),
    hasData
  ),
  track: async (params) => {
    // Prefer the serverless order store, but fall back to orders saved locally
    // (e.g. placed before server storage existed, or while offline).
    let remoteError = null;
    try {
      const response = await api.get('/orders/track', { params });
      if (hasOrder(response)) return response;
    } catch (error) {
      const notFound = error?.response?.status === 404 && isJsonResponse(error);
      if (!isBackendUnavailable(error) && !notFound) throw error;
      remoteError = error;
    }
    try {
      return await local.trackOrder(params);
    } catch (localError) {
      if (remoteError?.response?.status === 404) throw remoteError;
      throw localError;
    }
  },
  updateStatus: (id, status) => api.put(`/orders/${id}/status`, { status }),
  cancel: withFallback(
    (id) => api.put(`/orders/${id}/cancel`),
    (id) => local.cancelOrder(id),
    hasOrder
  ),
  myOrders: withFallback(
    () => api.get('/orders/my'),
    () => local.myOrders(),
    isArrayPayload
  ),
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
  submit: withFallback(
    (payload) => api.post('/contact', payload),
    (payload) => local.submitContact(payload),
    (response) => Boolean(response?.data?.success)
  ),
  list: (params) => api.get('/contact', { params }),
  markRead: (id) => api.patch(`/contact/${id}/read`),
};

export const settingsApi = {
  get: withFallback(
    () => api.get('/settings'),
    () => local.getSettings(),
    hasData
  ),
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
