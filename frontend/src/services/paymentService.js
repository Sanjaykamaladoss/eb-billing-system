import api from './api';

export const paymentService = {
  async createRazorpayOrder(billId) {
    const res = await api.post('/payments/razorpay/create-order', { billId });
    return res.data;
  },

  async verifyPayment(verifyData) {
    const res = await api.post('/payments/razorpay/verify', verifyData);
    return res.data;
  },

  async getMyPayments() {
    const res = await api.get('/payments/my-payments');
    return res.data;
  },

  async getAllPayments() {
    const res = await api.get('/payments');
    return res.data;
  },

  async getReceiptByNumber(receiptNumber) {
    const res = await api.get(`/payments/receipt/${receiptNumber}`);
    return res.data;
  },

  async getPaymentByBillId(billId) {
    const res = await api.get(`/payments/bill/${billId}`);
    return res.data;
  },

  async recordOfflinePayment(billId, amount, remarks) {
    const params = new URLSearchParams();
    params.append('billId', billId);
    if (amount) params.append('amount', amount);
    if (remarks) params.append('remarks', remarks);
    const res = await api.post(`/payments/offline?${params.toString()}`);
    return res.data;
  }
};
