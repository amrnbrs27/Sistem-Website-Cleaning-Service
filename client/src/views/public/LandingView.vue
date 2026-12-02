<template>
  <div class="min-h-screen bg-[#F7F9FC] text-slate-900">
    <!-- Hero Wrapper with Transparent Navbar + Full-Bleed Right Photo -->
    <section id="home" class="relative overflow-hidden bg-gradient-to-br from-[#F4F8FF] via-[#F7FAFF] to-[#EBF3FF]">
      <PublicNavbar :brand="content.brand" :transparent="true" />

      <!-- Mobile/Tablet Hero Background Image with readability overlay -->
      <div class="pointer-events-none absolute inset-0 z-0 lg:hidden">
        <img
          :src="content.images?.heroImageUrl || '/images/hero-cleaner.jpg'"
          alt="Tim profesional Clarity Services"
          class="h-full w-full object-cover object-[75%_20%] opacity-90"
        />
        <div
          class="absolute inset-0 bg-gradient-to-b from-[#F4F8FF]/75 via-white/60 to-[#EBF3FF]/80"
        />
      </div>

      <!-- Full-bleed right hero photo (extends behind navbar on desktop) -->
      <div class="pointer-events-none relative hidden lg:block">
        <div class="absolute right-0 top-0 h-[620px] w-[56%]">
          <img
            :src="content.images?.heroImageUrl || '/images/hero-cleaner.jpg'"
            alt="Tim profesional Clarity Services membersihkan ruangan"
            class="h-full w-full object-cover object-center"
          />
          <!-- Curved ice-blue & white organic wave masking the left edge of the photo -->
          <svg
            class="absolute inset-y-0 left-0 h-full w-48 text-[#F5F8FF]"
            viewBox="0 0 180 620"
            preserveAspectRatio="none"
            fill="none"
          >
            <path d="M0 0H145C65 180 55 410 175 620H0V0Z" fill="currentColor" />
            <path
              d="M145 0C65 180 55 410 175 620"
              stroke="#DCEBFF"
              stroke-width="28"
              stroke-opacity="0.7"
            />
          </svg>
        </div>
      </div>

      <div class="relative z-10 mx-auto max-w-7xl px-4 pb-16 pt-24 sm:px-6 sm:pb-24 sm:pt-28 lg:px-8 lg:pb-32 lg:pt-32">
        <div class="max-w-xl">
          <div
            class="inline-flex items-center gap-2 rounded-full bg-[#E6F0FF] px-3.5 py-1.5 text-xs font-semibold text-brand-700"
          >
            <Sparkles class="h-3.5 w-3.5 text-brand-600" />
            <span>{{ content.hero?.badge || 'Layanan Kebersihan Profesional' }}</span>
          </div>

          <h1 class="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-[#0F1E36] sm:mt-5 sm:text-5xl lg:text-[54px] lg:leading-[1.12]">
            {{ content.hero?.titlePrefix || 'Ruang Lebih Bersih untuk' }}
            <span class="text-brand-600">
              {{ content.hero?.titleHighlight || 'Hidup Lebih Sehat' }}
            </span>
          </h1>

          <p class="mt-4 max-w-md text-sm leading-relaxed text-slate-600 sm:mt-5 sm:text-[17px]">
            {{
              content.hero?.subtitle ||
              'Layanan kebersihan tepercaya, profesional, dan terjangkau untuk hunian maupun kantor Anda.'
            }}
          </p>

          <div class="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <router-link
              to="/book"
              class="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-700 sm:w-auto"
            >
              <span>{{ content.hero?.primaryCtaText || 'Pesan Sekarang' }}</span>
              <ArrowRight class="h-4 w-4" />
            </router-link>

            <a
              href="#about"
              class="inline-flex w-full items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 shadow-xs transition hover:border-brand-200 hover:text-brand-600 sm:w-auto"
            >
              <Play class="h-3.5 w-3.5 fill-brand-600 text-brand-600" />
              <span>{{ content.hero?.secondaryCtaText || 'Pelajari Lebih Lanjut' }}</span>
            </a>
          </div>

          <!-- Trusted avatars row -->
          <div class="mt-8 flex items-center gap-3.5 sm:mt-9">
            <div class="flex -space-x-2.5">
              <div
                v-for="(person, idx) in heroAvatars"
                :key="idx"
                class="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white text-xs font-bold text-white shadow-sm"
                :class="person.bg"
              >
                {{ person.initials }}
              </div>
            </div>
            <p class="text-xs font-medium text-slate-700 sm:text-sm">
              {{ content.hero?.trustedText || 'Dipercaya oleh 10.000+ pelanggan setia' }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Floating Highlights Strip (matching 4-column bar in mockup) -->
    <section class="relative z-20 -mt-6 px-4 sm:-mt-10 sm:px-6 lg:px-8">
      <div class="mx-auto max-w-6xl rounded-2xl border border-slate-100 bg-white px-4 py-4 shadow-card sm:px-6 sm:py-5">
        <div class="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4 lg:divide-x lg:divide-slate-100">
          <div
            v-for="(item, index) in content.highlights"
            :key="index"
            class="flex items-center gap-3.5 lg:pl-4 first:lg:pl-0"
          >
            <div
              class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
              :class="highlightIconBg(item.icon)"
            >
              <component :is="resolveIcon(item.icon)" class="h-5 w-5" />
            </div>
            <div>
              <div class="text-sm font-bold text-slate-900">{{ item.title }}</div>
              <div class="text-xs text-slate-500">{{ item.subtitle }}</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- About Section (Photo Collage + Center Copy + 3 Right Pillars) -->
    <section id="about" class="py-20 lg:py-24">
      <div class="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <!-- Left Photo Collage -->
        <div class="relative lg:col-span-5">
          <div class="relative pb-10 pr-6 sm:pb-12 sm:pr-10">
            <!-- Main Living Room Photo -->
            <div class="overflow-hidden rounded-3xl border-4 border-white bg-white shadow-card">
              <img
                :src="content.images?.aboutMainImageUrl || '/images/about-livingroom.jpg'"
                alt="Ruang tamu bersih oleh Clarity Services"
                class="h-60 w-full object-cover sm:h-80 lg:h-[340px]"
              />
            </div>

            <!-- Floating 5M+ Happy Clients Badge -->
            <div
              class="absolute right-0 top-4 flex items-center gap-2.5 rounded-2xl border border-slate-100 bg-white px-3.5 py-2.5 shadow-card sm:right-2 sm:top-6 sm:gap-3 sm:px-4 sm:py-3"
            >
              <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600 sm:h-10 sm:w-10">
                <Users class="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div>
                <div class="text-base font-extrabold leading-none text-slate-900 sm:text-lg">
                  {{ content.about?.statValue || '10K+' }}
                </div>
                <div class="mt-0.5 text-[10px] font-medium text-slate-500 sm:text-[11px]">
                  {{ content.about?.statLabel || 'Pelanggan Puas' }}
                </div>
              </div>
            </div>

            <!-- Overlapping Inset Cleaning Supplies Photo -->
            <div
              class="absolute bottom-0 right-0 w-36 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-lg sm:w-48 md:w-52"
            >
              <img
                :src="content.images?.aboutInsetImageUrl || '/images/about-supplies.jpg'"
                alt="Eco-friendly cleaning supplies bucket"
                class="h-24 w-full object-cover sm:h-32 md:h-36"
              />
            </div>
          </div>
        </div>

        <!-- Center Copy -->
        <div class="lg:col-span-4">
          <span
            class="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-700"
          >
            <Sparkles class="h-3 w-3" />
            {{ content.about?.badge || 'Tentang Clarity Services' }}
          </span>
          <h2 class="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-[34px] sm:leading-[1.18]">
            {{ content.about?.title || 'Lebih dari Sekadar Layanan Kebersihan' }}
          </h2>
          <p class="mt-4 text-sm leading-relaxed text-slate-600">
            {{
              content.about?.description ||
              'Berpengalaman sejak tahun 2010, kami berkomitmen menghadirkan layanan kebersihan terbaik melalui tenaga kerja terlatih, peralatan modern, serta dedikasi penuh untuk menciptakan lingkungan yang lebih bersih dan sehat.'
            }}
          </p>
        </div>

        <!-- Right 3 Feature Rows -->
        <div class="grid gap-3 sm:grid-cols-3 lg:col-span-3 lg:grid-cols-1 lg:gap-4">
          <div
            v-for="(pillar, idx) in content.about?.pillars || []"
            :key="idx"
            class="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-white p-4 shadow-xs transition hover:border-brand-100 hover:shadow-sm"
          >
            <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600">
              <component :is="resolveIcon(pillar.icon)" class="h-5 w-5" />
            </div>
            <div>
              <div class="text-sm font-bold text-slate-900">{{ pillar.title }}</div>
              <div class="mt-0.5 text-xs text-slate-500">{{ pillar.subtitle }}</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Services Section -->
    <section id="services" class="bg-white py-20 lg:py-24">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-2xl text-center">
          <span class="inline-flex rounded-full bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-700">
            {{ content.servicesSection?.badge || 'Layanan Kami' }}
          </span>
          <h2 class="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {{ content.servicesSection?.title || 'Solusi Kebersihan Menyeluruh' }}
          </h2>
          <p class="mt-3 text-sm text-slate-600 sm:text-base">
            {{ content.servicesSection?.subtitle || 'Dari hunian pribadi hingga ruang perkantoran, kami siap melayani Anda.' }}
          </p>
        </div>

        <div v-if="loadingServices" class="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div v-for="i in 4" :key="i" class="h-48 animate-pulse rounded-2xl bg-slate-100" />
        </div>

        <div v-else class="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <router-link
            v-for="service in services"
            :key="service._id"
            :to="{ path: '/book', query: { service: service._id } }"
            class="group flex flex-col justify-between rounded-2xl border border-slate-100 bg-[#F8FAFC] p-6 transition hover:-translate-y-1 hover:border-brand-200 hover:bg-white hover:shadow-card"
          >
            <div>
              <div
                class="flex h-12 w-12 items-center justify-center rounded-2xl"
                :class="accentClasses(service.accentColor)"
              >
                <component :is="resolveIcon(service.icon)" class="h-6 w-6" />
              </div>

              <h3 class="mt-5 text-base font-bold text-slate-900 group-hover:text-brand-600">
                {{ service.name }}
              </h3>
              <p class="mt-1.5 text-xs leading-relaxed text-slate-500">
                {{ service.shortDescription }}
              </p>
            </div>

            <div class="mt-6 flex items-center justify-between pt-2">
              <div>
                <div class="text-sm font-extrabold text-slate-900">
                  {{ formatCurrency(service.price) }}
                </div>
                <div class="text-[11px] text-slate-400">
                  {{ formatDuration(service.durationMinutes) }}
                </div>
              </div>
              <span
                class="flex h-8 w-8 items-center justify-center rounded-full bg-white text-brand-600 shadow-sm transition group-hover:bg-brand-600 group-hover:text-white"
              >
                <ArrowRight class="h-4 w-4" />
              </span>
            </div>
          </router-link>
        </div>
      </div>
    </section>

    <!-- Testimonials Section -->
    <section id="testimonials" class="py-20 lg:py-24">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span class="inline-flex rounded-full bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-700">
              {{ content.testimonialsSection?.badge || 'Testimoni' }}
            </span>
            <h2 class="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {{ content.testimonialsSection?.title || 'Kata Pelanggan Kami' }}
            </h2>
          </div>

          <div class="flex items-center gap-2">
            <button
              type="button"
              class="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-brand-300 hover:text-brand-600"
              aria-label="Previous testimonials"
              @click="prevTestimonials"
            >
              <ArrowLeft class="h-4 w-4" />
            </button>
            <button
              type="button"
              class="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-brand-300 hover:text-brand-600"
              aria-label="Next testimonials"
              @click="nextTestimonials"
            >
              <ArrowRight class="h-4 w-4" />
            </button>
          </div>
        </div>

        <div class="mt-8 grid gap-5 sm:mt-10 sm:grid-cols-2 lg:grid-cols-3">
          <div
            v-for="(item, idx) in visibleTestimonials"
            :key="item._id"
            class="flex flex-col justify-between rounded-2xl border border-slate-100 bg-white p-6 shadow-xs"
          >
            <div>
              <div class="text-2xl font-black leading-none text-brand-200">“</div>
              <p class="mt-2 text-sm leading-relaxed text-slate-700">
                "{{ item.quote }}"
              </p>
            </div>

            <div class="mt-6 flex items-center justify-between pt-3">
              <div class="flex items-center gap-3">
                <div
                  class="flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold text-white shadow-xs"
                  :class="avatarColor(idx)"
                >
                  {{ initials(item.clientName) }}
                </div>
                <div>
                  <div class="text-sm font-bold text-slate-900">{{ item.clientName }}</div>
                  <div class="text-xs text-slate-500">{{ item.clientRole }}</div>
                </div>
              </div>
              <div class="flex items-center gap-0.5 text-amber-400">
                <Star v-for="n in item.rating || 5" :key="n" class="h-3.5 w-3.5 fill-amber-400" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Bottom CTA Banner -->
    <section class="pb-16">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#DCEBFF] via-[#E8F2FF] to-[#CFE3FF] px-6 py-8 sm:px-10 sm:py-10"
        >
          <div class="relative z-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div class="flex items-center gap-5">
              <div class="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/80 text-brand-600 shadow-sm sm:flex">
                <Home class="h-7 w-7" />
              </div>
              <div>
                <h3 class="text-xl font-extrabold text-slate-900 sm:text-2xl">
                  {{ content.ctaBanner?.title || 'Siap Memiliki Ruang yang Lebih Bersih & Sehat?' }}
                </h3>
                <p class="mt-1 text-sm text-slate-600">
                  {{
                    content.ctaBanner?.subtitle ||
                    'Jadwalkan layanan kebersihan Anda hari ini dan rasakan perbedaannya.'
                  }}
                </p>
              </div>
            </div>

            <router-link
              to="/book"
              class="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-slate-900 shadow-sm transition hover:bg-brand-600 hover:text-white sm:w-auto"
            >
              <span>{{ content.ctaBanner?.buttonText || 'Pesan Sekarang' }}</span>
              <ArrowRight class="h-4 w-4" />
            </router-link>
          </div>
        </div>
      </div>
    </section>

    <PublicFooter :brand="content.brand" :contact="content.contact" />
    <WhatsappBubble :whatsapp-url="content.contact?.whatsappUrl" />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  HardHat,
  Headphones,
  Home,
  Leaf,
  Play,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Zap,
} from 'lucide-vue-next';
import api from '@/api/client';
import PublicNavbar from '@/components/PublicNavbar.vue';
import PublicFooter from '@/components/PublicFooter.vue';
import WhatsappBubble from '@/components/WhatsappBubble.vue';
import { formatCurrency, formatDuration } from '@/utils/format';

