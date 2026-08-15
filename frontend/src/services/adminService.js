import api from './api';

export const adminService = {
  async getDashboardStats() {
    const res = await api.get('/admin/dashboard-stats');
    return res.data;
  },

  async checkOverdue() {
    const res = await api.post('/admin/check-overdue');
    return res.data;
  }
};
