<template>
  <div class="flex h-full flex-col">
    <!-- Search Header -->
    <div class="border-b border-gray-200 bg-white px-4 py-3">
      <!-- Search Input -->
      <div class="relative">
        <MagnifyingGlassIcon 
          class="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
        />
        <input
          ref="searchInputRef"
          v-model="searchQuery"
          type="text"
          :placeholder="searchPlaceholder"
          class="block w-full rounded-lg border-0 bg-gray-100 py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder:text-gray-500 focus:bg-white focus:ring-2 focus:ring-jello-500"
          @input="handleSearchInput"
          @keydown.enter="handleSearchSubmit"
        />
        <button
          v-if="searchQuery"
          type="button"
          class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          @click="clearSearch"
        >
          <XMarkIcon class="h-5 w-5" />
        </button>
      </div>

      <!-- View Mode Toggle -->
      <div class="mt-3 flex space-x-1 rounded-lg bg-gray-100 p-1">
        <button
          v-for="mode in viewModes"
          :key="mode.value"
          :class="[
            'flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
            currentViewMode === mode.value
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          ]"
          @click="setViewMode(mode.value)"
        >
          {{ mode.label }}
        </button>
      </div>

      <!-- Filter by Map Bounds Toggle -->
      <div class="mt-3 flex items-center justify-between">
        <span class="text-sm text-gray-600">Filter by map bounds</span>
        <button
          type="button"
          role="switch"
          :aria-checked="filterByBounds"
          :class="[
            'relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-jello-500 focus:ring-offset-2',
            filterByBounds ? 'bg-jello-600' : 'bg-gray-200'
          ]"
          @click="toggleFilterByBounds"
        >
          <span
            :class="[
              'pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out',
              filterByBounds ? 'translate-x-4' : 'translate-x-0'
            ]"
          />
        </button>
      </div>
    </div>

    <!-- Results List -->
    <div class="flex-1 overflow-y-auto">
      <!-- Loading State -->
      <div v-if="isLoading" class="flex items-center justify-center py-12">
        <UiLoading size="lg" theme="primary" />
      </div>

      <!-- Empty State -->
      <div v-else-if="displayResults.length === 0" class="py-12 text-center">
        <BuildingLibraryIcon class="mx-auto h-12 w-12 text-gray-300" />
        <p class="mt-4 text-sm text-gray-500">
          {{ searchQuery ? 'No results found' : 'No data available' }}
        </p>
        <p v-if="searchQuery" class="mt-1 text-xs text-gray-400">
          Try adjusting your search or filters
        </p>
      </div>

      <!-- Results -->
      <ul v-else class="divide-y divide-gray-100">
        <li
          v-for="result in displayResults"
          :key="result.id"
          class="group cursor-pointer px-4 py-3 hover:bg-gray-50"
          @click="handleResultClick(result)"
        >
          <div class="grid grid-cols-[auto_1fr_auto_auto] items-center gap-3">
            <!-- Type Icon -->
            <div 
              :class="[
                'flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg',
                getTypeBackground(result.type)
              ]"
            >
              <component 
                :is="getTypeIcon(result.type)" 
                :class="['h-5 w-5', getTypeIconColor(result.type)]"
              />
            </div>

            <!-- Content -->
            <div class="min-w-0">
              <p class="truncate text-sm font-medium text-gray-900 group-hover:text-jello-600">
                {{ result.name }}
              </p>
              <p class="mt-0.5 truncate text-sm text-gray-500">
                {{ result.subtitle || getResultSubtitle(result) }}
              </p>
            </div>

            <!-- Badge - Always aligned right -->
            <span 
              :class="[
                'flex-shrink-0 inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap',
                getTypeBadgeClasses(result.type)
              ]"
            >
              {{ getTypeLabel(result.type) }}
            </span>

            <!-- Arrow -->
            <ChevronRightIcon class="h-5 w-5 flex-shrink-0 text-gray-300 group-hover:text-gray-400" />
          </div>
        </li>
      </ul>

      <!-- Load More -->
      <div v-if="hasMoreResults" class="border-t border-gray-100 px-4 py-3">
        <button
          type="button"
          class="w-full rounded-lg border border-gray-200 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
          @click="loadMore"
        >
          Load more results
        </button>
      </div>
    </div>

    <!-- Footer Stats -->
    <div class="border-t border-gray-200 bg-gray-50 px-4 py-2">
      <p class="text-xs text-gray-500">
        Showing {{ displayResults.length }} of {{ totalResults }} results
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { 
  MagnifyingGlassIcon, 
  XMarkIcon, 
  ChevronRightIcon,
  BuildingLibraryIcon,
  BuildingOffice2Icon,
  MapIcon
} from '@heroicons/vue/24/outline';
import { useOrganizationsStore, type ViewMode } from '@/store/organizations.store';
import type { MapEntity, EntityType } from '@/types';
import UiLoading from '@/components/ui/UiLoading.vue';
import debounce from 'lodash/debounce';

