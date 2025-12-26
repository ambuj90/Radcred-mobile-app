import api from './api';

export const savingsApi = {
  async createGoal(goalData) {
    const response = await api.post('/api/savings/goals', goalData);
    return response.data;
  },

  async getGoals(includeInactive = false) {
    const response = await api.get('/api/savings/goals', {
      params: { includeInactive }
    });
    return response.data;
  },

  async getGoal(id) {
    const response = await api.get(`/api/savings/goals/${id}`);
    return response.data;
  },

  async updateGoal(id, goalData) {
    const response = await api.put(`/api/savings/goals/${id}`, goalData);
    return response.data;
  },

  async deleteGoal(id, hard = false) {
    const response = await api.delete(`/api/savings/goals/${id}`, {
      params: { hard }
    });
    return response.data;
  },

  async addContribution(goalId, amount, notes = '') {
    const response = await api.post('/api/savings/contribute', {
      goalId,
      amount,
      notes
    });
    return response.data;
  },

  async getContributions(params = {}) {
    const response = await api.get('/api/savings/contributions', { params });
    return response.data;
  },

  async getSummary() {
    const response = await api.get('/api/savings/summary');
    return response.data;
  },

  async getRecommendations() {
    const response = await api.get('/api/savings/recommendations');
    return response.data;
  }
};
