import api from './api';

export const creditApi = {
  async saveHabits(habits) {
    const response = await api.post('/api/credit/habits', habits);
    return response.data;
  },

  async getHabits() {
    const response = await api.get('/api/credit/habits');
    return response.data;
  },

  async getRiskScore() {
    const response = await api.get('/api/credit/risk-score');
    return response.data;
  },

  async getDTI() {
    const response = await api.get('/api/credit/dti');
    return response.data;
  },

  async getUtilization() {
    const response = await api.get('/api/credit/utilization');
    return response.data;
  },

  async getGuidance() {
    const response = await api.get('/api/credit/guidance');
    return response.data;
  },

  async addDebt(debtData) {
    const response = await api.post('/api/debts', debtData);
    return response.data;
  },

  async getDebts(params = {}) {
    const response = await api.get('/api/debts', { params });
    return response.data;
  },

  async getDebt(id) {
    const response = await api.get(`/api/debts/${id}`);
    return response.data;
  },

  async updateDebt(id, debtData) {
    const response = await api.put(`/api/debts/${id}`, debtData);
    return response.data;
  },

  async deleteDebt(id) {
    const response = await api.delete(`/api/debts/${id}`);
    return response.data;
  },

  async getDebtSummary() {
    const response = await api.get('/api/debts/summary');
    return response.data;
  },

  async getPayoffPlan(extraPayment = 0) {
    const response = await api.get('/api/debts/payoff-plan', {
      params: { extraPayment }
    });
    return response.data;
  }
};
