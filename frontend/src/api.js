import axios from 'axios';

const API = axios.create({
  // Tries to look for a cloud variable first, defaults to local during dev
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1',
});

// Automatically inject JWT token if it exists in browser memory
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;