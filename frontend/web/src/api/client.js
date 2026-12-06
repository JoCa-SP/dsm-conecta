import axios from 'axios';

export function getWebSocketUrl(
  baseUrl = import.meta.env.VITE_API_URL,
  pageOrigin = window.location.origin,
) {
  const apiUrl = new URL(baseUrl || pageOrigin, pageOrigin);
  const protocol = apiUrl.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${apiUrl.host}/ws`;
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adicionar token JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
