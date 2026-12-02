<template>
  <div class="space-y-6">
    <!-- Top Actions & Filters -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <p class="text-sm text-slate-500">
        Kelola pesanan dari website maupun tambahkan pesanan manual untuk pelanggan offline/WhatsApp.
      </p>
      <button
        type="button"
        class="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-700"
        @click="openCreateModal"
      >
        + Tambah Pesanan Manual
      </button>
    </div>

    <div class="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
      <input
        v-model="filters.search"
        type="text"
        placeholder="Cari kode, pelanggan, atau layanan..."
        class="min-w-[220px] flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
        @keyup.enter="loadBookings"
      />
      <select
        v-model="filters.status"
        class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
        @change="loadBookings"
      >
        <option value="all">Semua Status Pesanan</option>
        <option value="pending">Menunggu</option>
        <option value="confirmed">Terkonfirmasi</option>
        <option value="in_progress">Sedang Dikerjakan</option>
        <option value="completed">Selesai</option>
        <option value="cancelled">Dibatalkan</option>
      </select>
      <select
        v-model="filters.paymentStatus"
        class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
        @change="loadBookings"
      >
        <option value="all">Semua Status Pembayaran</option>
        <option value="unpaid">Belum Dibayar</option>
        <option value="pending_verification">Menunggu Verifikasi</option>
        <option value="verified">Terverifikasi</option>
        <option value="rejected">Ditolak</option>
      </select>
      <button
        type="button"
        class="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        @click="loadBookings"
      >
        Cari
      </button>
    </div>

    <!-- Bookings Table -->
    <div class="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="border-b border-slate-100 bg-slate-50/70 text-xs uppercase text-slate-500">
              <th class="px-5 py-3.5 font-semibold">Pesanan</th>
              <th class="px-5 py-3.5 font-semibold">Pelanggan</th>
              <th class="px-5 py-3.5 font-semibold">Layanan &amp; Jadwal</th>
              <th class="px-5 py-3.5 font-semibold">Nominal</th>
              <th class="px-5 py-3.5 font-semibold">Pembayaran</th>
              <th class="px-5 py-3.5 font-semibold">Status</th>
              <th class="px-5 py-3.5 font-semibold">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="b in bookings" :key="b._id" class="hover:bg-slate-50/60">
              <td class="px-5 py-4">
                <div class="font-bold text-slate-900">{{ b.bookingCode }}</div>
                <div class="text-xs text-slate-400">{{ formatDate(b.createdAt) }}</div>
              </td>
              <td class="px-5 py-4">
                <div class="font-semibold text-slate-900">{{ b.customerSnapshot?.name }}</div>
                <div class="text-xs text-slate-500">{{ b.customerSnapshot?.phone }}</div>
                <div class="max-w-[200px] truncate text-xs text-slate-400">{{ b.address }}</div>
              </td>
              <td class="px-5 py-4">
                <div class="font-semibold text-slate-800">{{ b.serviceSnapshot?.name }}</div>
                <div class="text-xs text-slate-500">
                  {{ formatDate(b.scheduledDate) }} · {{ b.timeSlot }}
                </div>
              </td>
              <td class="px-5 py-4 font-bold text-slate-900">{{ formatCurrency(b.totalAmount) }}</td>
              <td class="px-5 py-4">
                <span class="rounded-full border px-2.5 py-0.5 text-[11px] font-bold" :class="statusBadgeClass(b.paymentStatus)">
                  {{ formatStatusLabel(b.paymentStatus) }}
                </span>
              </td>
              <td class="px-5 py-4">
                <select
                  :value="b.status"
                  class="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold"
                  @change="changeStatus(b._id, $event.target.value)"
                >
                  <option value="pending">Menunggu</option>
                  <option value="confirmed">Terkonfirmasi</option>
                  <option value="in_progress">Sedang Dikerjakan</option>
                  <option value="completed">Selesai</option>
                  <option value="cancelled">Dibatalkan</option>
                </select>
              </td>
              <td class="px-5 py-4">
                <button
                  type="button"
                  class="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  @click="openEditModal(b)"
                >
                  Edit
                </button>
              </td>
            </tr>
            <tr v-if="!bookings.length">
              <td colspan="7" class="px-5 py-10 text-center text-slate-400">Tidak ada pesanan yang sesuai filter.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Create Manual / Edit Booking Details -->
    <div v-if="modalOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <form
        class="max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
        @submit.prevent="saveModal"
      >
        <h3 class="text-lg font-bold text-slate-900">
          {{ editingBookingId ? `Edit Detail Pesanan (${editingCode})` : 'Tambah Pesanan Manual' }}
        </h3>

        <div v-if="modalError" class="rounded-xl bg-rose-50 p-3 text-xs text-rose-700">
          {{ modalError }}
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label class="text-xs font-bold text-slate-700">Layanan *</label>
            <select
              v-model="modalForm.serviceId"
              required
              class="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              @change="onServiceSelect"
            >
              <option v-for="svc in services" :key="svc._id" :value="svc._id">
                {{ svc.name }} ({{ formatCurrency(svc.price) }})
              </option>
            </select>
          </div>
          <div>
            <label class="text-xs font-bold text-slate-700">Total Tagihan (IDR) *</label>
            <input
              v-model.number="modalForm.totalAmount"
              type="number"
              min="0"
              required
              class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label class="text-xs font-bold text-slate-700">Tanggal Kunjungan *</label>
            <input
              v-model="modalForm.scheduledDate"
              type="date"
              required
              class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label class="text-xs font-bold text-slate-700">Slot Waktu *</label>
            <select
              v-model="modalForm.timeSlot"
              required
              class="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              <option value="08:00 - 10:00">08:00 - 10:00</option>
              <option value="10:00 - 12:00">10:00 - 12:00</option>
              <option value="13:00 - 15:00">13:00 - 15:00</option>
              <option value="15:00 - 17:00">15:00 - 17:00</option>
            </select>
          </div>
        </div>

        <div class="grid gap-3 sm:grid-cols-3">
          <div>
            <label class="text-xs font-bold text-slate-700">Nama Pelanggan *</label>
            <input
              v-model="modalForm.customerName"
              type="text"
              required
              class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div v-if="!editingBookingId">
            <label class="text-xs font-bold text-slate-700">Email Pelanggan *</label>
            <input
              v-model="modalForm.customerEmail"
              type="email"
              required
              class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label class="text-xs font-bold text-slate-700">No. WhatsApp / Telp *</label>
            <input
              v-model="modalForm.customerPhone"
              type="tel"
              required
              class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div v-if="!editingBookingId" class="grid gap-3 sm:grid-cols-2">
          <div>
            <label class="text-xs font-bold text-slate-700">Status Awal Pesanan</label>
            <select v-model="modalForm.status" class="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
              <option value="pending">Menunggu</option>
              <option value="confirmed">Terkonfirmasi</option>
              <option value="in_progress">Sedang Dikerjakan</option>
              <option value="completed">Selesai</option>
            </select>
          </div>
          <div>
            <label class="text-xs font-bold text-slate-700">Status Pembayaran</label>
            <select v-model="modalForm.paymentStatus" class="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
              <option value="unpaid">Belum Dibayar</option>
              <option value="verified">Terverifikasi (Sudah Bayar)</option>
            </select>
          </div>
        </div>

        <div>
          <label class="text-xs font-bold text-slate-700">Alamat Lengkap *</label>
          <textarea
            v-model="modalForm.address"
            rows="2"
            required
            class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label class="text-xs font-bold text-slate-700">Catatan</label>
          <textarea
            v-model="modalForm.notes"
            rows="2"
            class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <button
            type="button"
            class="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
            @click="modalOpen = false"
          >
            Batal
          </button>
          <button
            type="submit"
            :disabled="savingModal"
            class="rounded-xl bg-brand-600 px-5 py-2 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {{ savingModal ? 'Menyimpan...' : editingBookingId ? 'Simpan Perubahan' : 'Buat Pesanan' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import api from '@/api/client';
