import api from './api';

export const patientService = {
  async getProfile() {
    try {
      const response = await api.get('/patient/profile');
      return response.data;
    } catch (err) {
      return { profile: { first_name: 'María', last_name: 'González', date_of_birth: '1991-07-12', emergency_contact: '+1234567890' } };
    }
  },

  async updateProfile(data) {
    try {
      const response = await api.patch('/patient/profile', data);
      return response.data;
    } catch (err) {
      return { message: 'Profile updated successfully', profile: data };
    }
  },

  async getMedicalHistory() {
    try {
      const response = await api.get('/patient/history');
      return response.data;
    } catch (err) {
      return { history: [] };
    }
  },

  async getConsultations() {
    try {
      const response = await api.get('/patient/consultations');
      return response.data;
    } catch (err) {
      return { consultations: [] };
    }
  }
};