import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  withCredentials: true, // Send cookies with requests
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token from localStorage as fallback
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('token');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/api/v1/auth/register', data),
  login: (data) => api.post('/api/v1/auth/login', data),
  logout: () => api.post('/api/v1/auth/logout'),
  getMe: () => api.get('/api/v1/auth/me'),
};

// User APIs
export const userAPI = {
  getUsers: (params) => api.get('/api/v1/users', { params }),
  getUser: (id) => api.get(`/api/v1/users/${id}`),
};

// Project APIs
export const projectAPI = {
  getProjects: () => api.get('/api/v1/projects'),
  createProject: (data) => api.post('/api/v1/projects', data),
  getProject: (id) => api.get(`/api/v1/projects/${id}`),
  updateProject: (id, data) => api.put(`/api/v1/projects/${id}`, data),
  deleteProject: (id) => api.delete(`/api/v1/projects/${id}`),
};

// Task APIs
export const taskAPI = {
  getTasks: (projectId, params) =>
    api.get(`/api/v1/projects/${projectId}/tasks`, { params }),
  createTask: (projectId, data) =>
    api.post(`/api/v1/projects/${projectId}/tasks`, data),
  getTask: (id) => api.get(`/api/v1/tasks/${id}`),
  updateTask: (id, data) => api.put(`/api/v1/tasks/${id}`, data),
  deleteTask: (id) => api.delete(`/api/v1/tasks/${id}`),
  addComment: (id, data) => api.post(`/api/v1/tasks/${id}/comments`, data),
  uploadAttachment: (id, formData) =>
    api.post(`/api/v1/tasks/${id}/attachments`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

export default api;
