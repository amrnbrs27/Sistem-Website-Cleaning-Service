<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <p class="text-sm text-slate-500">Tambah, ubah, atau nonaktifkan layanan kebersihan yang tampil di halaman utama.</p>
      <button
        type="button"
        class="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
        @click="openModal()"
      >
        + Tambah Layanan
      </button>
    </div>

    <div class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      <div
        v-for="svc in services"
        :key="svc._id"
        class="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
      >
        <div>
          <div class="flex items-start justify-between gap-2">
            <div>
              <h3 class="text-base font-bold text-slate-900">{{ svc.name }}</h3>
              <span class="text-xs font-semibold uppercase text-slate-400">{{ svc.category }}</span>
            </div>
            <span
              class="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
              :class="svc.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'"
            >
              {{ svc.isActive ? 'Aktif' : 'Disembunyikan' }}
            </span>
          </div>

          <p class="mt-2 text-sm text-slate-600">{{ svc.shortDescription }}</p>

          <div class="mt-4 flex items-center justify-between text-sm">
            <span class="font-extrabold text-brand-600">{{ formatCurrency(svc.price) }}</span>
            <span class="text-xs text-slate-500">{{ formatDuration(svc.durationMinutes) }}</span>
          </div>
        </div>

        <div class="mt-5 flex gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            class="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            @click="openModal(svc)"
          >
            Ubah
          </button>
          <button
            type="button"
            class="rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100"
            @click="removeService(svc._id)"
          >
            Hapus
          </button>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div v-if="modalOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <form class="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-xl" @submit.prevent="saveService">
        <h3 class="text-lg font-bold text-slate-900">{{ editingId ? 'Ubah Layanan' : 'Layanan Baru' }}</h3>

        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label class="text-xs font-bold text-slate-700">Nama Layanan *</label>
            <input v-model="form.name" type="text" required class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label class="text-xs font-bold text-slate-700">Kategori</label>
            <select v-model="form.category" class="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
              <option value="residential">Hunian (Residential)</option>
              <option value="commercial">Perkantoran (Commercial)</option>
              <option value="specialized">Khusus (Specialized)</option>
            </select>
          </div>
        </div>

        <div>
          <label class="text-xs font-bold text-slate-700">Deskripsi Singkat *</label>
          <input v-model="form.shortDescription" type="text" required class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        </div>

        <div class="grid gap-3 sm:grid-cols-3">
          <div>
            <label class="text-xs font-bold text-slate-700">Harga (IDR) *</label>
            <input v-model.number="form.price" type="number" min="0" required class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label class="text-xs font-bold text-slate-700">Durasi (menit)</label>
            <input v-model.number="form.durationMinutes" type="number" min="30" required class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label class="text-xs font-bold text-slate-700">Ikon</label>
            <select v-model="form.icon" class="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
              <option value="home">Rumah</option>
              <option value="building">Kantor</option>
              <option value="sparkles">Deep Clean</option>
              <option value="hard-hat">Konstruksi</option>
            </select>
          </div>
        </div>

        <label class="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <input v-model="form.isActive" type="checkbox" class="rounded border-slate-300" />
          Tampilkan di halaman utama
        </label>

        <div class="flex justify-end gap-2 pt-2">
          <button type="button" class="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold" @click="modalOpen = false">
            Batal
          </button>
          <button type="submit" class="rounded-xl bg-brand-600 px-5 py-2 text-xs font-bold text-white hover:bg-brand-700">
            Simpan Layanan
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import api from '@/api/client';
import { formatCurrency, formatDuration } from '@/utils/format';

const services = ref([]);
const modalOpen = ref(false);
const editingId = ref(null);
const form = ref({
  name: '',
  shortDescription: '',
  category: 'residential',
  price: 250000,
  durationMinutes: 120,
  icon: 'home',
  isActive: true,
});

async function loadServices() {
  const { data } = await api.get('/services');
  services.value = data.data;
}

function openModal(svc = null) {
  if (svc) {
    editingId.value = svc._id;
    form.value = {
      name: svc.name,
      shortDescription: svc.shortDescription,
      category: svc.category,
      price: svc.price,
      durationMinutes: svc.durationMinutes,
      icon: svc.icon,
      isActive: svc.isActive,
    };
  } else {
    editingId.value = null;
    form.value = {
      name: '',
      shortDescription: '',
      category: 'residential',
      price: 250000,
      durationMinutes: 120,
      icon: 'home',
      isActive: true,
    };
  }
  modalOpen.value = true;
}

async function saveService() {
  if (editingId.value) {
    await api.put(`/services/${editingId.value}`, form.value);
  } else {
    await api.post('/services', form.value);
  }
  modalOpen.value = false;
  await loadServices();
}

async function removeService(id) {
  if (!confirm('Delete this service?')) return;
  await api.delete(`/services/${id}`);
  await loadServices();
}

onMounted(loadServices);
</script>
