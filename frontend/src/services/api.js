import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (name, email, password, role) => 
    api.post('/auth/register', { name, email, password, role }),
};

export const sessionsService = {
  getAll: () => api.get('/sessions'),
  getFiltered: (filters) => api.get('/sessions/filter', { params: filters }),
  getLive: () => api.get('/sessions/live'),
};

export const checkinService = {
  generateQR: () => api.post('/checkin/qr'),
  validateQR: (qrData) => api.post('/checkin/validate', { qr_data: qrData }),
  generateBadge: (userId) => 
    api.get(`/checkin/badge/${userId}`, { responseType: 'blob' }),
};

export const mapService = {
  getMap: () => api.get('/map'),
};

export const networkingService = {
  getRecommendations: () => api.get('/networking/recommendations'),
  getUserProfile: (userId) => api.get(`/networking/user/${userId}`),
  connect: (targetId) => api.post(`/networking/connect/${targetId}`),
  updateInterests: (interests) => api.put('/networking/interests', { interests }),
  respondToRequest: (connectionId, action) => api.put(`/networking/connection/${connectionId}/respond`, { action }),
  getConnections: () => api.get('/networking/connections'),
  getPendingRequests: () => api.get('/networking/pending-requests'),
  sendMessage: (recipientId, message) => api.post('/networking/message', { recipientId, message }),
  getMessages: (userId) => api.get(`/networking/messages/${userId}`),
};

export const feedbackService = {
  submit: (sessionId, rating, comment) => 
    api.post('/feedback', { session_id: sessionId, rating, comment }),
  getBySession: (sessionId) => api.get(`/feedback/session/${sessionId}`),
};

export const materialsService = {
  getAll: () => api.get('/materials'),
  getBySession: (sessionId) => api.get(`/materials/session/${sessionId}`),
};

export const adminService = {
  getStats: () => api.get('/admin/stats'),
};

export const sessionAdminService = {
  create: (data) => api.post('/sessions', data),
  update: (id, data) => api.put(`/sessions/${id}`, data),
  delete: (id) => api.delete(`/sessions/${id}`),
};

export const reportsService = {
  getOverview: () => api.get('/reports/overview'),
  getSessions: (filters = {}) => api.get('/reports/sessions', { params: filters }),
  getAnalytics: (filters = {}) => api.get('/reports/analytics', { params: filters }),
  downloadReport: (format) => api.get(`/reports/download?format=${format}`, { responseType: 'blob' }),
};

export const notificationsService = {
  getAll: () => api.get('/notifications'),
  getByUser: (userId) => api.get(`/notifications/user/${userId}`),
  send: (data) => api.post('/notifications/send', data),
};

export default api;

