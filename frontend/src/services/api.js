import axios from 'axios';

const api = axios.create({
  // Base URL ko hum poora root prefix '/api/ai' tak le jaate hain taaki aage confusion na ho
  baseURL: 'http://localhost:8000/api/ai',
  headers: {
    'Content-Type': 'application/json',
  },
});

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