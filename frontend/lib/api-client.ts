import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('supabase_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized
      localStorage.removeItem('supabase_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API functions
export const auth = {
  verify: (token: string) => apiClient.post('/auth/verify', { token }),
  me: () => apiClient.get('/auth/me'),
  logout: () => apiClient.post('/auth/logout'),
};

export const files = {
  getAll: (params?: any) => apiClient.get('/files', { params }),
  getOne: (id: string) => apiClient.get(`/files/${id}`),
  delete: (id: string) => apiClient.delete(`/files/${id}`),
};

export const upload = {
  files: (formData: FormData) =>
    apiClient.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  url: (url: string) => apiClient.post('/upload/url', { url }),
};

export const tasks = {
  getAll: (params?: any) => apiClient.get('/tasks', { params }),
  getStatus: () => apiClient.get('/tasks/status'),
  getOne: (id: string) => apiClient.get(`/tasks/${id}`),
};

export const ai = {
  prefill: (fileIds: string[]) => apiClient.post('/ai/prefill', { fileIds }),
  index: (fileIds: string[]) => apiClient.post('/ai/index', { fileIds }),
  describe: (fileId: string) => apiClient.get(`/ai/describe/${fileId}`),
};
