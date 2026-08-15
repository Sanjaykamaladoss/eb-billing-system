import api from './api';

export const meterService = {
  async getAllMeters() {
    const res = await api.get('/meters');
    return res.data;
  },

  async getMeterById(id) {
    const res = await api.get(`/meters/${id}`);
    return res.data;
  },

  async getMetersByCustomer(customerId) {
    const res = await api.get(`/meters/customer/${customerId}`);
    return res.data;
  },

  async getMyMeters() {
    const res = await api.get('/meters/my-meters');
    return res.data;
  },

  async createMeter(data) {
    const res = await api.post('/meters', data);
    return res.data;
  },

  async updateMeterStatus(id, status) {
    const res = await api.patch(`/meters/${id}/status?status=${status}`);
    return res.data;
  },

  async recordReading(data) {
    const res = await api.post('/meter-readings', data);
    return res.data;
  },

  async getReadingsByMeter(meterId) {
    const res = await api.get(`/meter-readings/meter/${meterId}`);
    return res.data;
  }
};