// Emits
const emit = defineEmits<{
  'select': [entity: MapEntity];
  'view-mode-change': [mode: ViewMode];
}>();

// Store
const organizationsStore = useOrganizationsStore();

// State
const searchInputRef = ref<HTMLInputElement | null>(null);
const searchQuery = ref('');
const displayLimit = ref(50);

// View modes
const viewModes: { value: ViewMode; label: string }[] = [
  { value: 'universities', label: 'Universities' },
  { value: 'msa', label: 'Metro Areas' },
  { value: 'all', label: 'All' }
];

// Computed
const currentViewMode = computed(() => organizationsStore.currentViewMode);
const filterByBounds = computed(() => organizationsStore.filterByBounds);
const isLoading = computed(() => organizationsStore.isLoading);
const totalResults = computed(() => organizationsStore.totalResults);

const searchPlaceholder = computed(() => {
  switch (currentViewMode.value) {
    case 'universities':
      return 'Search universities...';
    case 'msa':
      return 'Search metro areas...';
    default:
      return 'Search all...';
  }
});

const displayResults = computed((): MapEntity[] => {
  const allResults = organizationsStore.mapMarkers;
  return allResults.slice(0, displayLimit.value);
});

const hasMoreResults = computed(() => {
  return organizationsStore.mapMarkers.length > displayLimit.value;
});

// Methods
function setViewMode(mode: ViewMode) {
  organizationsStore.setViewMode(mode);
  // If there was an active search, refresh with that query for the new mode
  // If no search, refresh with empty query to get all results
  organizationsStore.searchEntities(searchQuery.value);
  displayLimit.value = 50; // Reset display limit when switching modes
  emit('view-mode-change', mode);
}

function toggleFilterByBounds() {
  organizationsStore.setFilterByBounds(!filterByBounds.value);
}

const debouncedSearch = debounce((query: string) => {
  organizationsStore.searchEntities(query);
}, 300);

function handleSearchInput() {
  debouncedSearch(searchQuery.value);
}

function handleSearchSubmit() {
  organizationsStore.searchEntities(searchQuery.value);
}

function clearSearch() {
  searchQuery.value = '';
  displayLimit.value = 50; // Reset the display limit
  organizationsStore.searchEntities(''); // Re-fetch all data with empty query
}

function handleResultClick(result: MapEntity) {
  emit('select', result);
  
  // Also select in store
  const data = getEntityData(result);
  if (data) {
    organizationsStore.selectEntity(result.type, data);
  }
}

function getEntityData(entity: MapEntity) {
  switch (entity.type) {
    case 'university':
      return organizationsStore.universities.find(u => u.id === entity.id);
    case 'msa':
      return organizationsStore.msas.find(m => m.id === entity.id);
    case 'organization':
      return organizationsStore.organizations.find(o => o.id === entity.id);
    default:
      return null;
  }
}

function loadMore() {
  displayLimit.value += 50;
}

// Type helpers
function getTypeIcon(type: EntityType) {
  switch (type) {
    case 'university':
      return BuildingLibraryIcon;
    case 'msa':
      return MapIcon;
    case 'organization':
      return BuildingOffice2Icon;
    default:
      return BuildingLibraryIcon;
  }
}

function getTypeBackground(type: EntityType): string {
  switch (type) {
    case 'university':
      return 'bg-blue-50';
    case 'msa':
      return 'bg-purple-50';
    case 'organization':
      return 'bg-green-50';
    default:
      return 'bg-gray-50';
  }
}

function getTypeIconColor(type: EntityType): string {
  switch (type) {
    case 'university':
      return 'text-blue-600';
    case 'msa':
      return 'text-purple-600';
    case 'organization':
      return 'text-green-600';
    default:
      return 'text-gray-600';
  }
}

function getTypeBadgeClasses(type: EntityType): string {
  switch (type) {
    case 'university':
      return 'bg-blue-100 text-blue-700';
    case 'msa':
      return 'bg-purple-100 text-purple-700';
    case 'organization':
      return 'bg-green-100 text-green-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
}

function getTypeLabel(type: EntityType): string {
  switch (type) {
    case 'university':
      return 'University';
    case 'msa':
      return 'Metro';
    case 'organization':
      return 'Org';
    default:
      return type;
  }
}

function getResultSubtitle(result: MapEntity): string {
  return result.subtitle || '';
}

// Focus search input
function focusSearch() {
  searchInputRef.value?.focus();
}

// Expose methods
defineExpose({
  focusSearch
});
</script>

