<template>
  <div class="flex h-screen flex-col lg:flex-row">
    <!-- Mobile Header -->
    <header class="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 lg:hidden">
      <h1 class="text-lg font-semibold text-gray-900">Organizations</h1>
      <div class="flex items-center space-x-2">
        <button
          type="button"
          class="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          @click="showMobileSearch = !showMobileSearch"
        >
          <MagnifyingGlassIcon class="h-5 w-5" />
        </button>
        <UserMenu v-if="isAuthenticated" />
        <UiButton
          v-else
          label="Sign In"
          theme="primary"
          size="sm"
          @click="handleSignIn"
        />
      </div>
    </header>

    <!-- Mobile Quick Filter Bar -->
    <div class="flex items-center gap-2 border-b border-gray-200 bg-gray-50 px-3 py-2 lg:hidden">
      <!-- View Mode Toggle Pills -->
      <button
        :class="[
          'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
          currentViewMode === 'universities'
            ? 'bg-blue-600 text-white shadow-sm'
            : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
        ]"
        @click="setViewMode('universities')"
      >
        <BuildingLibraryIcon class="h-3.5 w-3.5" />
        Universities
      </button>
      <button
        :class="[
          'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
          currentViewMode === 'msa'
            ? 'bg-purple-600 text-white shadow-sm'
            : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
        ]"
        @click="setViewMode('msa')"
      >
        <MapIcon class="h-3.5 w-3.5" />
        Metro Areas
      </button>
      <button
        :class="[
          'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
          currentViewMode === 'all'
            ? 'bg-gray-800 text-white shadow-sm'
            : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
        ]"
        @click="setViewMode('all')"
      >
        All
      </button>
    </div>

    <!-- Left Sidebar - Search & Results (Desktop) -->
    <aside class="hidden w-96 flex-shrink-0 border-r border-gray-200 bg-white lg:flex lg:flex-col">
      <!-- Desktop Header -->
      <div class="flex items-center justify-between border-b border-gray-200 px-4 py-3">
        <h1 class="text-lg font-semibold text-gray-900">Organizations</h1>
        <div class="flex items-center space-x-2">
          <UserMenu v-if="isAuthenticated" />
          <UiButton
            v-else
            label="Sign In"
            theme="primary"
            size="sm"
            @click="handleSignIn"
          />
        </div>
      </div>
      
      <!-- Command Palette -->
      <OrganizationsCommandPalette
        class="flex-1"
        @select="handleEntitySelect"
        @view-mode-change="handleViewModeChange"
      />
    </aside>

    <!-- Mobile Search Overlay -->
    <TransitionRoot as="template" :show="showMobileSearch">
      <Dialog as="div" class="relative z-40 lg:hidden" @close="showMobileSearch = false">
        <TransitionChild
          as="template"
          enter="ease-in-out duration-300"
          enter-from="opacity-0"
          enter-to="opacity-100"
          leave="ease-in-out duration-300"
          leave-from="opacity-100"
          leave-to="opacity-0"
        >
          <div class="fixed inset-0 bg-gray-500/75" />
        </TransitionChild>

        <div class="fixed inset-0 flex flex-col">
          <TransitionChild
            as="template"
            enter="transform transition ease-in-out duration-300"
            enter-from="-translate-y-full"
            enter-to="translate-y-0"
            leave="transform transition ease-in-out duration-300"
            leave-from="translate-y-0"
            leave-to="-translate-y-full"
          >
            <DialogPanel class="relative flex-1 bg-white">
              <div class="flex h-14 items-center justify-between border-b border-gray-200 px-4">
                <span class="text-lg font-medium text-gray-900">Search</span>
                <button
                  type="button"
                  class="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                  @click="showMobileSearch = false"
                >
                  <XMarkIcon class="h-5 w-5" />
                </button>
              </div>
              <OrganizationsCommandPalette
                class="h-[calc(100vh-3.5rem)]"
                @select="handleMobileEntitySelect"
              />
            </DialogPanel>
          </TransitionChild>
        </div>
      </Dialog>
    </TransitionRoot>

    <!-- Map Area -->
    <main class="flex-1 relative">
      <OrganizationsMap
        ref="mapRef"
        @entity-click="handleEntityClick"
        @bounds-changed="handleBoundsChanged"
      />

      <!-- Legend -->
      <div class="absolute bottom-4 right-4 z-10 rounded-lg bg-white/90 backdrop-blur px-3 py-2 shadow-md">
        <div class="flex items-center space-x-4 text-xs">
          <div class="flex items-center space-x-1.5">
            <span class="h-3 w-3 rounded-full bg-blue-600"></span>
            <span class="text-gray-600">Universities</span>
          </div>
          <div class="flex items-center space-x-1.5">
            <span class="h-3 w-3 rounded-full bg-purple-600"></span>
            <span class="text-gray-600">Metro Areas</span>
          </div>
        </div>
      </div>
    </main>

    <!-- Entity Slideover -->
    <EntitySlideover
      :open="slideoverOpen"
      @close="handleSlideoverClose"
      @edit="handleEditEntity"
      @edit-organization="handleEditOrganization"
    />

    <!-- Edit Modal (for universities, MSAs) -->
    <EntityEditModal
      :open="editModalOpen"
      :entity-type="editingEntity?.type"
      :entity-data="editingEntity?.data"
      @close="editModalOpen = false"
      @saved="handleEntitySaved"
    />

    <!-- Organization Edit Modal (for sales targets / chapter-level orgs) -->
    <OrganizationEditModal
      :open="orgEditModalOpen"
      :sales-target="editingOrganization"
      @close="orgEditModalOpen = false"
      @saved="handleOrganizationSaved"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Dialog, DialogPanel, TransitionChild, TransitionRoot } from '@headlessui/vue';
