<template>
  <button
    type="button"
    :class="[
      'inline-flex items-center justify-center rounded-full p-2 transition-colors',
      isFavorited
        ? 'text-red-500 hover:text-red-600 bg-red-50 hover:bg-red-100'
        : 'text-gray-400 hover:text-gray-500 bg-gray-50 hover:bg-gray-100'
    ]"
    :title="isFavorited ? 'Remove from favorites' : 'Add to favorites'"
    @click="handleToggle"
  >
    <HeartSolidIcon v-if="isFavorited" class="h-5 w-5" />
    <HeartOutlineIcon v-else class="h-5 w-5" />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { HeartIcon as HeartOutlineIcon } from '@heroicons/vue/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/vue/24/solid';
import { useFavoritesStore } from '@/store/favorites.store';
import type { MapEntity } from '@/types';

interface Props {
  entity: MapEntity;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  'toggle': [isFavorited: boolean];
}>();

const favoritesStore = useFavoritesStore();

const isFavorited = computed(() => favoritesStore.isFavorite(props.entity.id));

function handleToggle() {
  const newState = favoritesStore.toggleFavorite(props.entity);
  emit('toggle', newState);
}
</script>

