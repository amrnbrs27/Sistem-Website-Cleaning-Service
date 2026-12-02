<template>
  <div class="min-h-screen bg-[#F8FAFC] text-slate-900">
    <PublicNavbar :brand="content.brand" />

    <main class="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div class="mb-6 sm:mb-8">
        <router-link to="/" class="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:underline">
          <ArrowLeft class="h-4 w-4" />
          Kembali ke Beranda
        </router-link>
        <h1 class="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Pemesanan Layanan Kebersihan
        </h1>
        <p class="mt-1 text-sm text-slate-500">
          Pilih layanan yang sesuai, tentukan jadwal kunjungan, dan unggah bukti pembayaran Anda.
        </p>
      </div>

      <!-- Step Indicator -->
      <div class="mb-8 grid grid-cols-2 gap-3 sm:max-w-md">
        <div
          class="flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-semibold"
          :class="step === 1 ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'"
        >
          <span class="flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold shadow-sm">
            1
          </span>
          Detail Pemesanan
        </div>
        <div
          class="flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-semibold"
          :class="
            step === 2
              ? 'border-brand-500 bg-brand-50 text-brand-700'
              : 'border-slate-200 bg-white text-slate-400'
          "
        >
          <span class="flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold shadow-sm">
            2
          </span>
          Bukti Pembayaran
        </div>
      </div>

      <!-- Error Banner -->
      <div v-if="errorMsg" class="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
        {{ errorMsg }}
      </div>

      <!-- STEP 1: Booking Form -->
      <div v-if="step === 1" class="grid gap-8 lg:grid-cols-12">
        <form class="space-y-6 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 lg:col-span-8" @submit.prevent="submitBooking">
          <div>
            <label class="block text-sm font-bold text-slate-800">1. Pilih Layanan *</label>
            <div class="mt-3 grid gap-3 sm:grid-cols-2">
              <button
                v-for="svc in services"
                :key="svc._id"
                type="button"
                class="flex flex-col items-start rounded-2xl border p-4 text-left transition"
                :class="
                  form.serviceId === svc._id
                    ? 'border-brand-600 bg-brand-50/60 ring-2 ring-brand-500/20'
                    : 'border-slate-200 bg-white hover:border-brand-200'
                "
                @click="form.serviceId = svc._id"
              >
                <div class="flex w-full items-center justify-between">
                  <span class="text-sm font-bold text-slate-900">{{ svc.name }}</span>
                  <span class="text-xs font-bold text-brand-600">{{ formatCurrency(svc.price) }}</span>
                </div>
                <span class="mt-1 text-xs text-slate-500">{{ svc.shortDescription }}</span>
                <span class="mt-2 text-[11px] font-medium text-slate-400">
                  Estimasi {{ formatDuration(svc.durationMinutes) }}
                </span>
              </button>
            </div>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label class="block text-sm font-bold text-slate-800" for="scheduledDate">2. Tanggal Kunjungan *</label>
              <input
                id="scheduledDate"
                v-model="form.scheduledDate"
                type="date"
                :min="minDate"
                required
                class="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            <div>
              <label class="block text-sm font-bold text-slate-800" for="timeSlot">3. Slot Waktu *</label>
              <select
                id="timeSlot"
                v-model="form.timeSlot"
                required
                class="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              >
                <option value="08:00 - 10:00">08.00 - 10.00 WIB</option>
                <option value="10:00 - 12:00">10.00 - 12.00 WIB</option>
                <option value="13:00 - 15:00">13.00 - 15.00 WIB</option>
                <option value="15:00 - 17:00">15.00 - 17.00 WIB</option>
              </select>
            </div>
          </div>

          <div class="grid gap-4 sm:grid-cols-3">
            <div>
              <label class="block text-sm font-bold text-slate-800" for="customerName">Nama Lengkap *</label>
              <input
                id="customerName"
                v-model="form.customerName"
                type="text"
                required
                placeholder="Contoh: Sarah Wijaya"
                class="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <div>
              <label class="block text-sm font-bold text-slate-800" for="customerEmail">Alamat Email *</label>
              <input
                id="customerEmail"
                v-model="form.customerEmail"
                type="email"
                required
                placeholder="sarah@contoh.id"
                class="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <div>
              <label class="block text-sm font-bold text-slate-800" for="customerPhone">Nomor WhatsApp / Telepon *</label>
              <input
                id="customerPhone"
                v-model="form.customerPhone"
                type="tel"
                required
                placeholder="0812xxxxxxxx"
                class="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
          </div>

          <div>
            <label class="block text-sm font-bold text-slate-800" for="address">Alamat Lengkap Lokasi *</label>
            <textarea
              id="address"
              v-model="form.address"
              rows="2"
              required
              placeholder="Nama jalan, nomor rumah/unit, kecamatan, kota..."
              class="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <div>
            <label class="block text-sm font-bold text-slate-800" for="notes">Catatan Tambahan (Opsional)</label>
            <textarea
              id="notes"
              v-model="form.notes"
              rows="2"
              placeholder="Area prioritas, akses masuk gedung, atau informasi hewan peliharaan..."
              class="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <button
            type="submit"
            :disabled="submitting || !form.serviceId"
            class="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
          >
            <span>{{ submitting ? 'Membuat Pesanan...' : 'Lanjutkan ke Pembayaran' }}</span>
            <ArrowRight class="h-4 w-4" />
          </button>
        </form>

        <!-- Summary Sidebar -->
        <aside class="lg:col-span-4">
          <div class="sticky top-24 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h2 class="text-lg font-bold text-slate-900">Ringkasan Pemesanan</h2>
            <div v-if="selectedService" class="mt-4 space-y-3 border-t border-slate-100 pt-4 text-sm">
              <div class="flex justify-between">
                <span class="text-slate-500">Layanan</span>
                <span class="font-bold text-slate-900">{{ selectedService.name }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Estimasi Durasi</span>
                <span class="font-medium text-slate-700">{{ formatDuration(selectedService.durationMinutes) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Tanggal</span>
                <span class="font-medium text-slate-700">{{ form.scheduledDate || '-' }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Waktu</span>
                <span class="font-medium text-slate-700">{{ form.timeSlot }}</span>
              </div>
              <div class="flex justify-between border-t border-slate-100 pt-3 text-base">
                <span class="font-bold text-slate-900">Total Tagihan</span>
                <span class="font-extrabold text-brand-600">{{ formatCurrency(selectedService.price) }}</span>
              </div>
            </div>
            <p v-else class="mt-4 text-sm text-slate-500">
              Pilih layanan kebersihan untuk melihat rincian harga dan durasi pengerjaan.
            </p>
          </div>
        </aside>
      </div>

      <!-- STEP 2: Manual Payment Upload -->
      <div v-else class="grid gap-8 lg:grid-cols-12">
        <div class="space-y-6 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
          <div v-if="!paymentSubmitted">
            <div class="rounded-2xl border border-brand-100 bg-brand-50/70 p-4">
              <div class="text-xs font-bold uppercase tracking-wider text-brand-700">Pesanan Berhasil Dibuat</div>
              <div class="mt-1 flex flex-wrap items-center justify-between gap-2">
                <span class="text-lg font-extrabold text-slate-900">{{ createdBooking.bookingCode }}</span>
                <span class="rounded-full bg-white px-3 py-1 text-xs font-bold text-brand-700 shadow-sm">
                  Total: {{ formatCurrency(createdBooking.totalAmount) }}
                </span>
              </div>
              <p class="mt-1 text-xs text-slate-600">
                Simpan kode pemesanan di atas untuk melacak status pengerjaan kapan saja.
              </p>
            </div>

            <form class="mt-6 space-y-4" @submit.prevent="submitPayment">
              <div class="grid gap-4 sm:grid-cols-2">
                <div>
                  <label class="block text-sm font-bold text-slate-800">Metode Pembayaran *</label>
                  <select
                    v-model="paymentForm.method"
                    class="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
                  >
                    <option value="bank_transfer">Transfer Bank</option>
                    <option value="qris">QRIS</option>
                    <option value="e_wallet">Dompet Digital (E-Wallet)</option>
                  </select>
                </div>
                <div>
                  <label class="block text-sm font-bold text-slate-800">Bank / Penyedia Pengirim *</label>
                  <input
                    v-model="paymentForm.senderBank"
                    type="text"
                    required
                    placeholder="Contoh: BCA / Mandiri / GoPay"
                    class="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div class="grid gap-4 sm:grid-cols-2">
                <div>
                  <label class="block text-sm font-bold text-slate-800">Nama Pemilik Rekening *</label>
                  <input
                    v-model="paymentForm.senderName"
                    type="text"
                    required
                    placeholder="Sesuai rekening pengirim"
                    class="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label class="block text-sm font-bold text-slate-800">Nomor Referensi (Opsional)</label>
                  <input
                    v-model="paymentForm.transferReference"
                    type="text"
                    placeholder="Contoh: TRX-123456"
                    class="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label class="block text-sm font-bold text-slate-800">Unggah Bukti Transfer (JPG/PNG/PDF, maks. 5MB) *</label>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  required
                  class="mt-1.5 block w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-brand-600 file:px-4 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-brand-700"
                  @change="onFileChange"
                />
              </div>

              <button
                type="submit"
                :disabled="uploadingPayment"
                class="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
              >
                <Upload class="h-4 w-4" />
                <span>{{ uploadingPayment ? 'Mengunggah Bukti...' : 'Kirim Bukti Pembayaran' }}</span>
              </button>
            </form>
          </div>

          <!-- Success State -->
          <div v-else class="py-6 text-center">
            <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 class="h-8 w-8" />
            </div>
            <h2 class="mt-4 text-2xl font-extrabold text-slate-900">Bukti Pembayaran Terkirim</h2>
            <p class="mt-2 text-sm text-slate-600">
              Pesanan <strong class="text-slate-900">{{ createdBooking.bookingCode }}</strong> sedang menunggu verifikasi manual oleh tim admin kami.
            </p>
            <div class="mt-6 flex flex-wrap justify-center gap-3">
              <router-link
                :to="{ path: '/track', query: { code: createdBooking.bookingCode, email: createdBooking.customerSnapshot.email } }"
                class="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-bold text-white hover:bg-brand-700"
              >
                Lacak Status Pesanan
                <ArrowRight class="h-4 w-4" />
              </router-link>
              <router-link
                to="/"
                class="inline-flex items-center rounded-full border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Kembali ke Beranda
              </router-link>
            </div>
          </div>
        </div>

        <!-- Payment Instructions Card -->
        <aside class="lg:col-span-5">
          <div class="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h3 class="text-lg font-bold text-slate-900">Instruksi Pembayaran</h3>
            <p class="mt-1 text-xs text-slate-500">
              {{ paymentInstructions?.qrisNote || 'Silakan transfer sesuai nominal tagihan dan unggah bukti transfer Anda.' }}
            </p>

            <div class="mt-5 space-y-3 rounded-2xl bg-slate-50 p-4 text-sm">
              <div class="flex justify-between">
                <span class="text-slate-500">Bank Tujuan</span>
                <span class="font-bold text-slate-900">{{ paymentInstructions?.bankName || 'Bank BCA' }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Nomor Rekening</span>
                <span class="font-extrabold text-brand-600">{{ paymentInstructions?.accountNumber || '8820-4419-2011' }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Atas Nama</span>
                <span class="font-bold text-slate-900">{{ paymentInstructions?.accountHolder || 'PT Clarity Services Indonesia' }}</span>
              </div>
              <div class="flex justify-between border-t border-slate-200 pt-2.5">
                <span class="text-slate-500">Total Pembayaran</span>
                <span class="font-extrabold text-slate-900">{{ formatCurrency(createdBooking?.totalAmount) }}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
    <WhatsappBubble :whatsapp-url="content.contact?.whatsappUrl" />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { ArrowLeft, ArrowRight, CheckCircle2, Upload } from 'lucide-vue-next';
import api from '@/api/client';
import PublicNavbar from '@/components/PublicNavbar.vue';
import WhatsappBubble from '@/components/WhatsappBubble.vue';
import { formatCurrency, formatDuration } from '@/utils/format';

const route = useRoute();
const content = ref({ brand: {} });
const services = ref([]);
const step = ref(1);
const errorMsg = ref('');
const submitting = ref(false);
const uploadingPayment = ref(false);
const paymentSubmitted = ref(false);

const createdBooking = ref(null);
const paymentInstructions = ref(null);

const minDate = new Date().toISOString().split('T')[0];

const form = ref({
  serviceId: '',
  scheduledDate: minDate,
  timeSlot: '08:00 - 10:00',
  customerName: '',
  customerEmail: '',
  customerPhone: '',
  address: '',
  notes: '',
});

const paymentForm = ref({
  method: 'bank_transfer',
  senderBank: '',
  senderName: '',
  transferReference: '',
  proofFile: null,
});

const selectedService = computed(() =>
  services.value.find((s) => s._id === form.value.serviceId)
);

function onFileChange(e) {
  paymentForm.value.proofFile = e.target.files?.[0] || null;
}

async function submitBooking() {
  errorMsg.value = '';
  submitting.value = true;
  try {
    const { data } = await api.post('/bookings/public', form.value);
    createdBooking.value = data.data.booking;
    paymentInstructions.value = data.data.paymentInstructions;
    paymentForm.value.senderName = form.value.customerName;
    step.value = 2;
  } catch (err) {
    errorMsg.value = err.response?.data?.message || 'Gagal membuat pemesanan.';
  } finally {
    submitting.value = false;
  }
}

async function submitPayment() {
  if (!paymentForm.value.proofFile) {
    errorMsg.value = 'Silakan pilih file bukti pembayaran.';
    return;
  }

  errorMsg.value = '';
  uploadingPayment.value = true;
  try {
    const fd = new FormData();
    fd.append('bookingCode', createdBooking.value.bookingCode);
    fd.append('method', paymentForm.value.method);
    fd.append('senderBank', paymentForm.value.senderBank);
    fd.append('senderName', paymentForm.value.senderName);
    fd.append('transferReference', paymentForm.value.transferReference);
    fd.append('amount', String(createdBooking.value.totalAmount));
    fd.append('proof', paymentForm.value.proofFile);

    await api.post('/payments/public', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    paymentSubmitted.value = true;
  } catch (err) {
    errorMsg.value = err.response?.data?.message || 'Gagal mengunggah bukti pembayaran.';
  } finally {
    uploadingPayment.value = false;
  }
}

onMounted(async () => {
  try {
    const [contentRes, servicesRes] = await Promise.all([
      api.get('/content/public'),
      api.get('/services/public'),
    ]);
    content.value = contentRes.data.data;
    services.value = servicesRes.data.data;

    const preselected = route.query.service;
    if (preselected && services.value.some((s) => s._id === preselected)) {
      form.value.serviceId = String(preselected);
    } else if (services.value.length > 0) {
      form.value.serviceId = services.value[0]._id;
    }
  } catch (err) {
    errorMsg.value = 'Gagal memuat daftar layanan.';
  }
});
</script>
