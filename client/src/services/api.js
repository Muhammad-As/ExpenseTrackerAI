import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  register: (name, email, password, monthlyBudget, currency) =>
    API.post('/auth/register', { name, email, password, monthlyBudget, currency }),
  login: (email, password) => API.post('/auth/login', { email, password }),
  getProfile: () => API.get('/auth/me'),
  updateProfile: (data) => API.put('/auth/profile', data),
};

export const expenseService = {
  getExpenses: (month, year, category) =>
    API.get('/expenses', { params: { month, year, category } }),
  getExpenseById: (id) => API.get(`/expenses/${id}`),
  createExpense: (data) => API.post('/expenses', data),
  updateExpense: (id, data) => API.put(`/expenses/${id}`, data),
  deleteExpense: (id) => API.delete(`/expenses/${id}`),
};

export const analyticsService = {
  getMonthlyAnalytics: (month, year) =>
    API.get('/analytics/monthly', { params: { month, year } }),
  getYearlyAnalytics: (year) => API.get('/analytics/yearly', { params: { year } }),
  getCategoryAnalytics: (category, month, year) =>
    API.get(`/analytics/category/${category}`, { params: { month, year } }),
};

export const aiService = {
  getSpendingSummary: () => API.get('/ai/spending-summary'),
  getSuggestions: () => API.get('/ai/suggestions'),
  getPredictions: () => API.get('/ai/predictions'),
  checkAlerts: () => API.post('/ai/check-alerts'),
};

export const budgetService = {
  getMonthlyBudget: (month, year) =>
    API.get('/budget/monthly', { params: { month, year } }),
  updateBudget: (id, data) => API.put(`/budget/${id}`, data),
};

export default API;
