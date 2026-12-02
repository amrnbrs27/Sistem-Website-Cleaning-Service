<template>
  <div class="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-12">
    <div class="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-8 shadow-soft">
      <div class="flex justify-center">
        <router-link to="/">
          <CleanoraLogo />
        </router-link>
      </div>

      <div class="mt-6 text-center">
        <h1 class="text-2xl font-extrabold text-slate-900">Masuk Dashboard Staf</h1>
        <p class="mt-1 text-sm text-slate-500">
          Masuk menggunakan akun Owner atau Admin Anda
        </p>
      </div>

      <div v-if="errorMsg" class="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
        {{ errorMsg }}
      </div>

      <form class="mt-6 space-y-4" @submit.prevent="handleLogin">
        <div>
          <label class="block text-sm font-bold text-slate-800" for="email">Alamat Email</label>
          <input
            id="email"
            v-model="email"
            type="email"
            required
            placeholder="owner@clarityservices.id"
            class="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>

        <div>
          <label class="block text-sm font-bold text-slate-800" for="password">Kata Sandi</label>
          <input
            id="password"
            v-model="password"
            type="password"
            required
            placeholder="••••••••"
            class="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>

        <button
          type="submit"
          :disabled="auth.loading"
          class="w-full rounded-full bg-brand-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
        >
          {{ auth.loading ? 'Sedang Masuk...' : 'Masuk' }}
        </button>
      </form>

      <div class="mt-6 rounded-2xl bg-slate-50 p-4 text-xs text-slate-600">
        <div class="font-bold text-slate-800">Akun Default:</div>
        <div class="mt-1">Owner: <code>owner@clarityservices.id</code> / <code>Owner123!</code></div>
        <div>Admin: <code>admin@clarityservices.id</code> / <code>Admin123!</code></div>
      </div>

      <div class="mt-5 text-center">
        <router-link to="/" class="text-xs font-semibold text-brand-600 hover:underline">
          ← Kembali ke Website Utama
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import CleanoraLogo from '@/components/CleanoraLogo.vue';

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

const email = ref('');
const password = ref('');
const errorMsg = ref('');

async function handleLogin() {
  errorMsg.value = '';
  try {
    const user = await auth.login(email.value, password.value);
    if (!['owner', 'admin', 'staff'].includes(user.role)) {
      auth.logout();
      errorMsg.value = 'Akun pelanggan tidak memiliki akses ke Dashboard Staf.';
      return;
    }
    const redirect = route.query.redirect ? String(route.query.redirect) : '/dashboard';
    router.push(redirect);
  } catch (err) {
    errorMsg.value = err.response?.data?.message || 'Gagal masuk. Periksa kembali email dan kata sandi Anda.';
  }
}
</script>
