<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex gap-2">
        <button
          v-for="tab in ['all', 'pending_verification', 'verified', 'rejected']"
          :key="tab"
          type="button"
          class="rounded-full px-4 py-2 text-xs font-bold transition"
          :class="
            statusFilter === tab
              ? 'bg-brand-600 text-white'
              : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
          "
          @click="
            statusFilter = tab;
            loadPayments();
          "
        >
          {{ formatStatusLabel(tab) }}
        </button>
      </div>
    </div>

    <div class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      <div
        v-for="p in payments"
        :key="p._id"
        class="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
      >
        <div>
          <div class="flex items-start justify-between gap-2">
            <div>
              <div class="text-xs font-bold text-slate-400">KODE PEMESANAN</div>
              <div class="text-base font-extrabold text-slate-900">{{ p.bookingCode }}</div>
            </div>
            <span class="rounded-full border px-2.5 py-0.5 text-[11px] font-bold" :class="statusBadgeClass(p.status)">
              {{ formatStatusLabel(p.status) }}
            </span>
          </div>

          <div class="mt-4 space-y-1.5 text-sm">
            <div class="flex justify-between">
              <span class="text-slate-500">Pelanggan</span>
              <span class="font-semibold text-slate-900">{{ p.booking?.customerSnapshot?.name }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Pengirim</span>
              <span class="font-semibold text-slate-800">{{ p.senderName }} ({{ p.senderBank }})</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Nominal</span>
              <span class="font-extrabold text-brand-600">{{ formatCurrency(p.amount) }}</span>
            </div>
          </div>

          <div class="mt-4">
            <a
              :href="p.proofUrl"
              target="_blank"
              class="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:underline"
            >
              Lihat Bukti Pembayaran ↗
            </a>
          </div>

          <div v-if="p.rejectionReason" class="mt-3 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">
            <strong>Alasan:</strong> {{ p.rejectionReason }}
          </div>
        </div>

        <div v-if="p.status === 'pending_verification'" class="mt-5 flex gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            class="flex-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            @click="approvePayment(p._id)"
          >
            Setujui
          </button>
          <button
            type="button"
            class="flex-1 rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100"
            @click="openRejectModal(p)"
          >
            Tolak
          </button>
        </div>
      </div>

      <div v-if="!payments.length" class="col-span-full rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-400">
        Belum ada data pembayaran.
      </div>
    </div>

    <!-- Reject Modal -->
    <div v-if="rejectTarget" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h3 class="text-lg font-bold text-slate-900">Tolak Pembayaran ({{ rejectTarget.bookingCode }})</h3>
        <textarea
          v-model="rejectionReason"
          rows="3"
          placeholder="Masukkan alasan penolakan (cth: Bukti transfer buram atau nominal tidak sesuai)..."
          class="mt-3 w-full rounded-xl border border-slate-200 p-3 text-sm"
        />
        <div class="mt-4 flex justify-end gap-2">
          <button
            type="button"
            class="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
            @click="rejectTarget = null"
          >
            Batal
          </button>
          <button
            type="button"
            class="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
            @click="confirmReject"
          >
            Konfirmasi Tolak
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import api from '@/api/client';
import { formatCurrency, formatStatusLabel, statusBadgeClass } from '@/utils/format';

const payments = ref([]);
const statusFilter = ref('all');
const rejectTarget = ref(null);
const rejectionReason = ref('');

async function loadPayments() {
  const { data } = await api.get('/payments', { params: { status: statusFilter.value } });
  payments.value = data.data;
}

async function approvePayment(id) {
  await api.patch(`/payments/${id}/verify`, { action: 'approve' });
  await loadPayments();
}

function openRejectModal(payment) {
  rejectTarget.value = payment;
  rejectionReason.value = '';
}

async function confirmReject() {
  if (!rejectionReason.value.trim()) return;
  await api.patch(`/payments/${rejectTarget.value._id}/verify`, {
    action: 'reject',
    rejectionReason: rejectionReason.value.trim(),
  });
  rejectTarget.value = null;
  await loadPayments();
}

onMounted(loadPayments);
</script>
