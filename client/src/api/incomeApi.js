import api from './api';

export const incomeApi = {
  async addIncome(incomeData) {
    const response = await api.post('/api/income', incomeData);
    return response.data;
  },

  async getIncomes(params = {}) {
    const response = await api.get('/api/income', { params });
    return response.data;
  },

  async getIncome(id) {
    const response = await api.get(`/api/income/${id}`);
    return response.data;
  },

  async updateIncome(id, incomeData) {
    const response = await api.put(`/api/income/${id}`, incomeData);
    return response.data;
  },

  async deleteIncome(id) {
    const response = await api.delete(`/api/income/${id}`);
    return response.data;
  },

  async getMonthlySummary(month, year) {
    const response = await api.get('/api/income/summary/monthly', {
      params: { month, year }
    });
    return response.data;
  },

  async getYearlySummary(year) {
    const response = await api.get('/api/income/summary/yearly', {
      params: { year }
    });
    return response.data;
  },

  async getIncomeSummary(month, year) {
    const response = await api.get('/api/income/summary', {
      params: { month, year }
    });
    return response.data;
  },

  async getIncomeBySource(month, year) {
    const response = await api.get('/api/income/by-source', {
      params: { month, year }
    });
    return response.data;
  }
};
