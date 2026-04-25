import api from './api';

// TODO: Backend developer — implement these endpoints
export const reportService = {
  getInsights: (period) => api.get(`/reports/insights?period=${period}`),
  getPredictions: (period) => api.get(`/reports/predictions?period=${period}`),
  exportReport: (type) => api.get(`/reports/export?type=${type}`),
  uploadExcel: (file) => { /* multipart form upload */ },
};

export const paymentService = {
  getSavedCards: () => api.get('/payments/cards'),
  addCard: (cardData) => api.post('/payments/cards', cardData),
  deleteCard: (cardId) => api.post(`/payments/cards/${cardId}/delete`),
  setDefault: (cardId) => api.post(`/payments/cards/${cardId}/default`),
};

export const supportService = {
  getTickets: () => api.get('/support/tickets'),
  createTicket: (data) => api.post('/support/tickets', data),
  getMessages: (ticketId) => api.get(`/support/tickets/${ticketId}/messages`),
  sendMessage: (ticketId, message) => api.post(`/support/tickets/${ticketId}/messages`, { message }),
};
