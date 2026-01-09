<template>
  <div class="relative">
    <button
      type="button"
      class="inline-flex items-center gap-x-1.5 rounded-lg bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
      @click="handleShare"
    >
      <ShareIcon class="h-4 w-4 text-gray-400" />
      Share
    </button>

    <!-- Toast notification -->
    <transition
      enter-active-class="transition ease-out duration-200"
      enter-from-class="opacity-0 -translate-y-1"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition ease-in duration-150"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-1"
    >
      <div
        v-if="showToast"
        class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-nowrap rounded-lg bg-gray-900 px-3 py-1.5 text-sm text-white shadow-lg"
      >
        {{ toastMessage }}
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { ShareIcon } from '@heroicons/vue/20/solid';
import { copyToClipboard, generateShareLink } from '@/services/export.service';
import type { EntityType } from '@/types';

interface Props {
  entityType: EntityType;
  entityId: string;
}

const props = defineProps<Props>();

const showToast = ref(false);
const toastMessage = ref('');

async function handleShare() {
  const link = generateShareLink(props.entityType, props.entityId);
  
  // Try native share API first
  if (navigator.share) {
    try {
      await navigator.share({
        title: 'Shirly Organizations',
        url: link
      });
      return;
    } catch {
      // User cancelled or share failed, fall back to clipboard
    }
  }
  
  // Copy to clipboard
  const success = await copyToClipboard(link);
  
  toastMessage.value = success ? 'Link copied!' : 'Failed to copy';
  showToast.value = true;
  
  setTimeout(() => {
    showToast.value = false;
  }, 2000);
}
</script>

