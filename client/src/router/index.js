import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/public/LandingView.vue'),
  },
  {
    path: '/book',
    name: 'book',
    component: () => import('@/views/public/BookingView.vue'),
  },
  {
    path: '/track',
    name: 'track',
    component: () => import('@/views/public/TrackBookingView.vue'),
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/auth/LoginView.vue'),
  },
  {
    path: '/dashboard',
    component: () => import('@/layouts/DashboardLayout.vue'),
    meta: { requiresAuth: true, roles: ['owner', 'admin', 'staff'] },
    children: [
      {
        path: '',
        name: 'dashboard-overview',
        component: () => import('@/views/dashboard/OverviewView.vue'),
      },
      {
        path: 'bookings',
        name: 'dashboard-bookings',
        component: () => import('@/views/dashboard/BookingsView.vue'),
      },
      {
        path: 'payments',
        name: 'dashboard-payments',
        component: () => import('@/views/dashboard/PaymentsView.vue'),
      },
      {
        path: 'services',
        name: 'dashboard-services',
        component: () => import('@/views/dashboard/ServicesView.vue'),
      },
      {
        path: 'customers',
        name: 'dashboard-customers',
        component: () => import('@/views/dashboard/CustomersView.vue'),
      },
      {
        path: 'content',
        name: 'dashboard-content',
        component: () => import('@/views/dashboard/ContentView.vue'),
      },
      {
        path: 'testimonials',
        name: 'dashboard-testimonials',
        component: () => import('@/views/dashboard/TestimonialsView.vue'),
      },
      {
        path: 'users',
        name: 'dashboard-users',
        meta: { roles: ['owner'] },
        component: () => import('@/views/dashboard/UsersView.vue'),
      },
      {
        path: 'reports',
        name: 'dashboard-reports',
        meta: { roles: ['owner'] },
        component: () => import('@/views/dashboard/ReportsView.vue'),
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to) {
    if (to.hash) {
      return { el: to.hash, behavior: 'smooth' };
    }
    return { top: 0 };
  },
});

router.beforeEach(async (to) => {
  const auth = useAuthStore();

  if (auth.token && !auth.user) {
    await auth.fetchMe();
  }

  const requiredRoles = to.matched.find((r) => r.meta?.roles)?.meta?.roles;
  const requiresAuth = to.matched.some((r) => r.meta?.requiresAuth);

  if (requiresAuth && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } };
  }

  if (requiresAuth && requiredRoles && !requiredRoles.includes(auth.user?.role)) {
    if (auth.isStaff) {
      return { name: 'dashboard-overview' };
    }
    return { name: 'home' };
  }

  // Check child-level roles (e.g. owner-only routes)
  if (to.meta?.roles && !to.meta.roles.includes(auth.user?.role)) {
    return { name: 'dashboard-overview' };
  }

  if (to.name === 'login' && auth.isStaff) {
    return { name: 'dashboard-overview' };
  }
});

export default router;
