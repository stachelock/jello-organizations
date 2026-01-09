<template>
  <div 
    :class="[
      'inline-flex items-center justify-center',
      sizeClasses
    ]"
    role="status"
    aria-label="Loading"
  >
    <svg 
      :class="['animate-spin', colorClasses]"
      :style="{ width: svgSize, height: svgSize }"
      xmlns="http://www.w3.org/2000/svg" 
      fill="none" 
      viewBox="0 0 24 24"
    >
      <circle 
        class="opacity-25" 
        cx="12" 
        cy="12" 
        r="10" 
        stroke="currentColor" 
        stroke-width="4"
      />
      <path 
        class="opacity-75" 
        fill="currentColor" 
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
    <span class="sr-only">Loading...</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  theme?: 'primary' | 'white' | 'gray';
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  theme: 'primary'
});

const sizeClasses = computed(() => {
  const sizes: Record<string, string> = {
    xs: 'w-3 h-3',
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-12 h-12'
  };
  return sizes[props.size] || sizes.md;
});

const svgSize = computed(() => {
  const sizes: Record<string, string> = {
    xs: '12px',
    sm: '16px',
    md: '24px',
    lg: '32px',
    xl: '48px'
  };
  return sizes[props.size] || sizes.md;
});

const colorClasses = computed(() => {
  const themes: Record<string, string> = {
    primary: 'text-jello-600',
    white: 'text-white',
    gray: 'text-gray-500'
  };
  return themes[props.theme] || themes.primary;
});
</script>

