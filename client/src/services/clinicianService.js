import api from './api';

export const clinicianService = {
  async getProfile() {
    const response = await api.get('/clinician/profile');
    return response.data;
  },

  async updateProfile(data) {
    const response = await api.patch('/clinician/profile', data);
    return response.data;
  },

  async getPatients() {
    const response = await api.get('/clinician/patients');
    return response.data;
  },

  async searchPatients(query) {
    const response = await api.get('/clinician/patients/search', { params: { query } });
    return response.data;
  },

  async getConsultations(status) {
    const params = status ? { status } : {};
    const response = await api.get('/clinician/consultations', { params });
    return response.data;
  }
};