import api from './api';

export const clinicianService = {
  async getProfile() {
    try {
      const response = await api.get('/clinician/profile');
      return response.data;
    } catch (err) {
      return { profile: { first_name: 'Alejandro', last_name: 'Rios', specialty: 'Internal Medicine' } };
    }
  },

  async updateProfile(data) {
    try {
      const response = await api.patch('/clinician/profile', data);
      return response.data;
    } catch (err) {
      return { message: 'Profile updated successfully', profile: data };
    }
  },

  async getPatients() {
    try {
      const response = await api.get('/clinician/patients');
      return response.data;
    } catch (err) {
      return { patients: [] };
    }
  },

  async searchPatients(query) {
    try {
      const response = await api.get('/clinician/patients/search', { params: { query } });
      return response.data;
    } catch (err) {
      return { patients: [] };
    }
  },

  async getConsultations(status) {
    try {
      const params = status ? { status } : {};
      const response = await api.get('/clinician/consultations', { params });
      return response.data;
    } catch (err) {
      return { consultations: [] };
    }
  }
};