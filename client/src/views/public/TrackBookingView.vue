<template>
  <div class="min-h-screen bg-[#F8FAFC] text-slate-900">
    <PublicNavbar />

    <main class="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div class="mb-6">
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Lacak Status Pemesanan</h1>
        <p class="mt-1 text-sm text-slate-500">
          Masukkan kode pemesanan dan alamat email Anda untuk memantau status layanan serta pembayaran.
        </p>
      </div>

      <form
        class="grid gap-3 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:grid-cols-12"
        @submit.prevent="lookupBooking"
      >
        <input
          v-model="query.code"
          type="text"
          required
          placeholder="Kode Pemesanan (cth: CLN-261203-...)"
          class="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm uppercase sm:col-span-5"
        />
        <input
          v-model="query.email"
          type="email"
          required
          placeholder="Alamat Email Anda"
          class="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm sm:col-span-5"
        />
        <button
          type="submit"
          :disabled="loading"
          class="rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-700 sm:col-span-2"
        >
          {{ loading ? '...' : 'Lacak' }}
        </button>
      </form>

      <div v-if="errorMsg" class="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
        {{ errorMsg }}
      </div>

      <div v-if="result" class="mt-6 space-y-6">
        <div class="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <div class="text-xs font-semibold text-slate-400">KODE PEMESANAN</div>
              <div class="text-xl font-extrabold text-slate-900">{{ result.booking.bookingCode }}</div>
            </div>
            <div class="flex flex-wrap gap-2">
              <span
                class="rounded-full border px-3 py-1 text-xs font-bold"
                :class="statusBadgeClass(result.booking.status)"
              >
                Layanan: {{ formatStatusLabel(result.booking.status) }}
              </span>
              <span
                class="rounded-full border px-3 py-1 text-xs font-bold"
                :class="statusBadgeClass(result.booking.paymentStatus)"
              >
                Pembayaran: {{ formatStatusLabel(result.booking.paymentStatus) }}
              </span>
            </div>
          </div>

          <div class="mt-4 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <div class="text-xs text-slate-400">Layanan</div>
              <div class="font-bold text-slate-900">{{ result.booking.serviceSnapshot?.name }}</div>
            </div>
            <div>
              <div class="text-xs text-slate-400">Jadwal</div>
              <div class="font-bold text-slate-900">
                {{ formatDate(result.booking.scheduledDate) }} · {{ result.booking.timeSlot }}
              </div>
            </div>
            <div>
              <div class="text-xs text-slate-400">Total Tagihan</div>
              <div class="font-extrabold text-brand-600">{{ formatCurrency(result.booking.totalAmount) }}</div>
            </div>
            <div>
              <div class="text-xs text-slate-400">Alamat Lokasi</div>
              <div class="font-medium text-slate-700">{{ result.booking.address }}</div>
            </div>
          </div>

          <div
            v-if="result.payment?.status === 'rejected'"
            class="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
          >
            <strong>Pembayaran Ditolak:</strong> {{ result.payment.rejectionReason }}
          </div>
        </div>

        <!-- Allow payment proof upload if unpaid or rejected -->
        <div
          v-if="['unpaid', 'rejected'].includes(result.booking.paymentStatus) && result.booking.status !== 'cancelled'"
          class="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm"
        >
          <h2 class="text-lg font-bold text-slate-900">Unggah Bukti Pembayaran</h2>
          <p class="mt-1 text-xs text-slate-500">
            Transfer ke {{ result.paymentInstructions?.bankName }} {{ result.paymentInstructions?.accountNumber }} ({{ result.paymentInstructions?.accountHolder }})
          </p>
          <form class="mt-4 space-y-3" @submit.prevent="uploadProof">
            <div class="grid gap-3 sm:grid-cols-2">
              <input
                v-model="uploadForm.senderBank"
                type="text"
                required
                placeholder="Bank Pengirim (cth: BCA)"
                class="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
              <input
                v-model="uploadForm.senderName"
                type="text"
                required
                placeholder="Nama Pemilik Rekening"
                class="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <input
              type="file"
              accept="image/*,.pdf"
              required
              class="block w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              @change="(e) => (uploadForm.proofFile = e.target.files?.[0] || null)"
            />
            <button
              type="submit"
              :disabled="uploading"
              class="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
            >
              {{ uploading ? 'Mengunggah...' : 'Kirim Bukti Pembayaran' }}
            </button>
          </form>
        </div>
      </div>
    </main>
    <WhatsappBubble :whatsapp-url="whatsappUrl" />
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import api from '@/api/client';
import PublicNavbar from '@/components/PublicNavbar.vue';
import WhatsappBubble from '@/components/WhatsappBubble.vue';
import {
  formatCurrency,
  formatDate,
  formatStatusLabel,
  statusBadgeClass,
} from '@/utils/format';

const route = useRoute();
const query = ref({ code: '', email: '' });
const loading = ref(false);
const uploading = ref(false);
const errorMsg = ref('');
const result = ref(null);
const whatsappUrl = ref('');
const uploadForm = ref({
  senderBank: '',
  senderName: '',
  proofFile: null,
});

async function lookupBooking() {
  errorMsg.value = '';
  loading.value = true;
  try {
    const { data } = await api.get('/bookings/track', {
      params: { code: query.value.code, email: query.value.email },
    });
    result.value = data.data;
  } catch (err) {
    result.value = null;
    errorMsg.value = err.response?.data?.message || 'Data pemesanan tidak ditemukan.';
  } finally {
    loading.value = false;
  }
}

async function uploadProof() {
  if (!uploadForm.value.proofFile) return;
  uploading.value = true;
  errorMsg.value = '';
  try {
    const fd = new FormData();
    fd.append('bookingCode', result.value.booking.bookingCode);
    fd.append('senderBank', uploadForm.value.senderBank);
    fd.append('senderName', uploadForm.value.senderName);
    fd.append('amount', String(result.value.booking.totalAmount));
    fd.append('proof', uploadForm.value.proofFile);
    await api.post('/payments/public', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    await lookupBooking();
  } catch (err) {
    errorMsg.value = err.response?.data?.message || 'Gagal mengunggah bukti pembayaran.';
  } finally {
    uploading.value = false;
  }
}

onMounted(async () => {
  try {
    const { data } = await api.get('/content/public');
    whatsappUrl.value = data.data?.contact?.whatsappUrl || '';
  } catch {
    // ignore
  }
  if (route.query.code && route.query.email) {
    query.value.code = String(route.query.code);
    query.value.email = String(route.query.email);
    lookupBooking();
  }
});
</script>
