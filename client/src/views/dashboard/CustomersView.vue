<template>
  <div class="space-y-6">
    <div class="flex gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
      <input
        v-model="search"
        type="text"
        placeholder="Cari pelanggan berdasarkan nama, email, atau nomor telepon..."
        class="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
        @keyup.enter="loadCustomers"
      />
      <button
        type="button"
        class="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        @click="loadCustomers"
      >
        Cari
      </button>
    </div>

    <div class="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="border-b border-slate-100 bg-slate-50/70 text-xs uppercase text-slate-500">
              <th class="px-5 py-3.5 font-semibold">Pelanggan</th>
              <th class="px-5 py-3.5 font-semibold">Telepon</th>
              <th class="px-5 py-3.5 font-semibold">Jumlah Pesanan</th>
              <th class="px-5 py-3.5 font-semibold">Total Belanja</th>
              <th class="px-5 py-3.5 font-semibold">Pesanan Terakhir</th>
              <th class="px-5 py-3.5 font-semibold">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="c in customers" :key="c._id" class="hover:bg-slate-50/60">
              <td class="px-5 py-4">
                <div class="font-bold text-slate-900">{{ c.name }}</div>
                <div class="text-xs text-slate-500">{{ c.email }}</div>
              </td>
              <td class="px-5 py-4 text-slate-700">{{ c.phone }}</td>
              <td class="px-5 py-4 font-bold text-slate-900">{{ c.totalBookings }}</td>
              <td class="px-5 py-4 font-bold text-brand-600">{{ formatCurrency(c.totalSpent) }}</td>
              <td class="px-5 py-4 text-xs text-slate-500">{{ formatDate(c.lastBookingAt) }}</td>
              <td class="px-5 py-4">
                <button
                  type="button"
                  class="text-xs font-bold text-brand-600 hover:underline"
                  @click="viewHistory(c._id)"
                >
                  Lihat Riwayat
                </button>
              </td>
            </tr>
            <tr v-if="!customers.length">
              <td colspan="6" class="px-5 py-10 text-center text-slate-400">Belum ada data pelanggan.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Customer History Modal -->
    <div v-if="selected" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div class="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <div class="flex items-start justify-between">
          <div>
            <h3 class="text-lg font-bold text-slate-900">{{ selected.customer.name }}</h3>
            <p class="text-xs text-slate-500">{{ selected.customer.email }} · {{ selected.customer.phone }}</p>
          </div>
          <button type="button" class="text-xs font-bold text-slate-500" @click="selected = null">Tutup</button>
        </div>

        <div class="mt-4 space-y-2.5">
          <div
            v-for="b in selected.bookings"
            :key="b._id"
            class="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3 text-sm"
          >
            <div>
              <div class="font-bold text-slate-900">{{ b.bookingCode }} · {{ b.serviceSnapshot?.name }}</div>
              <div class="text-xs text-slate-500">{{ formatDate(b.scheduledDate) }} ({{ b.timeSlot }})</div>
            </div>
            <div class="text-right">
              <div class="font-bold text-slate-900">{{ formatCurrency(b.totalAmount) }}</div>
              <span class="rounded-full border px-2 py-0.5 text-[10px] font-bold" :class="statusBadgeClass(b.status)">
                {{ formatStatusLabel(b.status) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import api from '@/api/client';
import { formatCurrency, formatDate, formatStatusLabel, statusBadgeClass } from '@/utils/format';

const customers = ref([]);
const search = ref('');
const selected = ref(null);

async function loadCustomers() {
  const { data } = await api.get('/customers', { params: { search: search.value } });
  customers.value = data.data;
}

async function viewHistory(id) {
  const { data } = await api.get(`/customers/${id}`);
  selected.value = data.data;
}

onMounted(loadCustomers);
</script>
