<template>
  <div class="space-y-6">
    <!-- Stat Cards -->
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div class="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Pesanan</div>
        <div class="mt-2 text-3xl font-extrabold text-slate-900">{{ stats.overview.totalBookings }}</div>
        <div class="mt-1 text-xs text-slate-500">
          {{ stats.overview.pendingBookings }} menunggu · {{ stats.overview.completedBookings }} selesai
        </div>
      </div>

      <div class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div class="text-xs font-semibold uppercase tracking-wider text-slate-400">Pendapatan Terverifikasi</div>
        <div class="mt-2 text-3xl font-extrabold text-brand-600">
          {{ formatCurrency(stats.overview.verifiedRevenue) }}
        </div>
        <div class="mt-1 text-xs text-slate-500">Dari pesanan terverifikasi &amp; aktif</div>
      </div>

      <div class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div class="text-xs font-semibold uppercase tracking-wider text-slate-400">Menunggu Verifikasi</div>
        <div class="mt-2 text-3xl font-extrabold text-amber-600">{{ stats.overview.pendingPayments }}</div>
        <div class="mt-1 text-xs text-slate-500">
          <router-link to="/dashboard/payments" class="font-semibold text-brand-600 hover:underline">
            Tinjau bukti pembayaran →
          </router-link>
        </div>
      </div>

      <div class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div class="text-xs font-semibold uppercase tracking-wider text-slate-400">Pelanggan &amp; Layanan</div>
        <div class="mt-2 text-3xl font-extrabold text-slate-900">{{ stats.overview.totalCustomers }}</div>
        <div class="mt-1 text-xs text-slate-500">
          {{ stats.overview.activeServices }} layanan kebersihan aktif
        </div>
      </div>
    </div>

    <!-- Status Breakdown + Recent Bookings -->
    <div class="grid gap-6 lg:grid-cols-12">
      <div class="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-4">
        <h2 class="text-base font-bold text-slate-900">Ringkasan Status Pesanan</h2>
        <div class="mt-4 space-y-3">
          <div
            v-for="(count, key) in stats.statusBreakdown"
            :key="key"
            class="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm"
          >
            <span class="font-semibold text-slate-700">{{ formatStatusLabel(key) }}</span>
            <span class="rounded-full border px-2.5 py-0.5 text-xs font-bold" :class="statusBadgeClass(key)">
              {{ count }}
            </span>
          </div>
        </div>
      </div>

      <div class="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-8">
        <div class="flex items-center justify-between">
          <h2 class="text-base font-bold text-slate-900">Pesanan Terbaru</h2>
          <router-link to="/dashboard/bookings" class="text-xs font-bold text-brand-600 hover:underline">
            Lihat Semua →
          </router-link>
        </div>

        <div class="mt-4 overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead>
              <tr class="border-b border-slate-100 text-xs uppercase text-slate-400">
                <th class="pb-3 font-semibold">Kode</th>
                <th class="pb-3 font-semibold">Pelanggan</th>
                <th class="pb-3 font-semibold">Layanan</th>
                <th class="pb-3 font-semibold">Total</th>
                <th class="pb-3 font-semibold">Status</th>
                <th class="pb-3 font-semibold">Pembayaran</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="b in stats.recentBookings" :key="b._id" class="hover:bg-slate-50/60">
                <td class="py-3 font-bold text-slate-900">{{ b.bookingCode }}</td>
                <td class="py-3 text-slate-700">{{ b.customerSnapshot?.name }}</td>
                <td class="py-3 text-slate-600">{{ b.serviceSnapshot?.name }}</td>
                <td class="py-3 font-semibold text-slate-900">{{ formatCurrency(b.totalAmount) }}</td>
                <td class="py-3">
                  <span class="rounded-full border px-2.5 py-0.5 text-[11px] font-bold" :class="statusBadgeClass(b.status)">
                    {{ formatStatusLabel(b.status) }}
                  </span>
                </td>
                <td class="py-3">
                  <span class="rounded-full border px-2.5 py-0.5 text-[11px] font-bold" :class="statusBadgeClass(b.paymentStatus)">
                    {{ formatStatusLabel(b.paymentStatus) }}
                  </span>
                </td>
              </tr>
              <tr v-if="!stats.recentBookings.length">
                <td colspan="6" class="py-6 text-center text-slate-400">Belum ada pesanan.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import api from '@/api/client';
import { formatCurrency, formatStatusLabel, statusBadgeClass } from '@/utils/format';

const stats = ref({
  overview: {
    totalBookings: 0,
    pendingBookings: 0,
    completedBookings: 0,
    pendingPayments: 0,
    verifiedRevenue: 0,
    activeServices: 0,
    totalCustomers: 0,
  },
  statusBreakdown: {},
  recentBookings: [],
});

onMounted(async () => {
  const { data } = await api.get('/dashboard/stats');
  stats.value = data.data;
});
</script>
