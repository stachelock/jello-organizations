/**
 * App origin configuration for jello-organizations
 * Handles dev vs prod domain logic
 */

export interface AppOrigins {
  register: string;
  invitation: string;
  jello: string;
  auth: string;
  profile: string;
  organizations: string;
}

const normalizeOrigin = (value?: string | null): string | null => {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.replace(/\/+$/, '');
};

const buildLocalOrigin = (customPortOrOrigin?: string | null, fallbackPort: string = '4176'): string => {
  const trimmed = customPortOrOrigin?.trim();
  if (trimmed) {
    if (/^https?:\/\//i.test(trimmed)) {
      return trimmed.replace(/\/+$/, '');
    }
    return `http://localhost:${trimmed}`;
  }
  return `http://localhost:${fallbackPort}`;
};

const resolveOrigin = (options: {
  envOverride?: string;
  devValue?: string;
  prodFallback: string;
}): string => {
  const override = normalizeOrigin(options.envOverride);
  if (override) return override;

  if (import.meta.env.DEV) {
    return buildLocalOrigin(options.devValue);
  }

  return options.prodFallback;
};

/**
 * Get the current app origin based on environment
 */
export function getCurrentOrigin(): string {
  return resolveOrigin({
    envOverride: import.meta.env.VITE_ORGANIZATIONS_APP_URL,
    devValue: import.meta.env.VITE_ORGANIZATIONS_DEV_PORT || import.meta.env.VITE_DEV_PORT || '4185',
    prodFallback: 'https://organizations.shir.ly'
  });
}

/**
 * Get all app origins based on environment
 */
export function getAppOrigins(): AppOrigins {
  return {
    register: resolveOrigin({
      envOverride: import.meta.env.VITE_REGISTER_APP_URL,
      devValue: import.meta.env.VITE_REGISTER_DEV_PORT || '4176',
      prodFallback: 'https://register.shir.ly'
    }),
    invitation: resolveOrigin({
      envOverride: import.meta.env.VITE_INVITE_URL,
      devValue: import.meta.env.VITE_INVITATION_DEV_PORT || '4177',
      prodFallback: 'https://invite.shir.ly'
    }),
    jello: resolveOrigin({
      envOverride: import.meta.env.VITE_JELLO_APP_URL,
      devValue: import.meta.env.VITE_JELLO_DEV_PORT || '5173',
      prodFallback: 'https://app.shir.ly'
    }),
    auth: resolveOrigin({
      envOverride: import.meta.env.VITE_AUTH_APP_URL,
      devValue: import.meta.env.VITE_AUTH_DEV_PORT || '4176',
      prodFallback: 'https://auth.shir.ly'
    }),
    profile: resolveOrigin({
      envOverride: import.meta.env.VITE_PROFILE_APP_URL,
      devValue: import.meta.env.VITE_PROFILE_DEV_PORT || '4179',
      prodFallback: 'https://profile.shir.ly'
    }),
    organizations: resolveOrigin({
      envOverride: import.meta.env.VITE_ORGANIZATIONS_APP_URL,
      devValue: import.meta.env.VITE_ORGANIZATIONS_DEV_PORT || '4185',
      prodFallback: 'https://organizations.shir.ly'
    })
  };
}

