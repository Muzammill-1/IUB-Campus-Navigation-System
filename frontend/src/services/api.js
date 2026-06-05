import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor – attach access token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor – auto refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        try {
          const res = await axios.post(`${API_URL}/token/refresh/`, { refresh: refreshToken });
          localStorage.setItem('access_token', res.data.access);
          originalRequest.headers.Authorization = `Bearer ${res.data.access}`;
          return api(originalRequest);
        // eslint-disable-next-line no-unused-vars
        } catch (refreshError) {
          localStorage.clear();
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (username, password) => api.post('/auth/login/', { username, password }),
  register: (username, email, password) => api.post('/auth/register/', { username, email, password }),
  getProfile: () => api.get('/auth/profile/'),
};

export const locationsAPI = {
  getAll: (params) => api.get('/locations/', { params }),
  getById: (id) => api.get(`/locations/${id}/`),
};

export const pathsAPI = {
  getAllNodes: () => api.get('/path-nodes/'),
  getAllEdges: () => api.get('/path-edges/'),
  calculateRoute: (startId, endId) =>
    api.post('/calculate-route/', { start_location_id: startId, end_location_id: endId }),
};

export const savedRoutesAPI = {
  getAll: () => api.get('/saved-routes/'),
  create: (data) => api.post('/saved-routes/', data),
};

export default api;