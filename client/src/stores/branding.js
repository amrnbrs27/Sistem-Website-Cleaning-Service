import { defineStore } from 'pinia';
import api from '@/api/client';

export const useBrandingStore = defineStore('branding', {
  state: () => ({
    brand: {
      name: 'Clarity Services',
      tagline: 'Ruang Bersih. Hidup Lebih Sehat.',
      logoUrl: '',
      copyright: '© 2026 Clarity Services. Seluruh hak cipta dilindungi.',
    },
    loaded: false,
  }),
  actions: {
    async fetchBranding(force = false) {
      if (this.loaded && !force) return this.brand;
      try {
        const { data } = await api.get('/content/public');
        if (data.data?.brand) {
          this.brand = { ...this.brand, ...data.data.brand };
        }
        this.loaded = true;
      } catch {
        // Keep defaults if offline
      }
      return this.brand;
    },
    setBrand(newBrand) {
      if (newBrand) {
        this.brand = { ...this.brand, ...newBrand };
        this.loaded = true;
      }
    },
  },
});
