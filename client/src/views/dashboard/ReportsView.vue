<template>
  <div class="space-y-6">
    <!-- Date Filter -->
    <div class="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
      <div>
        <label class="block text-xs font-bold text-slate-500">Tanggal Mulai</label>
        <input v-model="filters.startDate" type="date" class="mt-1 rounded-xl border border-slate-200 px-3 py-2 text-sm" />
      </div>
      <div>
        <label class="block text-xs font-bold text-slate-500">Tanggal Akhir</label>
        <input v-model="filters.endDate" type="date" class="mt-1 rounded-xl border border-slate-200 px-3 py-2 text-sm" />
      </div>
      <button
        type="button"
        class="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
        @click="loadReport"
      >
        Terapkan Filter
      </button>
      <button
        type="button"
        class="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
        @click="resetFilter"
      >
        Atur Ulang
      </button>
    </div>

    <!-- Summary KPIs -->
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div class="text-xs font-bold uppercase text-slate-400">Pendapatan Terverifikasi</div>
        <div class="mt-2 text-2xl font-extrabold text-brand-600">
          {{ formatCurrency(report.summary.totalVerifiedRevenue) }}
        </div>
      </div>
      <div class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div class="text-xs font-bold uppercase text-slate-400">Total Pesanan</div>
        <div class="mt-2 text-2xl font-extrabold text-slate-900">{{ report.summary.totalBookings }}</div>
      </div>
      <div class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div class="text-xs font-bold uppercase text-slate-400">Pekerjaan Selesai</div>
        <div class="mt-2 text-2xl font-extrabold text-emerald-600">{{ report.summary.completedBookings }}</div>
      </div>
      <div class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div class="text-xs font-bold uppercase text-slate-400">Tingkat Penyelesaian</div>
        <div class="mt-2 text-2xl font-extrabold text-slate-900">{{ report.summary.completionRate }}%</div>
      </div>
    </div>

    <!-- Revenue by Service & Payment Summary -->
    <div class="grid gap-6 lg:grid-cols-12">
      <div class="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-7">
        <h2 class="text-base font-bold text-slate-900">Pendapatan per Layanan</h2>
        <div class="mt-4 overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead>
              <tr class="border-b border-slate-100 text-xs uppercase text-slate-400">
                <th class="pb-3 font-semibold">Layanan</th>
                <th class="pb-3 font-semibold">Pesanan</th>
                <th class="pb-3 font-semibold">Terverifikasi</th>
                <th class="pb-3 font-semibold">Proyeksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="row in report.revenueByService" :key="row._id">
                <td class="py-3 font-bold text-slate-900">{{ row._id }}</td>
                <td class="py-3 text-slate-600">{{ row.bookingsCount }}</td>
                <td class="py-3 font-bold text-brand-600">{{ formatCurrency(row.totalRevenue) }}</td>
                <td class="py-3 text-slate-500">{{ formatCurrency(row.projectedRevenue) }}</td>
              </tr>
              <tr v-if="!report.revenueByService.length">
                <td colspan="4" class="py-6 text-center text-slate-400">Belum ada data layanan pada rentang ini.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-5">
        <h2 class="text-base font-bold text-slate-900">Pelanggan Teratas</h2>
        <div class="mt-4 space-y-3">
          <div
            v-for="cust in report.topCustomers"
            :key="cust._id"
            class="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm"
          >
            <div>
              <div class="font-bold text-slate-900">{{ cust.name }}</div>
              <div class="text-xs text-slate-500">{{ cust.totalBookings }} pesanan</div>
            </div>
            <div class="font-extrabold text-brand-600">{{ formatCurrency(cust.totalSpent) }}</div>
          </div>
          <div v-if="!report.topCustomers.length" class="py-6 text-center text-sm text-slate-400">
            Belum ada data pelanggan.
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import api from '@/api/client';
import { formatCurrency } from '@/utils/format';

const filters = ref({ startDate: '', endDate: '' });
const report = ref({
  summary: {
    totalBookings: 0,
    completedBookings: 0,
    cancelledBookings: 0,
    completionRate: 0,
    totalVerifiedRevenue: 0,
  },
  revenueByService: [],
  monthlyTrend: [],
  paymentSummary: [],
  topCustomers: [],
});

async function loadReport() {
  const { data } = await api.get('/dashboard/reports', { params: filters.value });
  report.value = data.data;
}

function resetFilter() {
  filters.value = { startDate: '', endDate: '' };
  loadReport();
}

onMounted(loadReport);
</script>
