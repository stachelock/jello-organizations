/**
 * Favorites Store
 * Manages user's favorite universities, organizations, and MSAs
 */

import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { EntityType, MapEntity } from '@/types';

export interface FavoriteItem {
  id: string;
  type: EntityType;
  name: string;
  addedAt: string;
}

export const useFavoritesStore = defineStore('favorites', () => {
  // State - persisted to localStorage
  const favorites = ref<FavoriteItem[]>([]);

  // Computed
  const favoriteIds = computed(() => new Set(favorites.value.map(f => f.id)));
  
  const favoriteCount = computed(() => favorites.value.length);

  const universitiesFavorites = computed(() => 
    favorites.value.filter(f => f.type === 'university')
  );

  const organizationsFavorites = computed(() => 
    favorites.value.filter(f => f.type === 'organization')
  );

  const msaFavorites = computed(() => 
    favorites.value.filter(f => f.type === 'msa')
  );

  // Actions
  function isFavorite(id: string): boolean {
    return favoriteIds.value.has(id);
  }

  function addFavorite(entity: MapEntity): void {
    if (isFavorite(entity.id)) {
      return;
    }

    favorites.value.push({
      id: entity.id,
      type: entity.type,
      name: entity.name,
      addedAt: new Date().toISOString()
    });

    console.log('[FavoritesStore] Added favorite:', entity.id);
  }

  function removeFavorite(id: string): void {
    const index = favorites.value.findIndex(f => f.id === id);
    if (index !== -1) {
      favorites.value.splice(index, 1);
      console.log('[FavoritesStore] Removed favorite:', id);
    }
  }

  function toggleFavorite(entity: MapEntity): boolean {
    if (isFavorite(entity.id)) {
      removeFavorite(entity.id);
      return false;
    } else {
      addFavorite(entity);
      return true;
    }
  }

  function clearAllFavorites(): void {
    favorites.value = [];
    console.log('[FavoritesStore] Cleared all favorites');
  }

  // Export favorites as JSON
  function exportFavorites(): string {
    return JSON.stringify(favorites.value, null, 2);
  }

  // Import favorites from JSON
  function importFavorites(json: string): boolean {
    try {
      const imported = JSON.parse(json);
      if (Array.isArray(imported)) {
        favorites.value = imported;
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  return {
    // State
    favorites,
    
    // Computed
    favoriteIds,
    favoriteCount,
    universitiesFavorites,
    organizationsFavorites,
    msaFavorites,
    
    // Actions
    isFavorite,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    clearAllFavorites,
    exportFavorites,
    importFavorites
  };
}, {
  persist: {
    key: 'organizations-favorites',
    storage: localStorage,
    paths: ['favorites']
  }
});

