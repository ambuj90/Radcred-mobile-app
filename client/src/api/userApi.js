import api from './api';

export const userApi = {
  async getProfile() {
    const response = await api.get('/api/users/profile');
    return response.data;
  },

  async updateProfile(data) {
    const response = await api.put('/api/users/profile', data);
    return response.data;
  },

  async updateSettings(settings) {
    const response = await api.put('/api/users/settings', settings);
    return response.data;
  },

  async changePassword(data) {
    const response = await api.post('/api/users/change-password', data);
    return response.data;
  },

  async requestDataExport() {
    const response = await api.post('/api/users/export-data');
    return response.data;
  },

  async deleteAccount() {
    const response = await api.delete('/api/users/account');
    return response.data;
  },

  async getDashboard() {
    const response = await api.get('/api/users/dashboard');
    return response.data;
  },

  async getNotifications() {
    const response = await api.get('/api/users/notifications');
    return response.data;
  },

  async markNotificationRead(id) {
    const response = await api.put(`/api/users/notifications/${id}/read`);
    return response.data;
  }
};
