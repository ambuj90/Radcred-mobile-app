import api from './api';

export const refApi = {
  async getStates() {
    const response = await api.get('/api/reference/states');
    return response.data;
  },

  async getIncomeSources() {
    const response = await api.get('/api/reference/income-sources');
    return response.data;
  },

  async getEmploymentTypes() {
    const response = await api.get('/api/reference/employment-types');
    return response.data;
  },

  async getExpenseCategories() {
    const response = await api.get('/api/reference/expense-categories');
    return response.data;
  },

  async getDebtTypes() {
    const response = await api.get('/api/reference/debt-types');
    return response.data;
  },

  async getLoanTypes() {
    const response = await api.get('/api/reference/loan-types');
    return response.data;
  },

  async getSavingsCategories() {
    const response = await api.get('/api/reference/savings-categories');
    return response.data;
  },

  async getPayFrequencies() {
    const response = await api.get('/api/reference/pay-frequencies');
    return response.data;
  },

  async getTimezones() {
    const response = await api.get('/api/reference/timezones');
    return response.data;
  }
};
