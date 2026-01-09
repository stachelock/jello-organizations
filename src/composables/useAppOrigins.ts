import { computed } from 'vue';
import { getAppOrigins, getCurrentOrigin, type AppOrigins } from '@/config/appOrigins';

/**
 * Composable for accessing app origins
 */
export function useAppOrigins() {
  const origins = computed<AppOrigins>(() => getAppOrigins());
  const currentOrigin = computed<string>(() => getCurrentOrigin());
  
  const appUrl = computed<string>(() => {
    const o = getAppOrigins();
    return o.jello || import.meta.env.VITE_JELLO_APP_URL || 'https://app.shir.ly';
  });
  
  const organizationsUrl = computed<string>(() => {
    const o = getAppOrigins();
    return o.organizations || import.meta.env.VITE_ORGANIZATIONS_APP_URL || 'https://organizations.shir.ly';
  });

  return {
    origins,
    currentOrigin,
    appUrl,
    organizationsUrl
  };
}