import { MagnifyingGlassIcon, XMarkIcon, BuildingLibraryIcon, MapIcon } from '@heroicons/vue/24/outline';
import { useOrganizationsStore, type ViewMode } from '@/store/organizations.store';
import { useAuth } from '@/composables/useAuth';
import { redirectToAuth } from '@/services/authRedirect.service';
import type { MapEntity, EntityType } from '@/types';

import OrganizationsMap from '@/components/map/OrganizationsMap.vue';
import OrganizationsCommandPalette from '@/components/search/OrganizationsCommandPalette.vue';
import EntitySlideover from '@/components/detail/EntitySlideover.vue';
import EntityEditModal from '@/components/edit/EntityEditModal.vue';
import OrganizationEditModal from '@/components/edit/OrganizationEditModal.vue';
import UiButton from '@/components/ui/UiButton.vue';
import UserMenu from '@/components/ui/UserMenu.vue';
import { algoliaOrganizationsService } from '@/services/algolia-organizations.service';
import type { SalesTarget } from '@/types';

// Props (from router)
interface Props {
  entityType?: EntityType;
  entityId?: string;
}

const props = defineProps<Props>();

// Store and auth
const organizationsStore = useOrganizationsStore();
const { isAuthenticated } = useAuth();
const route = useRoute();
const router = useRouter();

// Refs
const mapRef = ref<InstanceType<typeof OrganizationsMap> | null>(null);

// State
const showMobileSearch = ref(false);
const slideoverOpen = ref(false);
const editModalOpen = ref(false);
const editingEntity = ref<{ type: EntityType; data: any } | null>(null);
const orgEditModalOpen = ref(false);
const editingOrganization = ref<SalesTarget | null>(null);

// Computed - for mobile view mode toggle
const currentViewMode = computed(() => organizationsStore.currentViewMode);

// Methods - for mobile view mode toggle
function setViewMode(mode: ViewMode) {
  organizationsStore.setViewMode(mode);
}

// Load initial data
onMounted(async () => {
  await organizationsStore.loadInitialData();
  
  // Handle deep links
  if (props.entityType && props.entityId) {
    await loadEntityFromRoute();
  }
});

// Watch for route changes to handle deep links
watch(() => [props.entityType, props.entityId], async () => {
  if (props.entityType && props.entityId) {
    await loadEntityFromRoute();
  }
});

