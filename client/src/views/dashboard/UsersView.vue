<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <p class="text-sm text-slate-500">
        Kelola akun staf dan admin (Admin / Staf Operasional) yang terhubung ke database MongoDB.
      </p>
      <button
        type="button"
        class="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-700"
        @click="openCreateModal"
      >
        + Tambah Akun Staf
      </button>
    </div>

    <!-- Search & Role Filter -->
    <div class="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
      <input
        v-model="filters.search"
        type="text"
        placeholder="Cari nama atau email staf..."
        class="min-w-[200px] flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
        @keyup.enter="loadUsers"
      />
      <select
        v-model="filters.role"
        class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
        @change="loadUsers"
      >
        <option value="">Semua Peran</option>
        <option value="owner">Owner</option>
        <option value="admin">Admin</option>
        <option value="staff">Staf Operasional</option>
      </select>
      <button
        type="button"
        class="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        @click="loadUsers"
      >
        Cari
      </button>
    </div>

    <div class="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="border-b border-slate-100 bg-slate-50/70 text-xs uppercase text-slate-500">
              <th class="px-5 py-3.5 font-semibold">Nama</th>
              <th class="px-5 py-3.5 font-semibold">Email</th>
              <th class="px-5 py-3.5 font-semibold">Peran</th>
              <th class="px-5 py-3.5 font-semibold">Status</th>
              <th class="px-5 py-3.5 font-semibold">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="u in users" :key="u._id" class="hover:bg-slate-50/60">
              <td class="px-5 py-4 font-bold text-slate-900">{{ u.name }}</td>
              <td class="px-5 py-4 text-slate-600">{{ u.email }}</td>
              <td class="px-5 py-4">
                <span
                  class="rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase"
                  :class="roleBadge(u.role)"
                >
                  {{ roleLabel(u.role) }}
                </span>
              </td>
              <td class="px-5 py-4">
                <span
                  class="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                  :class="u.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'"
                >
                  {{ u.isActive ? 'Aktif' : 'Nonaktif' }}
                </span>
              </td>
              <td class="px-5 py-4">
                <div v-if="u.role !== 'owner'" class="flex flex-wrap gap-2">
                  <button
                    type="button"
                    class="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    @click="openEditModal(u)"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    class="rounded-xl px-3 py-1.5 text-xs font-bold"
                    :class="
                      u.isActive
                        ? 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                        : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                    "
                    @click="toggleStatus(u)"
                  >
                    {{ u.isActive ? 'Nonaktifkan' : 'Aktifkan' }}
                  </button>
                  <button
                    type="button"
                    class="rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100"
                    @click="removeUser(u)"
                  >
                    Hapus
                  </button>
                </div>
                <span v-else class="text-xs text-slate-400">Dilindungi</span>
              </td>
            </tr>
            <tr v-if="!users.length">
              <td colspan="5" class="px-5 py-10 text-center text-slate-400">Belum ada data staf.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Create / Edit Staff Modal -->
    <div v-if="modalOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <form class="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl" @submit.prevent="saveStaff">
        <h3 class="text-lg font-bold text-slate-900">
          {{ editingId ? 'Edit Akun Staf' : 'Tambah Akun Staf Baru' }}
        </h3>
        <div v-if="errorMsg" class="rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{{ errorMsg }}</div>

        <div>
          <label class="text-xs font-bold text-slate-700">Nama Lengkap *</label>
          <input v-model="form.name" type="text" required class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        </div>
        <div v-if="!editingId">
          <label class="text-xs font-bold text-slate-700">Email *</label>
          <input v-model="form.email" type="email" required class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="text-xs font-bold text-slate-700">Peran Staf *</label>
          <select v-model="form.role" class="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
            <option value="admin">Admin (Kelola Operasional &amp; Konten)</option>
            <option value="staff">Staf Operasional (Pesanan, Pembayaran &amp; Pelanggan)</option>
          </select>
        </div>
        <div>
          <label class="text-xs font-bold text-slate-700">
            {{ editingId ? 'Kata Sandi Baru (Kosongkan jika tidak diubah)' : 'Kata Sandi (min. 6 karakter) *' }}
          </label>
          <input
            v-model="form.password"
            type="password"
            :required="!editingId"
            minlength="6"
            class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <button type="button" class="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold" @click="modalOpen = false">
            Batal
          </button>
          <button type="submit" :disabled="saving" class="rounded-xl bg-brand-600 px-5 py-2 text-xs font-bold text-white disabled:opacity-50">
            {{ saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Buat Akun' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import api from '@/api/client';

const users = ref([]);
const filters = ref({ search: '', role: '' });
const modalOpen = ref(false);
const editingId = ref(null);
const saving = ref(false);
const errorMsg = ref('');
const form = ref({ name: '', email: '', role: 'admin', password: '' });

function roleBadge(role) {
  if (role === 'owner') return 'bg-indigo-50 text-indigo-700';
  if (role === 'admin') return 'bg-brand-50 text-brand-700';
  return 'bg-sky-50 text-sky-700';
}

function roleLabel(role) {
  if (role === 'owner') return 'Owner';
  if (role === 'admin') return 'Admin';
  if (role === 'staff') return 'Staf';
  return role;
}

async function loadUsers() {
  const { data } = await api.get('/users', { params: filters.value });
  users.value = data.data;
}

function openCreateModal() {
  editingId.value = null;
  errorMsg.value = '';
  form.value = { name: '', email: '', role: 'admin', password: '' };
  modalOpen.value = true;
}

function openEditModal(u) {
  editingId.value = u._id;
  errorMsg.value = '';
  form.value = { name: u.name, email: u.email, role: u.role, password: '' };
  modalOpen.value = true;
}

async function saveStaff() {
  errorMsg.value = '';
  saving.value = true;
  try {
    if (editingId.value) {
      const payload = { name: form.value.name, role: form.value.role };
      if (form.value.password) payload.password = form.value.password;
      await api.put(`/users/${editingId.value}`, payload);
    } else {
      await api.post('/users', form.value);
    }
    modalOpen.value = false;
    await loadUsers();
  } catch (err) {
    errorMsg.value = err.response?.data?.message || 'Gagal menyimpan data staf.';
  } finally {
    saving.value = false;
  }
}

async function toggleStatus(user) {
  await api.patch(`/users/${user._id}/status`, { isActive: !user.isActive });
  await loadUsers();
}

async function removeUser(user) {
  if (!confirm(`Hapus akun staf "${user.name}"?`)) return;
  await api.delete(`/users/${user._id}`);
  await loadUsers();
}

onMounted(loadUsers);
</script>
