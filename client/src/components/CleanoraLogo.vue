<template>
  <div class="inline-flex items-center gap-2.5 select-none">
    <img
      v-if="resolvedLogoUrl"
      :src="resolvedLogoUrl"
      :alt="resolvedName"
      class="h-10 w-auto max-w-[180px] object-contain"
    />
    <template v-else>
      <div class="flex h-10 w-10 items-center justify-center text-brand-600">
        <svg class="h-9 w-9" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.2">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M6 16.5L18 6l12 10.5V29a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V16.5z"
          />
          <circle cx="18" cy="21" r="3.2" stroke-width="2" />
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M26.5 5.5l.8 1.8 1.8.8-1.8.8-.8 1.8-.8-1.8-1.8-.8 1.8-.8.8-1.8z"
            fill="currentColor"
            stroke="none"
          />
        </svg>
      </div>
      <div class="leading-tight">
        <div class="text-xl font-extrabold tracking-tight text-[#1E3A5F]">{{ resolvedName }}</div>
        <div v-if="showTagline" class="text-[10px] font-medium tracking-wide text-slate-500">
          {{ resolvedTagline }}
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue';
import { useBrandingStore } from '@/stores/branding';

const props = defineProps({
  name: { type: String, default: '' },
  tagline: { type: String, default: '' },
  logoUrl: { type: String, default: '' },
  showTagline: { type: Boolean, default: true },
});

const branding = useBrandingStore();

onMounted(() => {
  branding.fetchBranding();
});

const resolvedName = computed(() => props.name || branding.brand.name || 'Clarity Services');
const resolvedTagline = computed(
  () => props.tagline || branding.brand.tagline || 'Ruang Bersih. Hidup Lebih Sehat.'
);
const resolvedLogoUrl = computed(() => props.logoUrl || branding.brand.logoUrl || '');
</script>
