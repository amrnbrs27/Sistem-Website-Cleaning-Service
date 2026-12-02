import { defineStore } from 'pinia';
import api from '@/api/client';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('cleanora_token') || '',
    user: JSON.parse(localStorage.getItem('cleanora_user') || 'null'),
    loading: false,
  }),
  getters: {
    isAuthenticated: (state) => Boolean(state.token && state.user),
    isStaff: (state) => ['owner', 'admin', 'staff'].includes(state.user?.role),
    isOwner: (state) => state.user?.role === 'owner',
    isAdmin: (state) => state.user?.role === 'admin',
  },
  actions: {
    async login(email, password) {
      this.loading = true;
      try {
        const { data } = await api.post('/auth/login', { email, password });
        this.token = data.data.token;
        this.user = data.data.user;
        localStorage.setItem('cleanora_token', this.token);
        localStorage.setItem('cleanora_user', JSON.stringify(this.user));
        return this.user;
      } finally {
        this.loading = false;
      }
    },
    async fetchMe() {
      if (!this.token) return null;
      try {
        const { data } = await api.get('/auth/me');
        this.user = data.data.user;
        localStorage.setItem('cleanora_user', JSON.stringify(this.user));
        return this.user;
      } catch {
        this.logout();
        return null;
      }
    },
    logout() {
      this.token = '';
      this.user = null;
      localStorage.removeItem('cleanora_token');
      localStorage.removeItem('cleanora_user');
    },
  },
});
