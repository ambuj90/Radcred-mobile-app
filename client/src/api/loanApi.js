import api from './api';

export const loanApi = {
  async calculateEMI(amount, rate, term) {
    const response = await api.post('/api/loans/emi-calculator', {
      amount,
      rate,
      term
    });
    return response.data;
  },

  async checkAffordability(targetDTI) {
    const response = await api.post('/api/loans/affordability', {
      targetDTI
    });
    return response.data;
  },

  async getEligibility(loanType, desiredAmount, termMonths) {
    const response = await api.post('/api/loans/eligibility', {
      loanType,
      desiredAmount,
      termMonths
    });
    return response.data;
  },

  async compareLoan(scenarios) {
    const response = await api.post('/api/loans/compare', {
      scenarios
    });
    return response.data;
  },

  async getRecommendation(purpose, amount) {
    const response = await api.post('/api/loans/recommendation', {
      purpose,
      amount
    });
    return response.data;
  },

  async getImpactAnalysis(loanAmount, rate, term) {
    const response = await api.post('/api/loans/impact-analysis', {
      loanAmount,
      rate,
      term
    });
    return response.data;
  },

  async getLoanTypes() {
    const response = await api.get('/api/loans/types');
    return response.data;
  },

  async submitApplication(applicationData) {
    const response = await api.post('/api/loans/applications', applicationData);
    return response.data;
  },

  async getMyApplications() {
    const response = await api.get('/api/loans/applications');
    return response.data;
  },

  async getApplicationById(id) {
    const response = await api.get(`/api/loans/applications/${id}`);
    return response.data;
  },

  async withdrawApplication(id) {
    const response = await api.patch(`/api/loans/applications/${id}/withdraw`);
    return response.data;
  }
};