// Methods
async function loadEntityFromRoute() {
  if (!props.entityType || !props.entityId) return;
  
  console.log('[MainView] Loading entity from route:', props.entityType, props.entityId);
  
  // First try to find entity in store
  let entity: MapEntity | null = null;
  let entityData: any = null;
  
  switch (props.entityType) {
    case 'university':
      entityData = organizationsStore.universities.find(u => u.id === props.entityId);
      if (entityData) {
        entity = {
          id: entityData.id,
          type: 'university',
          name: entityData.name,
          location: entityData._geoloc || entityData.location
        };
      }
      break;
    case 'msa':
      entityData = organizationsStore.msas.find(m => m.id === props.entityId);
      if (entityData) {
        entity = {
          id: entityData.id,
          type: 'msa',
          name: entityData.name,
          location: entityData._geoloc,
          viewport: entityData.viewport,
          polygon: entityData.polygon
        };
      }
      break;
    case 'organization':
      // Organizations/SalesTargets are not preloaded, need to fetch from Algolia
      entityData = organizationsStore.organizations.find(o => o.id === props.entityId);
      break;
  }
  
  // If not found in store, try to fetch from Algolia
  if (!entityData && props.entityId) {
    console.log('[MainView] Entity not in store, fetching from Algolia...');
    try {
      algoliaOrganizationsService.initialize();
      
      switch (props.entityType) {
        case 'university':
          entityData = await algoliaOrganizationsService.getUniversityById(props.entityId);
          if (entityData) {
            entity = {
              id: entityData.id,
              type: 'university',
              name: entityData.name,
              location: entityData._geoloc || entityData.location
            };
          }
          break;
        case 'msa':
          entityData = await algoliaOrganizationsService.getMsaById(props.entityId);
          if (entityData) {
            entity = {
              id: entityData.id,
              type: 'msa',
              name: entityData.name,
              location: entityData._geoloc,
              viewport: entityData.viewport,
              polygon: entityData.polygon
            };
          }
          break;
        case 'organization':
          // Try SalesTarget first (chapter-level orgs like "Phi Kappa Theta - UGA")
          entityData = await algoliaOrganizationsService.getSalesTargetById(props.entityId);
          if (!entityData) {
            // Fall back to OrganizationRootItem (parent org like "Phi Kappa Theta")
            entityData = await algoliaOrganizationsService.getOrganizationById(props.entityId);
          }
          if (entityData) {
            entity = {
              id: entityData.id,
              type: 'organization',
              name: entityData.name || entityData.organizationName,
              location: entityData._geoloc
            };
          }
          break;
      }
      
      console.log('[MainView] Fetched entity from Algolia:', entityData ? 'found' : 'not found');
    } catch (error) {
      console.error('[MainView] Failed to fetch entity from Algolia:', error);
    }
  }
  
  if (entityData) {
    // Select entity in store and open slideover
    organizationsStore.selectEntity(props.entityType, entityData);
    slideoverOpen.value = true;
    
    // Wait a tick for the map to be ready, then zoom to entity
    await nextTick();
    
    // Retry zooming with a small delay to ensure map is initialized
    const attemptZoom = async (retries = 3): Promise<void> => {
      if (mapRef.value && entity?.location) {
        try {
          await mapRef.value.zoomToEntity(entity);
        } catch (e) {
          console.warn('[MainView] Failed to zoom to entity:', e);
        }
      } else if (retries > 0) {
        // Map not ready yet, wait and retry
        await new Promise(resolve => setTimeout(resolve, 300));
        await attemptZoom(retries - 1);
      }
    };
    
    await attemptZoom();
  } else {
    console.warn('[MainView] Entity not found:', props.entityType, props.entityId);
  }
}

function handleSignIn() {
  redirectToAuth({
    returnPath: route.fullPath,
    mode: 'signin'
  });
}

async function handleEntitySelect(entity: MapEntity) {
  // Zoom to the entity on the map (if selecting from the list, not from a marker click)
  if (mapRef.value) {
    await mapRef.value.zoomToEntity(entity);
  }
  
  // Update URL for deep linking
  const routeName = `${entity.type}-detail`;
  router.push({ name: routeName, params: { id: entity.id } });
  
  // Open the slideover
  slideoverOpen.value = true;
}

function handleMobileEntitySelect(entity: MapEntity) {
  showMobileSearch.value = false;
  handleEntitySelect(entity);
}

function handleEntityClick(entity: MapEntity) {
  handleEntitySelect(entity);
}

function handleViewModeChange(_mode: ViewMode) {
  // Could trigger map updates here
}

function handleBoundsChanged(bounds: { north: number; south: number; east: number; west: number }) {
  organizationsStore.setMapBounds(bounds);
}

function handleSlideoverClose() {
  slideoverOpen.value = false;
  // Clear route if on a detail page
  if (props.entityType) {
    router.push('/');
  }
}

function handleEditEntity(entity: { type: EntityType; data: any }) {
  editingEntity.value = entity;
  editModalOpen.value = true;
}

function handleEntitySaved(_entity: { type: EntityType; data: any }) {
  // Refresh the data
  organizationsStore.loadInitialData();
}

function handleEditOrganization(org: SalesTarget) {
  editingOrganization.value = org;
  orgEditModalOpen.value = true;
}

function handleOrganizationSaved(_data: any) {
  // Refresh the data
  organizationsStore.loadInitialData();
  // Clear the editing state
  editingOrganization.value = null;
}
</script>

