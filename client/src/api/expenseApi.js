import api from './api';

export const expenseApi = {
  async addExpense(expenseData) {
    const response = await api.post('/api/expenses', expenseData);
    return response.data;
  },

  async getExpenses(params = {}) {
    const response = await api.get('/api/expenses', { params });
    return response.data;
  },

  async getExpense(id) {
    const response = await api.get(`/api/expenses/${id}`);
    return response.data;
  },

  async updateExpense(id, expenseData) {
    const response = await api.put(`/api/expenses/${id}`, expenseData);
    return response.data;
  },

  async deleteExpense(id) {
    const response = await api.delete(`/api/expenses/${id}`);
    return response.data;
  },

  async getSummary(month, year) {
    const response = await api.get('/api/expenses/summary', {
      params: { month, year }
    });
    return response.data;
  },

  async getByCategory(month, year) {
    const response = await api.get('/api/expenses/by-category', {
      params: { month, year }
    });
    return response.data;
  },

  async getCashflow(month, year) {
    const response = await api.get('/api/cashflow/monthly', {
      params: { month, year }
    });
    return response.data;
  },

  async getBudgetAnalysis(month, year) {
    const response = await api.get('/api/cashflow/budget-analysis', {
      params: { month, year }
    });
    return response.data;
  },

  async getAlerts(month, year) {
    const response = await api.get('/api/cashflow/alerts', {
      params: { month, year }
    });
    return response.data;
  },

  async getTrends(months = 6) {
    const response = await api.get('/api/cashflow/trends', {
      params: { months }
    });
    return response.data;
  }
};