import {
  formatCurrency,
  formatDate,
  formatStatusLabel,
  statusBadgeClass,
} from '@/utils/format';

const bookings = ref([]);
const services = ref([]);
const filters = ref({
  search: '',
  status: 'all',
  paymentStatus: 'all',
});

const modalOpen = ref(false);
const editingBookingId = ref(null);
const editingCode = ref('');
const savingModal = ref(false);
const modalError = ref('');

const modalForm = ref({
  serviceId: '',
  totalAmount: 0,
  scheduledDate: new Date().toISOString().split('T')[0],
  timeSlot: '08:00 - 10:00',
  customerName: '',
  customerEmail: '',
  customerPhone: '',
  address: '',
  notes: '',
  status: 'confirmed',
  paymentStatus: 'unpaid',
});

async function loadBookings() {
  const { data } = await api.get('/bookings', { params: filters.value });
  bookings.value = data.data;
}

async function loadServices() {
  const { data } = await api.get('/services');
  services.value = data.data;
}

async function changeStatus(id, status) {
  await api.patch(`/bookings/${id}/status`, { status });
  await loadBookings();
}

function onServiceSelect() {
  const svc = services.value.find((s) => s._id === modalForm.value.serviceId);
  if (svc) {
    modalForm.value.totalAmount = svc.price;
  }
}