const heroAvatars = [
  { initials: 'SW', bg: 'bg-gradient-to-br from-brand-500 to-sky-500' },
  { initials: 'BS', bg: 'bg-gradient-to-br from-sky-500 to-cyan-500' },
  { initials: 'DL', bg: 'bg-gradient-to-br from-indigo-500 to-blue-500' },
  { initials: 'RA', bg: 'bg-gradient-to-br from-emerald-500 to-teal-500' },
];

const content = ref({
  brand: {},
  hero: {},
  highlights: [],
  about: { pillars: [] },
  servicesSection: {},
  testimonialsSection: {},
  ctaBanner: {},
  contact: {},
});
const services = ref([]);
const testimonials = ref([]);
const loadingServices = ref(true);
const testimonialOffset = ref(0);

const visibleTestimonials = computed(() => {
  if (testimonials.value.length <= 3) return testimonials.value;
  const list = [];
  for (let i = 0; i < 3; i += 1) {
    list.push(testimonials.value[(testimonialOffset.value + i) % testimonials.value.length]);
  }
  return list;
});

function prevTestimonials() {
  if (!testimonials.value.length) return;
  testimonialOffset.value =
    (testimonialOffset.value - 1 + testimonials.value.length) % testimonials.value.length;
}

function nextTestimonials() {
  if (!testimonials.value.length) return;
  testimonialOffset.value = (testimonialOffset.value + 1) % testimonials.value.length;
}

