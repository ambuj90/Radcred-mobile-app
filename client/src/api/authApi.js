import api from './api';

export const authApi = {
  async register(userData) {
    const response = await api.post('/api/auth/register', userData);
    return response.data;
  },

  async login(email, password) {
    const response = await api.post('/api/auth/login', { email, password });
    return response.data;
  },

  async getProfile() {
    const response = await api.get('/api/users/profile');
    return response.data;
  },

  async getMe() {
    const response = await api.get('/api/auth/me');
    return response.data;
  },

  async updateProfile(profileData) {
    const response = await api.put('/api/users/profile', profileData);
    return response.data;
  },

  async changePassword(currentPassword, newPassword) {
    const response = await api.put('/api/auth/change-password', {
      currentPassword,
      newPassword
    });
    return response.data;
  },

  async forgotPassword(email) {
    const response = await api.post('/api/auth/forgot-password', { email });
    return response.data;
  },

  async resetPassword(token, newPassword) {
    const response = await api.post('/api/auth/reset-password', {
      token,
      newPassword
    });
    return response.data;
  },

  async verifyEmail(token) {
    const response = await api.post('/api/auth/verify-email', { token });
    return response.data;
  },

  async resendVerification(email) {
    const response = await api.post('/api/auth/resend-verification', { email });
    return response.data;
  },

  async logout() {
    try {
      await api.post('/api/auth/logout');
    } catch (error) {
    }
  }
};
