import api from './api';

export const authService = {
  async login(email, password) {
    const res = await api.post('/auth/login', { email, password });
    if (res.data?.token) {
      localStorage.setItem('eb_token', res.data.token);
      localStorage.setItem('eb_user', JSON.stringify(res.data));
    }
    return res.data;
  },

  async register(data) {
    const res = await api.post('/auth/register', data);
    if (res.data?.token) {
      localStorage.setItem('eb_token', res.data.token);
      localStorage.setItem('eb_user', JSON.stringify(res.data));
    }
    return res.data;
  },

  async getCurrentUser() {
    const res = await api.get('/auth/me');
    return res.data;
  },

  logout() {
    localStorage.removeItem('eb_token');
    localStorage.removeItem('eb_user');
  },

  getUser() {
    const user = localStorage.getItem('eb_user');
    return user ? JSON.parse(user) : null;
  },

  getToken() {
    return localStorage.getItem('eb_token');
  },

  isAuthenticated() {
    return !!localStorage.getItem('eb_token');
  },

  isAdmin() {
    const user = this.getUser();
    return user?.role === 'ROLE_ADMIN';
  },

  isCustomer() {
    const user = this.getUser();
    return user?.role === 'ROLE_CUSTOMER';
  }
};
