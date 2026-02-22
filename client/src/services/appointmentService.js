import api from './api';

/**
 * Appointment Service
 * Maps to: gateway/src/controllers/appointmentController.js
 */
const AppointmentService = {
  /**
   * GET /api/appointments
   */
  getAll: async (params = {}) => {
    const response = await api.get('/appointments', { params });
    return response.data;
  },

  /**
   * GET /api/appointments/:id
   */
  getById: async (id) => {
    const response = await api.get(`/appointments/${id}`);
    return response.data;
  },

  /**
   * POST /api/appointments
   */
  create: async (data) => {
    const response = await api.post('/appointments', data);
    return response.data;
  },

  /**
   * PATCH /api/appointments/:id
   */
  update: async (id, data) => {
    const response = await api.patch(`/appointments/${id}`, data);
    return response.data;
  },

  /**
   * DELETE /api/appointments/:id
   */
  delete: async (id) => {
    const response = await api.delete(`/appointments/${id}`);
    return response.data;
  },

  /**
   * PATCH /api/appointments/:id/confirm
   */
  confirm: async (id) => {
    const response = await api.patch(`/appointments/${id}/confirm`);
    return response.data;
  },

  /**
   * PATCH /api/appointments/:id/cancel
   */
  cancel: async (id, reason) => {
    const response = await api.patch(`/appointments/${id}/cancel`, { reason });
    return response.data;
  }
};

export default AppointmentService;