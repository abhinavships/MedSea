import api from './api';

export const medicalRecordService = {
  async getMedicalRecord(consultationId) {
    const response = await api.get(`/medical-records/${consultationId}`);
    return response.data;
  },

  async signOff(consultationId) {
    const response = await api.post(`/medical-records/${consultationId}/sign-off`);
    return response.data;
  },

  async getMyMedicalHistory() {
    const response = await api.get('/medical-records/history');
    return response.data;
  }
};