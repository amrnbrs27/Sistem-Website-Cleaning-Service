<template>
  <form v-if="form" class="space-y-6" @submit.prevent="saveContent">
    <div v-if="savedMsg" class="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
      {{ savedMsg }}
    </div>
    <div v-if="errorMsg" class="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
      {{ errorMsg }}
    </div>

    <!-- Website Images Section -->
    <div class="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
      <h2 class="text-base font-bold text-slate-900">Gambar Tampilan Website</h2>
      <p class="mt-1 text-xs text-slate-500">
        Unggah gambar baru (JPG/PNG/WEBP, maks. 5MB) atau masukkan URL gambar secara langsung, lalu klik Simpan Konten Website.
      </p>

      <div class="mt-5 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <!-- Logo Utama Card -->
        <div class="space-y-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
          <div class="flex items-center justify-between">
            <div class="text-xs font-bold text-slate-700">Logo Utama (Navbar &amp; Dashboard)</div>
            <button
              v-if="form.brand?.logoUrl"
              type="button"
              class="text-[11px] font-semibold text-rose-600 hover:underline"
              @click="form.brand.logoUrl = ''"
            >
              Reset Default
            </button>
          </div>
          <div class="flex h-36 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-4">
            <img
              v-if="form.brand?.logoUrl"
              :src="form.brand.logoUrl"
              alt="Logo Clarity Services"
              class="max-h-24 w-auto object-contain"
            />
            <span v-else class="text-xs font-medium text-slate-400">Menggunakan Logo SVG Default</span>
          </div>

          <label class="block">
            <span class="sr-only">Pilih logo utama</span>
            <input
              type="file"
              accept="image/*"
              class="block w-full text-xs text-slate-500 file:mr-2 file:rounded-full file:border-0 file:bg-brand-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-brand-700"
              @change="handleLogoUpload"
            />
          </label>

          <div>
            <label class="text-[11px] font-semibold text-slate-500">Atau URL Logo</label>
            <input
              v-model="form.brand.logoUrl"
              type="text"
              placeholder="Kosongkan untuk logo default"
              class="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
            />
          </div>

          <div v-if="uploadingKey === 'logoUrl'" class="text-[11px] font-semibold text-brand-600">
            Mengunggah logo...
          </div>
        </div>

        <div
          v-for="imgField in imageFields"
          :key="imgField.key"
          class="space-y-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
        >
          <div class="text-xs font-bold text-slate-700">{{ imgField.label }}</div>
          <div class="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <img
              :src="form.images[imgField.key]"
              :alt="imgField.label"
              class="h-36 w-full object-cover"
            />
          </div>

          <label class="block">
            <span class="sr-only">Pilih gambar {{ imgField.label }}</span>
            <input
              type="file"
              accept="image/*"
              class="block w-full text-xs text-slate-500 file:mr-2 file:rounded-full file:border-0 file:bg-brand-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-brand-700"
              @change="handleImageUpload(imgField.key, $event)"
            />
          </label>

          <div>
            <label class="text-[11px] font-semibold text-slate-500">Atau URL Gambar</label>
            <input
              v-model="form.images[imgField.key]"
              type="text"
              class="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
            />
          </div>

          <div v-if="uploadingKey === imgField.key" class="text-[11px] font-semibold text-brand-600">
            Mengunggah gambar...
          </div>
        </div>
      </div>
    </div>

    <div class="grid gap-6 lg:grid-cols-2">
      <!-- Hero Section -->
      <div class="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h2 class="text-base font-bold text-slate-900">Bagian Hero</h2>
        <div>
          <label class="text-xs font-bold text-slate-600">Lencana (Badge)</label>
          <input v-model="form.hero.badge" type="text" class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        </div>
        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label class="text-xs font-bold text-slate-600">Awalan Judul</label>
            <input v-model="form.hero.titlePrefix" type="text" class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label class="text-xs font-bold text-slate-600">Sorotan Judul (Biru)</label>
            <input v-model="form.hero.titleHighlight" type="text" class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
        </div>
        <div>
          <label class="text-xs font-bold text-slate-600">Subjudul</label>
          <textarea v-model="form.hero.subtitle" rows="2" class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="text-xs font-bold text-slate-600">Teks Kepercayaan</label>
          <input v-model="form.hero.trustedText" type="text" class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        </div>
      </div>

      <!-- About Section -->
      <div class="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h2 class="text-base font-bold text-slate-900">Bagian Tentang Kami</h2>
        <div>
          <label class="text-xs font-bold text-slate-600">Judul</label>
          <input v-model="form.about.title" type="text" class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="text-xs font-bold text-slate-600">Deskripsi</label>
          <textarea v-model="form.about.description" rows="3" class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        </div>
        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label class="text-xs font-bold text-slate-600">Angka Statistik</label>
            <input v-model="form.about.statValue" type="text" class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label class="text-xs font-bold text-slate-600">Label Statistik</label>
            <input v-model="form.about.statLabel" type="text" class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
        </div>
      </div>

      <!-- Contact & Brand -->
      <div class="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h2 class="text-base font-bold text-slate-900">Kontak &amp; Footer</h2>
        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label class="text-xs font-bold text-slate-600">Email</label>
            <input v-model="form.contact.email" type="email" class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label class="text-xs font-bold text-slate-600">Telepon</label>
            <input v-model="form.contact.phone" type="text" class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
        </div>
        <div>
          <label class="text-xs font-bold text-slate-600">Link / Nomor WhatsApp (Bubble Chat)</label>
          <input
            v-model="form.contact.whatsappUrl"
            type="text"
            placeholder="https://wa.me/6281234567890 atau 081234567890"
            class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <p class="mt-1 text-[11px] text-slate-400">
            Kosongkan jika ingin menyembunyikan tombol WhatsApp melayang di website.
          </p>
        </div>
        <div>
          <label class="text-xs font-bold text-slate-600">Alamat</label>
          <input v-model="form.contact.address" type="text" class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        </div>
      </div>

      <!-- Manual Payment Instructions -->
      <div class="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h2 class="text-base font-bold text-slate-900">Instruksi Transfer Bank</h2>
        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label class="text-xs font-bold text-slate-600">Nama Bank</label>
            <input v-model="form.paymentInstructions.bankName" type="text" class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label class="text-xs font-bold text-slate-600">Nomor Rekening</label>
            <input v-model="form.paymentInstructions.accountNumber" type="text" class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
        </div>
        <div>
          <label class="text-xs font-bold text-slate-600">Atas Nama</label>
          <input v-model="form.paymentInstructions.accountHolder" type="text" class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        </div>
      </div>
    </div>

    <div class="flex justify-end">
      <button
        type="submit"
        :disabled="saving"
        class="rounded-full bg-brand-600 px-7 py-3 text-sm font-bold text-white shadow-sm hover:bg-brand-700 disabled:opacity-50"
      >
        {{ saving ? 'Menyimpan...' : 'Simpan Konten Website' }}
      </button>
    </div>
  </form>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import api from '@/api/client';
