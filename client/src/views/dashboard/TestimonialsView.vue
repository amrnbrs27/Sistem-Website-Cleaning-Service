<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <p class="text-sm text-slate-500">Kelola testimoni pelanggan yang ditampilkan di halaman utama.</p>
      <button
        type="button"
        class="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
        @click="openModal()"
      >
        + Tambah Testimoni
      </button>
    </div>

    <div class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      <div
        v-for="item in testimonials"
        :key="item._id"
        class="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
      >
        <div>
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-amber-500">★ {{ item.rating }} / 5</span>
            <span
              class="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
              :class="item.isPublished ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'"
            >
              {{ item.isPublished ? 'Ditampilkan' : 'Disembunyikan' }}
            </span>
          </div>
          <p class="mt-3 text-sm text-slate-700">"{{ item.quote }}"</p>
          <div class="mt-4 text-sm font-bold text-slate-900">{{ item.clientName }}</div>
          <div class="text-xs text-slate-500">{{ item.clientRole }}</div>
        </div>

        <div class="mt-4 flex gap-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            class="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700"
            @click="openModal(item)"
          >
            Ubah
          </button>
          <button
            type="button"
            class="rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600"
            @click="removeItem(item._id)"
          >
            Hapus
          </button>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div v-if="modalOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <form class="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl" @submit.prevent="saveItem">
        <h3 class="text-lg font-bold text-slate-900">{{ editingId ? 'Ubah Testimoni' : 'Tambah Testimoni' }}</h3>

        <div>
          <label class="text-xs font-bold text-slate-700">Nama Pelanggan *</label>
          <input v-model="form.clientName" type="text" required class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        </div>
        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label class="text-xs font-bold text-slate-700">Profesi / Status *</label>
            <input v-model="form.clientRole" type="text" required placeholder="cth: Pemilik Rumah" class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label class="text-xs font-bold text-slate-700">Penilaian (1-5)</label>
            <input v-model.number="form.rating" type="number" min="1" max="5" required class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
        </div>
        <div>
          <label class="text-xs font-bold text-slate-700">Ulasan *</label>
          <textarea v-model="form.quote" rows="3" required class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        </div>
        <label class="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <input v-model="form.isPublished" type="checkbox" class="rounded border-slate-300" />
          Tampilkan di halaman utama
        </label>

        <div class="flex justify-end gap-2">
          <button type="button" class="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold" @click="modalOpen = false">
            Batal
          </button>
          <button type="submit" class="rounded-xl bg-brand-600 px-5 py-2 text-xs font-bold text-white">
            Simpan
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import api from '@/api/client';

const testimonials = ref([]);
const modalOpen = ref(false);
const editingId = ref(null);
const form = ref({
  clientName: '',
  clientRole: '',
  quote: '',
  rating: 5,
  isPublished: true,
});

async function loadTestimonials() {
  const { data } = await api.get('/testimonials');
  testimonials.value = data.data;
}

function openModal(item = null) {
  if (item) {
    editingId.value = item._id;
    form.value = {
      clientName: item.clientName,
      clientRole: item.clientRole,
      quote: item.quote,
      rating: item.rating,
      isPublished: item.isPublished,
    };
  } else {
    editingId.value = null;
    form.value = { clientName: '', clientRole: '', quote: '', rating: 5, isPublished: true };
  }
  modalOpen.value = true;
}

async function saveItem() {
  if (editingId.value) {
    await api.put(`/testimonials/${editingId.value}`, form.value);
  } else {
    await api.post('/testimonials', form.value);
  }
  modalOpen.value = false;
  await loadTestimonials();
}

async function removeItem(id) {
  if (!confirm('Delete this testimonial?')) return;
  await api.delete(`/testimonials/${id}`);
  await loadTestimonials();
}

onMounted(loadTestimonials);
</script>
