import api from './api';

export const tariffService = {
  async getAllTariffs() {
    const res = await api.get('/tariffs');
    return res.data;
  },

  async getActiveTariffs(connectionType = 'DOMESTIC') {
    const res = await api.get(`/tariffs/active?connectionType=${connectionType}`);
    return res.data;
  },

  async getTariffById(id) {
    const res = await api.get(`/tariffs/${id}`);
    return res.data;
  },

  async createTariff(data) {
    const res = await api.post('/tariffs', data);
    return res.data;
  },

  async updateTariff(id, data) {
    const res = await api.put(`/tariffs/${id}`, data);
    return res.data;
  },

  async deleteTariff(id) {
    const res = await api.delete(`/tariffs/${id}`);
    return res.data;
  }
};
