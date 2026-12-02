<template>
  <footer id="contact" class="border-t border-slate-200 bg-white">
    <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="grid gap-8 md:grid-cols-3 md:items-center">
        <div>
          <CleanoraLogo :name="brand?.name" :tagline="brand?.tagline" />
          <p v-if="contact?.address" class="mt-3 text-sm text-slate-500">
            {{ contact.address }}
          </p>
          <p v-if="contact?.phone || contact?.email" class="mt-1 text-sm text-slate-500">
            {{ contact.phone }} · {{ contact.email }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-6 text-sm font-medium text-slate-600 md:justify-center">
          <router-link to="/#home" class="hover:text-brand-600">Beranda</router-link>
          <router-link to="/#services" class="hover:text-brand-600">Layanan</router-link>
          <router-link to="/#about" class="hover:text-brand-600">Tentang Kami</router-link>
          <router-link to="/#testimonials" class="hover:text-brand-600">Testimoni</router-link>
          <router-link to="/track" class="hover:text-brand-600">Lacak Pesanan</router-link>
          <router-link to="/login" class="hover:text-brand-600">Login Staf</router-link>
        </div>

        <div class="flex flex-col gap-2 md:items-end">
          <div class="flex items-center gap-3 text-slate-500">
            <a
              href="#contact"
              aria-label="Instagram"
              class="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 transition hover:border-brand-200 hover:text-brand-600"
            >
              <Instagram class="h-4 w-4" />
            </a>
            <a
              href="#contact"
              aria-label="Facebook"
              class="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 transition hover:border-brand-200 hover:text-brand-600"
            >
              <Facebook class="h-4 w-4" />
            </a>
            <a
              href="#contact"
              aria-label="YouTube"
              class="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 transition hover:border-brand-200 hover:text-brand-600"
            >
              <Youtube class="h-4 w-4" />
            </a>
          </div>
          <p class="text-xs text-slate-400">
            {{ brand?.copyright || '© 2026 Clarity Services. Seluruh hak cipta dilindungi.' }}
          </p>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { Facebook, Instagram, Youtube } from 'lucide-vue-next';
import CleanoraLogo from './CleanoraLogo.vue';

defineProps({
  brand: { type: Object, default: () => ({}) },
  contact: { type: Object, default: () => ({}) },
});
</script>
