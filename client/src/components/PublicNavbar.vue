<template>
  <header
    class="z-40 w-full transition-colors"
    :class="
      transparent
        ? 'absolute inset-x-0 top-0 bg-transparent'
        : 'sticky top-0 border-b border-slate-200/70 bg-white/90 backdrop-blur-md'
    "
  >
    <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
      <router-link to="/" class="focus:outline-none">
        <CleanoraLogo :name="brand?.name" :tagline="brand?.tagline" />
      </router-link>

      <nav class="hidden items-center md:flex md:gap-5 lg:gap-8">
        <router-link
          to="/#home"
          class="relative pb-1 text-sm font-semibold text-slate-900 transition hover:text-brand-600"
        >
          Beranda
          <span class="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-brand-600" />
        </router-link>
        <router-link
          to="/#services"
          class="pb-1 text-sm font-medium text-slate-600 transition hover:text-brand-600"
        >
          Layanan
        </router-link>
        <router-link
          to="/#about"
          class="pb-1 text-sm font-medium text-slate-600 transition hover:text-brand-600"
        >
          Tentang Kami
        </router-link>
        <router-link
          to="/#testimonials"
          class="pb-1 text-sm font-medium text-slate-600 transition hover:text-brand-600"
        >
          Testimoni
        </router-link>
        <router-link
          to="/#contact"
          class="pb-1 text-sm font-medium text-slate-600 transition hover:text-brand-600"
        >
          Kontak
        </router-link>
      </nav>

      <div class="hidden items-center gap-3 md:flex lg:gap-4">
        <router-link
          to="/track"
          class="whitespace-nowrap text-xs font-semibold text-slate-600 transition hover:text-brand-600"
        >
          Lacak Pesanan
        </router-link>
        <router-link
          to="/book"
          class="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-700 lg:px-5 lg:text-sm"
        >
          <span>Pesan Layanan</span>
          <ArrowRight class="h-4 w-4" />
        </router-link>
      </div>

      <button
        type="button"
        class="inline-flex items-center justify-center rounded-xl bg-white/80 p-2 text-slate-700 shadow-xs hover:bg-white md:hidden"
        aria-label="Buka menu"
        @click="mobileOpen = !mobileOpen"
      >
        <X v-if="mobileOpen" class="h-6 w-6" />
        <Menu v-else class="h-6 w-6" />
      </button>
    </div>

    <!-- Mobile drawer -->
    <div v-if="mobileOpen" class="border-t border-slate-100 bg-white px-4 py-4 shadow-lg md:hidden">
      <div class="flex flex-col gap-3">
        <router-link to="/#home" class="py-1.5 text-sm font-semibold text-slate-800" @click="mobileOpen = false">
          Beranda
        </router-link>
        <router-link to="/#services" class="py-1.5 text-sm font-medium text-slate-600" @click="mobileOpen = false">
          Layanan
        </router-link>
        <router-link to="/#about" class="py-1.5 text-sm font-medium text-slate-600" @click="mobileOpen = false">
          Tentang Kami
        </router-link>
        <router-link to="/#testimonials" class="py-1.5 text-sm font-medium text-slate-600" @click="mobileOpen = false">
          Testimoni
        </router-link>
        <router-link to="/#contact" class="py-1.5 text-sm font-medium text-slate-600" @click="mobileOpen = false">
          Kontak
        </router-link>
        <router-link to="/track" class="py-1.5 text-sm font-medium text-slate-600" @click="mobileOpen = false">
          Lacak Pesanan
        </router-link>
        <div class="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
          <router-link
            to="/book"
            class="inline-flex items-center justify-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white"
            @click="mobileOpen = false"
          >
            Pesan Layanan
            <ArrowRight class="h-4 w-4" />
          </router-link>
          <router-link
            to="/login"
            class="inline-flex items-center justify-center rounded-full border border-slate-200 px-5 py-2 text-sm font-medium text-slate-600"
            @click="mobileOpen = false"
          >
            Masuk Staf
          </router-link>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref } from 'vue';
import { ArrowRight, Menu, X } from 'lucide-vue-next';
import CleanoraLogo from './CleanoraLogo.vue';

defineProps({
  brand: { type: Object, default: () => ({}) },
  transparent: { type: Boolean, default: false },
});

const mobileOpen = ref(false);
</script>