function initials(name) {
  return (name || 'CL')
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
}

function avatarColor(idx) {
  const palette = [
    'bg-gradient-to-br from-brand-500 to-sky-500',
    'bg-gradient-to-br from-sky-500 to-indigo-500',
    'bg-gradient-to-br from-amber-500 to-orange-500',
  ];
  return palette[idx % palette.length];
}

function highlightIconBg(icon) {
  if (icon === 'leaf') return 'bg-emerald-50 text-emerald-600';
  if (icon === 'zap') return 'bg-sky-50 text-brand-600';
  return 'bg-brand-50 text-brand-600';
}

function resolveIcon(name) {
  const icons = {
    home: Home,
    building: Building2,
    sparkles: Sparkles,
    'hard-hat': HardHat,
    shield: ShieldCheck,
    zap: Zap,
    leaf: Leaf,
    headphones: Headphones,
    users: Users,
    'check-circle': CheckCircle2,
  };
  return icons[name] || Sparkles;
}

function accentClasses(color) {
  const map = {
    blue: 'bg-brand-50 text-brand-600',
    sky: 'bg-sky-50 text-sky-600',
    indigo: 'bg-indigo-50 text-indigo-600',
    amber: 'bg-amber-50 text-amber-600',
    emerald: 'bg-emerald-50 text-emerald-600',
  };
  return map[color] || 'bg-brand-50 text-brand-600';
}

onMounted(async () => {
  try {
    const [contentRes, servicesRes, testimonialsRes] = await Promise.all([
      api.get('/content/public'),
      api.get('/services/public'),
      api.get('/testimonials/public'),
    ]);
    content.value = contentRes.data.data;
    services.value = servicesRes.data.data;
    testimonials.value = testimonialsRes.data.data;
  } catch (err) {
    console.error('Failed to load landing data:', err);
  } finally {
    loadingServices.value = false;
  }
});
</script>
