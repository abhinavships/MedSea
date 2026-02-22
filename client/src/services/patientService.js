import api from './api';

export const patientService = {
  async getProfile() {
    const response = await api.get('/patient/profile');
    return response.data;
  },

  async updateProfile(data) {
    const response = await api.patch('/patient/profile', data);
    return response.data;
  },

  async getMedicalHistory() {
    const response = await api.get('/patient/history');
    return response.data;
  },

  async getConsultations() {
    const response = await api.get('/patient/consultations');
    return response.data;
  }
};