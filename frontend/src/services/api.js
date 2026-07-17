import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api/ai',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Sync Bearer tokens to outbound requests
api.interceptors.request.use(
  (config) => {
    const savedToken = localStorage.getItem('token');
    if (savedToken && savedToken !== 'undefined' && savedToken !== 'null') {
      config.headers['Authorization'] = `Bearer ${savedToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercept unauthorized requests and reload authentication session
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      window.location.reload();
    }
    return Promise.reject(error);
  }
);

export const aiService = {
  // 1. Natural Language input parser
  parseText: async (text) => {
    // Ab direct endpoint ka naam likho bina leading slash ke
    const response = await api.post('parse-text', { text });
    return response.data;
  },

  // 2. Receipt image file processing
  scanReceipt: async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    // Direct endpoint ka naam bina leading slash ke
    const response = await api.post('scan-receipt', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

export default api;