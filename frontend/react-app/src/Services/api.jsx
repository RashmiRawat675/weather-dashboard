import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://weather-dashboard-vpli.onrender.com',
  timeout: 10000,
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  sendOTP:   (data) => API.post('/auth/send-otp', data),
  verifyOTP: (data) => API.post('/auth/verify-otp', data),
  register:  (data) => API.post('/auth/register', data),
  login:     (data) => API.post('/auth/login', data),
  getMe:     ()     => API.get('/auth/me'),
};

export const cityAPI = {
  getCities:      ()     => API.get('/cities'),
  addCity:        (data) => API.post('/cities', data),
  getWeather:     (id)   => API.get(`/cities/${id}/weather`),
  toggleFavorite: (id)   => API.patch(`/cities/${id}/favorite`),
  deleteCity:     (id)   => API.delete(`/cities/${id}`),
};

export default API;
