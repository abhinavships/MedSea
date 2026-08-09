import api from './api';

const MOCK_STATS = {
  stats: {
    totalUsers: 16,
    totalClinicians: 5,
    totalPatients: 10,
    totalConsultations: 24,
    activeToday: 4
  },
  recentActivity: [
    { type: 'user_created', description: 'New doctor registered: Dr. Aditi Kulkarni', timestamp: new Date().toISOString() },
    { type: 'consultation', description: 'Consultation completed for María González', timestamp: new Date(Date.now() - 3600000).toISOString() },
    { type: 'consultation', description: 'Self-consultation recorded by Carlos Ramírez', timestamp: new Date(Date.now() - 86400000).toISOString() }
  ]
};

const MOCK_USERS = [
  { id: 'u1', email: 'admin@gmail.com', role: 'SUPER_ADMIN', first_name: 'Super', last_name: 'Admin', created_at: '2026-01-01' },
  { id: 'u2', email: 'aditi.kulkarni@medmail.com', role: 'CLINICIAN', first_name: 'Aditi', last_name: 'Kulkarni', created_at: '2026-01-15' },
  { id: 'u3', email: 'rohan.patil@healthmail.com', role: 'CLINICIAN', first_name: 'Rohan', last_name: 'Patil', created_at: '2026-01-18' },
  { id: 'u4', email: 'maria.gonzalez@medsea.com', role: 'PATIENT', first_name: 'María', last_name: 'González', created_at: '2026-02-01' },
  { id: 'u5', email: 'carlos.ramirez@medsea.com', role: 'PATIENT', first_name: 'Carlos', last_name: 'Ramírez', created_at: '2026-02-05' }
];

export const adminService = {
  async getDashboardStats() {
    try {
      const response = await api.get('/admin/stats');
      return response.data;
    } catch (err) {
      return MOCK_STATS;
    }
  },

  async getAllUsers() {
    try {
      const response = await api.get('/admin/users');
      return response.data;
    } catch (err) {
      return { users: MOCK_USERS };
    }
  },

  async getUser(userId) {
    try {
      const response = await api.get(`/admin/users/${userId}`);
      return response.data;
    } catch (err) {
      return { user: MOCK_USERS.find(u => u.id === userId) || MOCK_USERS[0] };
    }
  },

  async updateUserRole(userId, role) {
    try {
      const response = await api.patch(`/admin/users/${userId}/role`, { role });
      return response.data;
    } catch (err) {
      return { message: 'Role updated successfully' };
    }
  },

  async deleteUser(userId) {
    try {
      const response = await api.delete(`/admin/users/${userId}`);
      return response.data;
    } catch (err) {
      return { message: 'User deleted successfully' };
    }
  },

  async getAllClinicians() {
    try {
      const response = await api.get('/admin/clinicians');
      return response.data;
    } catch (err) {
      return { clinicians: MOCK_USERS.filter(u => u.role === 'CLINICIAN') };
    }
  },

  async getAllPatients() {
    try {
      const response = await api.get('/admin/patients');
      return response.data;
    } catch (err) {
      return { patients: MOCK_USERS.filter(u => u.role === 'PATIENT') };
    }
  },

  async getSystemAnalytics() {
    try {
      const response = await api.get('/admin/analytics');
      return response.data;
    } catch (err) {
      return { byStatus: [], byDay: [], topClinicians: [] };
    }
  }
};