function openCreateModal() {
  editingBookingId.value = null;
  editingCode.value = '';
  modalError.value = '';
  const defaultSvc = services.value[0];
  modalForm.value = {
    serviceId: defaultSvc?._id || '',
    totalAmount: defaultSvc?.price || 0,
    scheduledDate: new Date().toISOString().split('T')[0],
    timeSlot: '08:00 - 10:00',
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    address: '',
    notes: '',
    status: 'confirmed',
    paymentStatus: 'unpaid',
  };
  modalOpen.value = true;
}

function openEditModal(booking) {
  editingBookingId.value = booking._id;
  editingCode.value = booking.bookingCode;
  modalError.value = '';
  modalForm.value = {
    serviceId: booking.service?._id || booking.service || '',
    totalAmount: booking.totalAmount,
    scheduledDate: new Date(booking.scheduledDate).toISOString().split('T')[0],
    timeSlot: booking.timeSlot,
    customerName: booking.customerSnapshot?.name || '',
    customerEmail: booking.customerSnapshot?.email || '',
    customerPhone: booking.customerSnapshot?.phone || '',
    address: booking.address || '',
    notes: booking.notes || '',
    status: booking.status,
    paymentStatus: booking.paymentStatus,
  };
  modalOpen.value = true;
}

async function saveModal() {
  savingModal.value = true;
  modalError.value = '';
  try {
    if (editingBookingId.value) {
      await api.put(`/bookings/${editingBookingId.value}`, {
        serviceId: modalForm.value.serviceId,
        totalAmount: modalForm.value.totalAmount,
        scheduledDate: modalForm.value.scheduledDate,
        timeSlot: modalForm.value.timeSlot,
        customerName: modalForm.value.customerName,
        customerPhone: modalForm.value.customerPhone,
        address: modalForm.value.address,
        notes: modalForm.value.notes,
      });
    } else {
      await api.post('/bookings', modalForm.value);
    }
    modalOpen.value = false;
    await loadBookings();
  } catch (err) {
    modalError.value = err.response?.data?.message || 'Gagal menyimpan pesanan.';
  } finally {
    savingModal.value = false;
  }
}

onMounted(async () => {
  await Promise.all([loadBookings(), loadServices()]);
});
</script>
