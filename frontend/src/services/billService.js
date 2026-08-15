import api from './api';

export const billService = {
  async getAllBills() {
    const res = await api.get('/bills');
    return res.data;
  },

  async getBillById(id) {
    const res = await api.get(`/bills/${id}`);
    return res.data;
  },

  async getBillByNumber(billNumber) {
    const res = await api.get(`/bills/number/${billNumber}`);
    return res.data;
  },

  async getMyBills(status) {
    const params = status ? { status } : {};
    const res = await api.get('/bills/my-bills', { params });
    return res.data;
  },

  async getBillsByCustomer(customerId) {
    const res = await api.get(`/bills/customer/${customerId}`);
    return res.data;
  },

  async generateBill(data) {
    const res = await api.post('/bills/generate', data);
    return res.data;
  },

  async batchGenerateBills(billingMonth) {
    const res = await api.post(`/bills/batch-generate?billingMonth=${billingMonth}`);
    return res.data;
  },

  async updateBillStatus(id, status) {
    const res = await api.patch(`/bills/${id}/status?status=${status}`);
    return res.data;
  }
};
