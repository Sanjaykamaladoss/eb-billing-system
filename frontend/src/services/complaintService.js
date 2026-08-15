import api from './api';

export const complaintService = {
  async getAllComplaints() {
    const res = await api.get('/complaints');
    return res.data;
  },

  async getMyComplaints() {
    const res = await api.get('/complaints/my-complaints');
    return res.data;
  },

  async getComplaintById(id) {
    const res = await api.get(`/complaints/${id}`);
    return res.data;
  },

  async createComplaint(data) {
    const res = await api.post('/complaints', data);
    return res.data;
  },

  async updateComplaintStatus(id, data) {
    const res = await api.patch(`/complaints/${id}/status`, data);
    return res.data;
  }
};
