<template>
  <div class="flex min-h-screen flex-col justify-center bg-gray-50 py-12 sm:px-6 lg:px-8">
    <div class="sm:mx-auto sm:w-full sm:max-w-md">
      <div class="mx-auto w-full max-w-md rounded-2xl bg-white p-8 shadow-xl ring-1 ring-black/5">
        <header class="space-y-2 text-center">
          <p class="text-sm uppercase tracking-wide text-jello-600">Secure handoff</p>
          <h1 class="text-2xl font-bold tracking-tight text-gray-900">Connecting your session</h1>
          <p class="text-sm text-gray-500">{{ statusMessage }}</p>
        </header>

        <div v-if="status === 'loading'" class="mt-8 flex justify-center py-6">
          <UiLoading theme="primary" size="lg" />
        </div>

        <div v-else-if="status === 'success'" class="mt-8 py-6 text-center text-sm text-gray-600">
          <p>Authentication complete. Redirecting you...</p>
        </div>

        <div v-else class="mt-8 flex flex-col items-center space-y-6">
          <div class="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 ring-8 ring-red-50">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="h-6 w-6 text-red-600">
              <path fill-rule="evenodd" d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z" clip-rule="evenodd" />
            </svg>
          </div>

          <p class="text-center text-sm text-gray-600">{{ errorMessage }}</p>
          
          <UiButton 
            label="Return to login" 
            theme="primary" 
            class="w-full"
            @click="navigateHome"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import UiLoading from '@/components/ui/UiLoading.vue';
import UiButton from '@/components/ui/UiButton.vue';
import { redeemCrossAppHandoff } from '@/services/crossAppHandoff.service';
import type { RedeemCrossAppHandoffResult } from '@/services/crossAppHandoff.service';
import { signInWithCustomToken } from 'firebase/auth';
import { auth } from '@/firebase/auth';
import { clearAuthContext, redirectToAuth } from '@/services/authRedirect.service';
import { useAppOrigins } from '@/composables/useAppOrigins';

type ViewStatus = 'loading' | 'error' | 'success';

const route = useRoute();
const { origins } = useAppOrigins();

const status = ref<ViewStatus>('loading');
const statusMessage = ref('Verifying your secure session…');
const errorMessage = ref('We were unable to validate the hand-off request.');
const isRedeeming = ref(false);
const hasRedeemedSuccessfully = ref(false);
const HANDOFF_ATTEMPT_STORAGE_PREFIX = 'cross_app_handoff_attempt:';
const handoffAttemptMemory = new Map<string, string>();

onMounted(() => {
  setTimeout(() => {
    void redeem();
  }, 100);
});

function getQueryParam(key: string): string | null {
  const value = route.query[key];
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }
  return typeof value === 'string' ? value : null;
}

function navigateHome() {
  const target = getQueryParam('target');

  const returnUrl = new URL(window.location.origin);
  returnUrl.pathname = '/handoff';
  
  if (target) returnUrl.searchParams.set('target', target);

  redirectToAuth({
    mode: 'signin',
    redirectUrl: returnUrl.toString(),
    forceLogout: true
  });
}

const isAbsoluteUrl = (value?: string | null): boolean => {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

const resolveDestination = (explicitTarget: string | null): string => {
  if (explicitTarget && isAbsoluteUrl(explicitTarget)) {
    return explicitTarget;
  }
  // Default to main view
  return window.location.origin;
};

function getAttemptStorageKey(handoffId: string): string {
  return `${HANDOFF_ATTEMPT_STORAGE_PREFIX}${handoffId}`;
}

function readAttemptId(handoffId: string): string | null {
  const key = getAttemptStorageKey(handoffId);
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      return window.sessionStorage.getItem(key);
    }
  } catch {
    // Ignore
  }
  return handoffAttemptMemory.get(key) ?? null;
}

function persistAttemptId(handoffId: string, attemptId: string): void {
  const key = getAttemptStorageKey(handoffId);
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.setItem(key, attemptId);
      return;
    }
  } catch {
    // Fall back
  }
  handoffAttemptMemory.set(key, attemptId);
}

function clearAttemptId(handoffId: string): void {
  const key = getAttemptStorageKey(handoffId);
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.removeItem(key);
    }
  } catch {
    // Ignore
  }
  handoffAttemptMemory.delete(key);
}

function generateAttemptId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

function resolveAttemptId(handoffId: string): string {
  const existing = readAttemptId(handoffId);
  if (existing) {
    return existing;
  }
  const attemptId = generateAttemptId();
  persistAttemptId(handoffId, attemptId);
  return attemptId;
}

async function redeem() {
  if (hasRedeemedSuccessfully.value) {
    console.debug('[AuthHandoffView] Handoff already redeemed.');
    return;
  }

  if (isRedeeming.value) {
    console.warn('[AuthHandoffView] Duplicate redeem attempt suppressed.');
    return;
  }

  const handoffId = getQueryParam('handoff') ?? getQueryParam('handoffId');
  const state = getQueryParam('state');
  const explicitTarget = getQueryParam('target');

  if (!handoffId || !state) {
    console.log('[AuthHandoffView] Handoff params missing', {
      hasTarget: Boolean(explicitTarget)
    });
    
    if (explicitTarget) {
      statusMessage.value = 'Redirecting…';
      status.value = 'success';
      hasRedeemedSuccessfully.value = true;
      
      setTimeout(() => {
        const targetUrl = explicitTarget.startsWith('/') 
          ? `${window.location.origin}${explicitTarget}`
          : explicitTarget;
        window.location.href = targetUrl;
      }, 500);
      return;
    }
    
    status.value = 'error';
    errorMessage.value = 'Missing hand-off parameters. Please sign in to continue.';
    return;
  }

  const attemptId = resolveAttemptId(handoffId);
  isRedeeming.value = true;

  try {
    statusMessage.value = 'Connecting your session…';
    const result = await redeemCrossAppHandoff({ handoffId, state, attemptId });
    statusMessage.value = 'Signing you in…';
    
    await signInWithCustomToken(auth, result.customToken);
    
    // Persist Descope tokens
    const sessionToken = resolveTokenField(result, ['sessionToken', 'session_token']);
    const refreshToken = resolveTokenField(result, ['refreshToken', 'refresh_token']);
    
    if (sessionToken) {
      localStorage.setItem('descope_session', sessionToken);
    }
    if (refreshToken) {
      localStorage.setItem('descope_refresh_token', refreshToken);
    }
    
    clearAuthContext();

    const destination = resolveDestination(explicitTarget);
    
    statusMessage.value = 'Redirecting…';
    status.value = 'success';
    hasRedeemedSuccessfully.value = true;
    
    setTimeout(() => {
      window.location.href = destination;
    }, 800);
  } catch (error: unknown) {
    console.error('[AuthHandoffView] Unable to redeem cross-app handoff.', error);
    const message = error instanceof Error
      ? error.message
      : 'Something went wrong while verifying your secure hand-off.';
    
    status.value = 'error';
    errorMessage.value = message;
  } finally {
    isRedeeming.value = false;
    if (handoffId) {
      clearAttemptId(handoffId);
    }
  }
}

function resolveTokenField(result: RedeemCrossAppHandoffResult, candidateKeys: string[]): string | null {
  const raw = result as Record<string, unknown>;

  for (const key of candidateKeys) {
    const value = raw[key];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }

  return null;
}
</script>

