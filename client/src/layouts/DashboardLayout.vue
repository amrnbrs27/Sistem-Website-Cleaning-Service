<template>
  <div class="min-h-screen bg-[#F8FAFC] text-slate-900 lg:flex">
    <!-- Mobile backdrop -->
    <div
      v-if="sidebarOpen"
      class="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-xs lg:hidden"
      @click="sidebarOpen = false"
    />

    <!-- Sidebar -->
    <aside
      class="fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0"
      :class="sidebarOpen ? 'translate-x-0' : '-translate-x-full'"
    >
      <div class="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <router-link to="/dashboard">
          <CleanoraLogo :show-tagline="false" />
        </router-link>
        <button
          type="button"
          class="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
          @click="sidebarOpen = false"
        >
          <X class="h-5 w-5" />
        </button>
      </div>

      <nav class="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <div class="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Operasional
        </div>
        <router-link
          v-for="item in visibleNavItems"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition"
          :class="
            isActiveRoute(item.to)
              ? 'bg-brand-50 text-brand-700'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          "
          @click="sidebarOpen = false"
        >
          <component :is="item.icon" class="h-4 w-4 shrink-0" />
          <span>{{ item.label }}</span>
        </router-link>

        <template v-if="auth.isOwner">
          <div class="px-3 pb-1 pt-5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Kontrol Owner
          </div>
          <router-link
            v-for="item in ownerItems"
            :key="item.to"
            :to="item.to"
            class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition"
            :class="
              isActiveRoute(item.to)
                ? 'bg-brand-50 text-brand-700'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            "
            @click="sidebarOpen = false"
          >
            <component :is="item.icon" class="h-4 w-4 shrink-0" />
            <span>{{ item.label }}</span>
          </router-link>
        </template>
      </nav>

      <div class="border-t border-slate-100 p-4">
        <div class="flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
          <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white uppercase">
            {{ auth.user?.name?.slice(0, 2) || 'ST' }}
          </div>
          <div class="min-w-0 flex-1">
            <div class="truncate text-xs font-bold text-slate-900">{{ auth.user?.name }}</div>
            <div class="text-[11px] font-semibold uppercase text-brand-600">{{ auth.user?.role }}</div>
          </div>
        </div>
        <div class="mt-3 flex gap-2">
          <router-link
            to="/"
            class="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-center text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            Lihat Website
          </router-link>
          <button
            type="button"
            class="flex-1 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100"
            @click="handleLogout"
          >
            Keluar
          </button>
        </div>
      </div>
    </aside>

    <!-- Main Content -->
    <div class="flex min-w-0 flex-1 flex-col">
      <header class="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 py-3.5 backdrop-blur sm:px-6">
        <div class="flex items-center gap-3">
          <button
            type="button"
            class="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            @click="sidebarOpen = true"
          >
            <Menu class="h-5 w-5" />
          </button>
          <h1 class="text-base font-bold text-slate-900 sm:text-lg">{{ pageTitle }}</h1>
        </div>

        <span
          class="rounded-full border px-3 py-1 text-xs font-bold uppercase"
          :class="
            auth.isOwner
              ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
              : 'border-brand-200 bg-brand-50 text-brand-700'
          "
        >
          Akses {{ auth.user?.role }}
        </span>
      </header>

      <main class="flex-1 p-4 sm:p-6 lg:p-8">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  BarChart3,
  CalendarCheck,
  CreditCard,
  FileText,
  LayoutDashboard,
  Menu,
  MessageSquareQuote,
  Shield,
  Sparkles,
  Users,
  X,
} from 'lucide-vue-next';
import { useAuthStore } from '@/stores/auth';
import CleanoraLogo from '@/components/CleanoraLogo.vue';

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();
const sidebarOpen = ref(false);

const navItems = [
  { to: '/dashboard', label: 'Ringkasan', icon: LayoutDashboard, roles: ['owner', 'admin', 'staff'] },
  { to: '/dashboard/bookings', label: 'Pesanan', icon: CalendarCheck, roles: ['owner', 'admin', 'staff'] },
  { to: '/dashboard/payments', label: 'Verifikasi Pembayaran', icon: CreditCard, roles: ['owner', 'admin', 'staff'] },
  { to: '/dashboard/services', label: 'Layanan', icon: Sparkles, roles: ['owner', 'admin'] },
  { to: '/dashboard/customers', label: 'Pelanggan', icon: Users, roles: ['owner', 'admin', 'staff'] },
  { to: '/dashboard/content', label: 'Konten Website', icon: FileText, roles: ['owner', 'admin'] },
  { to: '/dashboard/testimonials', label: 'Testimoni', icon: MessageSquareQuote, roles: ['owner', 'admin'] },
];

const visibleNavItems = computed(() =>
  navItems.filter((item) => item.roles.includes(auth.user?.role))
);

const ownerItems = [
  { to: '/dashboard/users', label: 'Kelola User', icon: Shield },
  { to: '/dashboard/reports', label: 'Laporan Bisnis', icon: BarChart3 },
];

const pageTitle = computed(() => {
  const all = [...navItems, ...ownerItems];
  const found = all.find((i) => i.to === route.path);
  return found?.label || 'Dashboard';
});

function isActiveRoute(path) {
  if (path === '/dashboard') return route.path === '/dashboard';
  return route.path.startsWith(path);
}

function handleLogout() {
  auth.logout();
  router.push('/login');
}
</script>
