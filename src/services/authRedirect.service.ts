import { useAppOrigins } from '@/composables/useAppOrigins';

export interface AuthContext {
  projectId?: string | null;
  returnPath?: string;
  mode?: 'signin' | 'signup';
  redirectUrl?: string;
  forceLogout?: boolean;
}

type AuthAppResolutionSource = 'env' | 'dev-port' | 'prod-fallback';

interface AuthAppResolution {
  baseUrl: string;
  host: string;
  origin: string;
  source: AuthAppResolutionSource;
  skippedSameOrigin: string | null;
}

const STORAGE_KEY = 'auth_context';
const DEFAULT_AUTH_PORTS = [4176, 4177, 4178] as const;

export function storeAuthContext(context: AuthContext): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(context));
  } catch (error) {
    console.error('[AuthRedirect] Failed to store auth context:', error);
  }
}

export function getAuthContext(): AuthContext | null {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return null;
    }
    return JSON.parse(stored) as AuthContext;
  } catch (error) {
    console.error('[AuthRedirect] Failed to retrieve auth context:', error);
    return null;
  }
}

export function clearAuthContext(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('[AuthRedirect] Failed to clear auth context:', error);
  }
}

export function resolveAuthAppUrl(): AuthAppResolution {
  const envValue = import.meta.env.VITE_AUTH_APP_URL?.trim();
  const isBrowser = typeof window !== 'undefined';
  const currentOrigin = isBrowser ? window.location.origin : import.meta.env.VITE_ORGANIZATIONS_APP_URL ?? null;
  const hostname = isBrowser ? window.location.hostname : 'localhost';
  const protocol = isBrowser ? window.location.protocol : 'http:';
  const skippedSameOrigin: string[] = [];

  const candidates: Array<{ url: string; source: AuthAppResolutionSource }> = [];
  if (envValue) {
    candidates.push({ url: envValue, source: 'env' });
  }
  if (import.meta.env.DEV) {
    DEFAULT_AUTH_PORTS.forEach(port => {
      candidates.push({ url: `${protocol}//${hostname}:${port}`, source: 'dev-port' });
    });
  }
  candidates.push({ url: 'https://auth.shir.ly', source: 'prod-fallback' });

  for (const candidate of candidates) {
    const trimmed = candidate.url.trim();
    if (!trimmed) {
      continue;
    }
    const normalized = trimmed.replace(/\/$/, '');
    let parsed: URL;
    try {
      parsed = new URL(normalized);
    } catch (error) {
      console.warn('[AuthRedirect] Ignoring invalid auth app URL candidate', {
        candidate: normalized,
        error
      });
      continue;
    }

    if (currentOrigin && parsed.origin === currentOrigin) {
      skippedSameOrigin.push(parsed.origin);
      continue;
    }

    return {
      baseUrl: normalized,
      host: parsed.host,
      origin: parsed.origin,
      source: candidate.source,
      skippedSameOrigin: skippedSameOrigin[0] ?? null
    };
  }

  const fallbackUrl = new URL('https://auth.shir.ly');
  return {
    baseUrl: 'https://auth.shir.ly',
    host: fallbackUrl.host,
    origin: fallbackUrl.origin,
    source: 'prod-fallback',
    skippedSameOrigin: skippedSameOrigin[0] ?? null
  };
}

export function buildAuthRedirectUrl(context?: AuthContext): string {
  const authResolution = resolveAuthAppUrl();
  const url = new URL(`${authResolution.baseUrl}/auth`);
  
  if (context && !context.redirectUrl) {
    const { origins } = useAppOrigins();
    const returnUrl = new URL(`${origins.value.organizations}/handoff`);
    
    if (context.returnPath) {
      returnUrl.searchParams.set('target', context.returnPath);
    } else if (typeof window !== 'undefined') {
      const currentPath = window.location.pathname + window.location.search;
      returnUrl.searchParams.set('target', currentPath || '/');
    }
    
    if (context.projectId) {
      returnUrl.searchParams.set('projectId', context.projectId);
    }
    
    context = { ...context, redirectUrl: returnUrl.toString() };
  }
  
  if (context) {
    if (context.projectId) {
      url.searchParams.set('projectId', context.projectId);
    }
    if (context.returnPath) {
      url.searchParams.set('returnPath', context.returnPath);
    }
    if (context.mode === 'signin' || context.mode === 'signup') {
      url.searchParams.set('mode', context.mode);
    }
    if (context.redirectUrl) {
      url.searchParams.set('redirectUrl', context.redirectUrl);
    }
    if (context.forceLogout) {
      url.searchParams.set('forceLogout', 'true');
    }
  }

  return url.toString();
}

export function redirectToAuth(context?: AuthContext): void {
  const url = buildAuthRedirectUrl(context);
  console.log('[AuthRedirect] Redirecting to auth app', {
    url,
    context,
    authResolution: resolveAuthAppUrl()
  });
  window.location.href = url;
}

