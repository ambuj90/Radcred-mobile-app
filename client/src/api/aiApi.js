import api from './api';

export const aiApi = {
  async getAdvice(type) {
    const response = await api.post('/api/ai/advice', { type });
    return response.data;
  },

  async getBudgetAdvice() {
    const response = await api.post('/api/ai/budget-advice');
    return response.data;
  },

  async getSavingsAdvice() {
    const response = await api.post('/api/ai/savings-advice');
    return response.data;
  },

  async getDebtAdvice() {
    const response = await api.post('/api/ai/debt-advice');
    return response.data;
  },

  async getCreditAdvice() {
    const response = await api.post('/api/ai/credit-advice');
    return response.data;
  },

  async getLoanGuidance(loanPurpose, desiredAmount) {
    const response = await api.post('/api/ai/loan-guidance', {
      loanPurpose,
      desiredAmount
    });
    return response.data;
  },

  async getGeneralAdvice() {
    const response = await api.post('/api/ai/general-advice');
    return response.data;
  },

  async submitFeedback(recommendationId, helpful, comment = '') {
    const response = await api.post('/api/ai/feedback', {
      recommendationId,
      helpful,
      comment
    });
    return response.data;
  },

  async getHistory(params = {}) {
    const response = await api.get('/api/ai/history', { params });
    return response.data;
  }
};
