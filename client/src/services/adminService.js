import api from './api';

export const adminService = {
  async getDashboardStats() {
    const response = await api.get('/admin/stats');
    return response.data;
  },

  async getAllUsers() {
    const response = await api.get('/admin/users');
    return response.data;
  },

  async getUser(userId) {
    const response = await api.get(`/admin/users/${userId}`);
    return response.data;
  },

  async updateUserRole(userId, role) {
    const response = await api.patch(`/admin/users/${userId}/role`, { role });
    return response.data;
  },

  async deleteUser(userId) {
    const response = await api.delete(`/admin/users/${userId}`);
    return response.data;
  },

  async getAllClinicians() {
    const response = await api.get('/admin/clinicians');
    return response.data;
  },

  async getAllPatients() {
    const response = await api.get('/admin/patients');
    return response.data;
  },

  async getSystemAnalytics() {
    const response = await api.get('/admin/analytics');
    return response.data;
  }
};