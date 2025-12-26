import api from './api';

export const cashflowApi = {
  async getMonthlyCashflow(month, year) {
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

  async get503020Analysis(month, year) {
    const response = await api.get('/api/cashflow/50-30-20', {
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
  },

  async getForecast(months = 3) {
    const response = await api.get('/api/cashflow/forecast', {
      params: { months }
    });
    return response.data;
  },

  async getYearlySummary(year) {
    const response = await api.get('/api/cashflow/yearly', {
      params: { year }
    });
    return response.data;
  }
};
