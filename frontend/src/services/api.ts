import axios from 'axios';

// Dynamic API URL - uses environment variable or defaults to localhost
// In development, Vite proxy handles /api requests
// In production, use full backend URL
const getApiUrl = () => {
  // Check if we have environment variable
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  
  // In development, use proxy (relative URL)
  if (import.meta.env.DEV) {
    return '';
  }
  
  // Default fallback
  return 'http://localhost:8000';
};

const API_URL = getApiUrl();
const BASE_URL = API_URL ? `${API_URL}/api/v1` : '/api/v1';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds timeout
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

// Handle token expiration and connection errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle authentication errors
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    
    // Handle connection errors
    if (!error.response) {
      console.error('Network error - Backend may not be running:', error.message);
      // You could show a toast notification here
    }
    
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (username: string, password: string) =>
    api.post('/auth/login', new URLSearchParams({ username, password }), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    }),
  register: (data: any) => api.post('/auth/register', data),
  getCurrentUser: () => api.get('/auth/me'),
};

// Oceanographic API
export const oceanographicAPI = {
  getAll: (params?: any) => api.get('/oceanographic/', { params }),
  getById: (id: number) => api.get(`/oceanographic/${id}`),
  create: (data: any) => api.post('/oceanographic/', data),
  update: (id: number, data: any) => api.put(`/oceanographic/${id}`, data),
  delete: (id: number) => api.delete(`/oceanographic/${id}`),
  uploadCSV: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/oceanographic/upload-csv', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// Fisheries API
export const fisheriesAPI = {
  getAll: (params?: any) => api.get('/fisheries/', { params }),
  getById: (id: number) => api.get(`/fisheries/${id}`),
  getSpecies: () => api.get('/fisheries/species'),
  create: (data: any) => api.post('/fisheries/', data),
  update: (id: number, data: any) => api.put(`/fisheries/${id}`, data),
  delete: (id: number) => api.delete(`/fisheries/${id}`),
  uploadCSV: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/fisheries/upload-csv', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// Taxonomy API
export const taxonomyAPI = {
  getAll: (params?: any) => api.get('/taxonomy/', { params }),
  getById: (id: number) => api.get(`/taxonomy/${id}`),
  create: (data: any) => api.post('/taxonomy/', data),
  update: (id: number, data: any) => api.put(`/taxonomy/${id}`, data),
  delete: (id: number) => api.delete(`/taxonomy/${id}`),
  uploadJSON: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/taxonomy/upload-json', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// Otolith API
export const otolithAPI = {
  getAll: (params?: any) => api.get('/otolith/', { params }),
  getById: (id: number) => api.get(`/otolith/${id}`),
  getImage: (id: number) => api.get(`/otolith/${id}/image`, { responseType: 'blob' }),
  upload: (specimenId: string, file: File, speciesName?: string) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/otolith/upload', formData, {
      params: { specimen_id: specimenId, species_name: speciesName },
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  delete: (id: number) => api.delete(`/otolith/${id}`),
};

// eDNA API
export const ednaAPI = {
  getAll: (params?: any) => api.get('/edna/', { params }),
  getById: (id: number) => api.get(`/edna/${id}`),
  create: (data: any) => api.post('/edna/', data),
  updateDetectedSpecies: (id: number, species: any[]) =>
    api.put(`/edna/${id}/detected-species`, species),
  uploadSequence: (sampleId: string, file: File, data?: any) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('sample_id', sampleId);
    // Only append if values exist and are not empty
    if (data?.station_id && data.station_id.toString().trim()) {
      formData.append('station_id', data.station_id.toString().trim());
    }
    if (data?.latitude !== undefined && data.latitude !== null && data.latitude !== '') {
      formData.append('latitude', data.latitude.toString());
    }
    if (data?.longitude !== undefined && data.longitude !== null && data.longitude !== '') {
      formData.append('longitude', data.longitude.toString());
    }
    return api.post('/edna/upload-sequence', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  delete: (id: number) => api.delete(`/edna/${id}`),
};

// Analytics API
export const analyticsAPI = {
  getCorrelation: (params?: any) => api.get('/analytics/correlation', { params }),
  getClustering: (params?: any) => api.get('/analytics/clustering', { params }),
  getBiodiversityRisk: (params: any) => api.get('/analytics/biodiversity-risk', { params }),
};

export default api;

