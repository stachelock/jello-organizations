import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import { useAuth } from '@/composables/useAuth';
import { redirectToAuth } from '@/services/authRedirect.service';

// Lazy-loaded views
const MainView = () => import('@/views/MainView.vue');
const AuthHandoffView = () => import('@/views/AuthHandoffView.vue');

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: MainView,
    meta: { 
      requiresAuth: false, // Allow viewing without auth, but editing requires auth
      title: 'Organizations' 
    }
  },
  {
    path: '/handoff',
    name: 'handoff',
    component: AuthHandoffView,
    meta: { 
      requiresAuth: false,
      title: 'Authenticating...'
    }
  },
  {
    path: '/university/:id',
    name: 'university-detail',
    component: MainView,
    meta: { 
      requiresAuth: false,
      title: 'University Details' 
    },
    props: (route) => ({
      entityType: 'university',
      entityId: route.params.id
    })
  },
  {
    path: '/organization/:id',
    name: 'organization-detail',
    component: MainView,
    meta: { 
      requiresAuth: false,
      title: 'Organization Details'
    },
    props: (route) => ({
      entityType: 'organization',
      entityId: route.params.id
    })
  },
  {
    path: '/msa/:id',
    name: 'msa-detail',
    component: MainView,
    meta: { 
      requiresAuth: false,
      title: 'Metro Area Details'
    },
    props: (route) => ({
      entityType: 'msa',
      entityId: route.params.id
    })
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    }
    return { top: 0 };
  }
});

// Navigation guard
router.beforeEach(async (to, from, next) => {
  // Update document title
  const baseTitle = 'Shirly • Organizations';
  document.title = to.meta.title 
    ? `${to.meta.title} | ${baseTitle}`
    : baseTitle;

  // Check if route requires authentication
  if (to.meta.requiresAuth) {
    const { isAuthenticated, isLoading } = useAuth();
    
    // Wait for auth state to be determined
    if (isLoading.value) {
      // Could show a loading state here
      await new Promise<void>(resolve => {
        const checkAuth = () => {
          if (!isLoading.value) {
            resolve();
          } else {
            setTimeout(checkAuth, 50);
          }
        };
        checkAuth();
      });
    }

    if (!isAuthenticated.value) {
      // Store the intended destination and redirect to auth
      redirectToAuth({
        returnPath: to.fullPath,
        mode: 'signin'
      });
      return; // Don't call next(), we're redirecting externally
    }
  }

  next();
});

export default router;

