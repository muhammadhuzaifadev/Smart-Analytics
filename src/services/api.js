// ============================================================
// API CONFIGURATION — Backend Developer will fill this in
// ============================================================
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = {
  get: async (endpoint) => {
    // TODO: Replace with actual fetch/axios call
    const res = await fetch(`${BASE_URL}${endpoint}`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    });
    return res.json();
  },
  post: async (endpoint, body) => {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify(body)
    });
    return res.json();
  },
};

export default api;
