import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: BASE, timeout: 10000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cg_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('cg_token');
      localStorage.removeItem('cg_user');
      window.location.href = '/login';
    }
    return Promise.reject(err.response?.data || err);
  }
);

export const authAPI = {
  login: (d) => api.post('/auth/login', d),
  register: (d) => api.post('/auth/register', d),
  me: () => api.get('/auth/me'),
  demoLogin: (role) => api.post('/auth/demo-login', { role }),
};

export const incidentAPI = {
  list: (params) => api.get('/incidents', { params }),
  get: (id) => api.get(`/incidents/${id}`),
  create: (d) => api.post('/incidents', d),
  updateStatus: (id, status, notes) => api.patch(`/incidents/${id}/status`, { status, notes }),
  trigger: (d) => api.post('/incidents/trigger', d),
};

export const alertAPI = {
  list: (params) => api.get('/alerts', { params }),
  create: (d) => api.post('/alerts', d),
  dismiss: (id) => api.patch(`/alerts/${id}/dismiss`),
};

export const responderAPI = {
  list: (params) => api.get('/responders', { params }),
  create: (d) => api.post('/responders', d),
  updateStatus: (id, d) => api.patch(`/responders/${id}/status`, d),
  getAssignments: (params) => api.get('/responders/assignments', { params }),
  acceptAssignment: (id) => api.patch(`/responders/assignments/${id}/accept`),
};

export const venueAPI = {
  list: () => api.get('/venues'),
  get: (id) => api.get(`/venues/${id}`),
  create: (d) => api.post('/venues', d),
  updateOccupancy: (id, n) => api.patch(`/venues/${id}/occupancy`, { currentOccupancy: n }),
};

export const sensorAPI = {
  list: (params) => api.get('/sensors', { params }),
  create: (d) => api.post('/sensors', d),
  sendReading: (d) => api.post('/sensors/reading', d),
};

export const messageAPI = {
  list: (params) => api.get('/messages', { params }),
  send: (d) => api.post('/messages', d),
};

export const analyticsAPI = {
  summary: (params) => api.get('/analytics/summary', { params }),
  trends: (params) => api.get('/analytics/trends', { params }),
  responderStats: () => api.get('/analytics/responder-stats'),
  heatmap: () => api.get('/analytics/heatmap'),
};

export default api;
