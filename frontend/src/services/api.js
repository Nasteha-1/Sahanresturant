import axios from 'axios';

export const TOKEN_KEY = 'sahan_token';
export const USER_KEY = 'sahan_user';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const extractError = (error) => {
  if (error?.response?.data) {
    const { message, details } = error.response.data;
    const firstDetail = Array.isArray(details) && details.length ? details[0].message : null;
    return firstDetail || message || 'Something went wrong';
  }
  if (error?.code === 'ECONNABORTED') return 'The request timed out. Please try again.';
  if (error?.message === 'Network Error') {
    return 'Cannot reach the server. Please check your connection or that the API is running.';
  }
  return error?.message || 'Something went wrong';
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      // Token expired or invalid - clean up stale session.
      if (localStorage.getItem(TOKEN_KEY)) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        window.dispatchEvent(new Event('sahan:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export default api;
