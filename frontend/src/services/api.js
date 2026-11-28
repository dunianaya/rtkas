import axios from 'axios';

const apiBaseURL =
  typeof window !== 'undefined' && window.location.pathname.startsWith('/rtkas')
    ? '/rtkas/api'
    : '/api';

const api = axios.create({
  baseURL: apiBaseURL,
});

// Otomatis pasang Bearer Token jika tersimpan di localStorage
api.interceptors.request.use(
  (config) => {
    const user = localStorage.getItem('simrt_user');
    if (user) {
      const parsed = JSON.parse(user);
      if (parsed.token) {
        config.headers.Authorization = `Bearer ${parsed.token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
