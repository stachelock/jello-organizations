<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :class="buttonClasses"
    @click="handleClick"
  >
    <UiLoading 
      v-if="loading" 
      :size="loadingSize" 
      :theme="loadingTheme"
      class="mr-2"
    />
    <component 
      v-if="icon && !loading" 
      :is="icon" 
      :class="iconClasses"
    />
    <span v-if="label || $slots.default">
      <slot>{{ label }}</slot>
    </span>
  </button>
</template>

<script setup lang="ts">
import { computed, type Component } from 'vue';
import UiLoading from './UiLoading.vue';

interface Props {
  label?: string;
  type?: 'button' | 'submit' | 'reset';
  theme?: 'primary' | 'secondary' | 'danger' | 'light' | 'ghost';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  icon?: Component;
  expanded?: boolean;
  centerLabel?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  type: 'button',
  theme: 'primary',
  size: 'md',
  disabled: false,
  loading: false,
  expanded: false,
  centerLabel: false
});

const emit = defineEmits<{
  click: [event: MouseEvent];
}>();

const buttonClasses = computed(() => {
  const base = [
    'inline-flex items-center font-medium rounded-lg transition-colors duration-150',
    'focus:outline-none focus:ring-2 focus:ring-offset-2',
    'disabled:opacity-50 disabled:cursor-not-allowed'
  ];

  // Size classes
  const sizes: Record<string, string> = {
    xs: 'px-2.5 py-1.5 text-xs',
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base'
  };

  // Theme classes
  const themes: Record<string, string> = {
    primary: 'bg-jello-600 text-white hover:bg-jello-700 focus:ring-jello-500',
    secondary: 'bg-gray-100 text-gray-700 hover:bg-gray-200 focus:ring-gray-500',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
    light: 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300 focus:ring-jello-500',
    ghost: 'bg-transparent text-gray-600 hover:bg-gray-100 focus:ring-gray-500'
  };

  return [
    ...base,
    sizes[props.size] || sizes.md,
    themes[props.theme] || themes.primary,
    props.expanded ? 'w-full' : '',
    props.centerLabel ? 'justify-center' : ''
  ].filter(Boolean).join(' ');
});

const iconClasses = computed(() => {
  const sizes: Record<string, string> = {
    xs: 'h-3 w-3',
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6'
  };
  return [sizes[props.size] || sizes.md, props.label ? 'mr-2' : ''].filter(Boolean).join(' ');
});

const loadingSize = computed(() => {
  const sizeMap: Record<string, 'xs' | 'sm' | 'md'> = {
    xs: 'xs',
    sm: 'xs',
    md: 'sm',
    lg: 'md'
  };
  return sizeMap[props.size] || 'sm';
});

const loadingTheme = computed(() => {
  return props.theme === 'light' || props.theme === 'ghost' || props.theme === 'secondary'
    ? 'gray'
    : 'white';
});

function handleClick(event: MouseEvent) {
  if (!props.disabled && !props.loading) {
    emit('click', event);
  }
}
</script>