import { useBrandingStore } from '@/stores/branding';

const brandingStore = useBrandingStore();

const imageFields = [
  { key: 'heroImageUrl', label: 'Foto Hero Utama (Kanan Atas)' },
  { key: 'aboutMainImageUrl', label: 'Foto Ruang Tamu (Tentang Kami)' },
  { key: 'aboutInsetImageUrl', label: 'Foto Peralatan Kebersihan (Inset)' },
];

const form = ref(null);
const saving = ref(false);
const uploadingKey = ref('');
const savedMsg = ref('');
const errorMsg = ref('');

onMounted(async () => {
  const { data } = await api.get('/content');
  const loaded = data.data;
  if (!loaded.images) {
    loaded.images = {
      heroImageUrl: '/images/hero-cleaner.jpg',
      aboutMainImageUrl: '/images/about-livingroom.jpg',
      aboutInsetImageUrl: '/images/about-supplies.jpg',
    };
  }
  form.value = loaded;
});

async function handleImageUpload(fieldKey, event) {
  const file = event.target.files?.[0];
  if (!file) return;

  errorMsg.value = '';
  uploadingKey.value = fieldKey;
  try {
    const fd = new FormData();
    fd.append('image', file);
    const { data } = await api.post('/content/upload-image', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    form.value.images[fieldKey] = data.data.url;
  } catch (err) {
    errorMsg.value = err.response?.data?.message || 'Gagal mengunggah gambar.';
  } finally {
    uploadingKey.value = '';
  }
}

async function handleLogoUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  errorMsg.value = '';
  uploadingKey.value = 'logoUrl';
  try {
    const fd = new FormData();
    fd.append('image', file);
    const { data } = await api.post('/content/upload-image', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    if (!form.value.brand) form.value.brand = {};
    form.value.brand.logoUrl = data.data.url;
  } catch (err) {
    errorMsg.value = err.response?.data?.message || 'Gagal mengunggah logo.';
  } finally {
    uploadingKey.value = '';
  }
}

async function saveContent() {
  saving.value = true;
  savedMsg.value = '';
  errorMsg.value = '';
  try {
    const { data } = await api.put('/content', form.value);
    brandingStore.setBrand(data.data?.brand);
    savedMsg.value = 'Konten, logo, dan gambar website berhasil diperbarui.';
  } catch (err) {
    errorMsg.value = err.response?.data?.message || 'Gagal menyimpan konten website.';
  } finally {
    saving.value = false;
  }
}
</script>
