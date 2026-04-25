import api from './api';

// TODO: Backend developer — implement these endpoints
export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
  logout: () => api.post('/auth/logout'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  googleAuth: () => { window.location.href = `${import.meta.env.VITE_API_URL}/auth/google`; },
};
