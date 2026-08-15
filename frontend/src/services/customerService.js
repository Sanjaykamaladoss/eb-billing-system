import api from './api';

export const customerService = {
  async getAllCustomers() {
    const res = await api.get('/customers');
    return res.data;
  },

  async getCustomerById(id) {
    const res = await api.get(`/customers/${id}`);
    return res.data;
  },

  async getMyProfile() {
    const res = await api.get('/customers/me');
    return res.data;
  },

  async createCustomer(data) {
    const res = await api.post('/customers', data);
    return res.data;
  },

  async updateCustomer(id, data) {
    const res = await api.put(`/customers/${id}`, data);
    return res.data;
  },

  async deleteCustomer(id) {
    const res = await api.delete(`/customers/${id}`);
    return res.data;
  }
};
