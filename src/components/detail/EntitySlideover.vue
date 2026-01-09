<template>
  <TransitionRoot as="template" :show="isOpen">
    <Dialog as="div" class="relative z-50" @close="handleClose">
      <!-- Backdrop -->
      <TransitionChild
        as="template"
        enter="ease-in-out duration-300"
        enter-from="opacity-0"
        enter-to="opacity-100"
        leave="ease-in-out duration-300"
        leave-from="opacity-100"
        leave-to="opacity-0"
      >
        <div class="fixed inset-0 bg-gray-500/75 transition-opacity" />
      </TransitionChild>

      <div class="fixed inset-0 overflow-hidden">
        <div class="absolute inset-0 overflow-hidden">
          <div 
            :class="[
              'pointer-events-none fixed inset-y-0 flex max-w-full',
              isFullscreen ? 'left-0 right-0' : 'right-0 pl-10'
            ]"
          >
            <TransitionChild
              as="template"
              enter="transform transition ease-in-out duration-300"
              :enter-from="isFullscreen ? 'translate-y-full' : 'translate-x-full'"
              enter-to="translate-x-0 translate-y-0"
              leave="transform transition ease-in-out duration-300"
              leave-from="translate-x-0 translate-y-0"
              :leave-to="isFullscreen ? 'translate-y-full' : 'translate-x-full'"
            >
              <DialogPanel 
                :class="[
                  'pointer-events-auto relative',
                  isFullscreen ? 'w-screen h-screen' : 'w-screen max-w-md'
                ]"
              >
                <div class="flex h-full flex-col bg-white shadow-xl">
                  <!-- Header -->
                  <div class="border-b border-gray-200 bg-gray-50 px-4 py-4">
                    <div class="grid grid-cols-[1fr_auto] gap-3 items-start">
                      <!-- Left side: Badge + Title -->
                      <div class="min-w-0">
                        <!-- Type Badge -->
                        <span 
                          v-if="entity"
                          :class="[
                            'inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-semibold mb-2',
                            getTypeBadgeClasses(entity.type)
                          ]"
                        >
                          {{ getTypeLabel(entity.type) }}
                        </span>
                        <DialogTitle class="text-lg font-semibold text-gray-900 break-words">
                          {{ entity?.data?.name || 'Details' }}
                        </DialogTitle>
                      </div>
                      
                      <!-- Right side: Action buttons -->
                      <div class="flex items-center space-x-1 flex-shrink-0">
                        <!-- Share Button -->
                        <button
                          type="button"
                          class="rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-500 relative"
                          title="Copy link"
                          @click="handleShare"
                        >
                          <ShareIcon class="h-5 w-5" />
                          <!-- Toast -->
                          <transition
                            enter-active-class="transition ease-out duration-200"
                            enter-from-class="opacity-0 -translate-y-1"
                            enter-to-class="opacity-100 translate-y-0"
                            leave-active-class="transition ease-in duration-150"
                            leave-from-class="opacity-100 translate-y-0"
                            leave-to-class="opacity-0 -translate-y-1"
                          >
                            <span
                              v-if="showShareToast"
                              class="absolute top-full left-1/2 -translate-x-1/2 mt-1 whitespace-nowrap rounded-lg bg-gray-900 px-2 py-1 text-xs text-white shadow-lg"
                            >
                              {{ shareToastMessage }}
                            </span>
                          </transition>
                        </button>
                        
                        <!-- Fullscreen Toggle -->
                        <button
                          type="button"
                          class="rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-500"
                          title="Toggle fullscreen"
                          @click="toggleFullscreen"
                        >
                          <ArrowsPointingOutIcon v-if="!isFullscreen" class="h-5 w-5" />
                          <ArrowsPointingInIcon v-else class="h-5 w-5" />
                        </button>
                        
                        <!-- Edit Button -->
                        <button
                          v-if="canEdit"
                          type="button"
                          class="rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-500"
                          title="Edit"
                          @click="handleEdit"
                        >
                          <PencilSquareIcon class="h-5 w-5" />
                        </button>
                        
                        <!-- Close Button -->
                        <button
                          type="button"
                          class="rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-500"
                          title="Close"
                          @click="handleClose"
                        >
                          <XMarkIcon class="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <!-- Content -->
                  <div class="flex-1 overflow-y-auto">
                    <div v-if="loading" class="flex items-center justify-center py-20">
                      <UiLoading size="lg" theme="primary" />
                    </div>
                    
                    <div v-else-if="!entity" class="py-20 text-center">
                      <InformationCircleIcon class="mx-auto h-12 w-12 text-gray-300" />
                      <p class="mt-4 text-sm text-gray-500">No entity selected</p>
                    </div>

                    <template v-else>
                      <!-- University Card -->
                      <UniversityCard
                        v-if="entity.type === 'university'"
                        :university="entity.data as UniversityItem"
                        :organizations="relatedOrganizations"
                        :loading-organizations="loadingRelated"
                        @organization-click="handleOrganizationClick"
                        @organization-edit="handleOrganizationEdit"
                      />

                      <!-- MSA Card -->
                      <MsaCard
                        v-else-if="entity.type === 'msa'"
                        :msa="entity.data as MsaItem"
                        :organizations="relatedOrganizations"
                        :loading-organizations="loadingRelated"
                        @organization-click="handleOrganizationClick"
                        @organization-edit="handleOrganizationEdit"
                      />

                      <!-- Organization Card -->
                      <OrganizationCard
                        v-else-if="entity.type === 'organization'"
                        :organization="entity.data as OrganizationRootItem"
                      />
                    </template>
                  </div>
                </div>
              </DialogPanel>
            </TransitionChild>
          </div>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { 
  Dialog, 
  DialogPanel, 
  DialogTitle, 
  TransitionChild, 
  TransitionRoot 
} from '@headlessui/vue';
import {
  XMarkIcon,
  ArrowsPointingOutIcon,
  ArrowsPointingInIcon,
  PencilSquareIcon,
  InformationCircleIcon,
  ShareIcon
} from '@heroicons/vue/24/outline';
import { useOrganizationsStore } from '@/store/organizations.store';
import { useAuth } from '@/composables/useAuth';
import { algoliaOrganizationsService } from '@/services/algolia-organizations.service';
import type { EntityType, SalesTarget } from '@/types';
import type { UniversityItem } from '@/types/university';
import type { OrganizationRootItem } from '@/types/organization';
import type { MsaItem } from '@/types/msa';
import UiLoading from '@/components/ui/UiLoading.vue';
import UniversityCard from './UniversityCard.vue';
import MsaCard from './MsaCard.vue';
import OrganizationCard from './OrganizationCard.vue';

// Props
interface Props {
  open?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  open: false
});

// Emits
const emit = defineEmits<{
  'close': [];
  'edit': [entity: { type: EntityType; data: any }];
  'edit-organization': [org: SalesTarget];
}>();

// Store
const organizationsStore = useOrganizationsStore();
const { isAuthenticated } = useAuth();

// State
const isFullscreen = ref(false);
const loading = ref(false);
const loadingRelated = ref(false);
const relatedOrganizations = ref<SalesTarget[]>([]);
const showShareToast = ref(false);
const shareToastMessage = ref('');

// Computed
const isOpen = computed(() => props.open && !!entity.value);
const entity = computed(() => organizationsStore.selectedEntity);
const canEdit = computed(() => isAuthenticated.value);

// Watch for entity changes to load related data
watch(() => entity.value, async (newEntity) => {
  if (!newEntity) {
    relatedOrganizations.value = [];
    return;
  }

  // Load related organizations for universities or MSAs
  if (newEntity.type === 'university' || newEntity.type === 'msa') {
    await loadRelatedOrganizations(newEntity);
  }
}, { immediate: true });

// Methods
async function loadRelatedOrganizations(selectedEntity: { type: EntityType; data: any }) {
  loadingRelated.value = true;
  relatedOrganizations.value = [];

  try {
    algoliaOrganizationsService.initialize();
    
    if (selectedEntity.type === 'university') {
      // Query sales targets by university reference (using university ID)
      const universityData = selectedEntity.data as UniversityItem;
      const universityRef = universityData.id;
      
      console.log('[EntitySlideover] Loading organizations for university:', universityRef);
      relatedOrganizations.value = await algoliaOrganizationsService.getSalesTargetsByUniversity(universityRef);
      console.log('[EntitySlideover] Found', relatedOrganizations.value.length, 'organizations');
    } else if (selectedEntity.type === 'msa') {
      // Query sales targets by MSA reference
      const msaData = selectedEntity.data as MsaItem;
      const msaRef = msaData.id;
      
      console.log('[EntitySlideover] Loading organizations for MSA:', msaRef);
      relatedOrganizations.value = await algoliaOrganizationsService.getSalesTargetsByMsa(msaRef);
      console.log('[EntitySlideover] Found', relatedOrganizations.value.length, 'organizations');
    }
  } catch (error) {
    console.error('[EntitySlideover] Failed to load related organizations:', error);
  } finally {
    loadingRelated.value = false;
  }
}

function toggleFullscreen() {
  isFullscreen.value = !isFullscreen.value;
}

async function handleShare() {
  if (!entity.value) return;
  
  // Build the share URL
  const baseUrl = window.location.origin;
  const entityPath = `/${entity.value.type}/${entity.value.data?.id || ''}`;
  const shareUrl = `${baseUrl}${entityPath}`;
  
  // Try native share API first (mobile)
  if (navigator.share) {
    try {
      await navigator.share({
        title: entity.value.data?.name || 'Organization',
        text: `Check out ${entity.value.data?.name || 'this organization'} on Shirly Organizations`,
        url: shareUrl
      });
      return;
    } catch {
      // User cancelled or share failed, fall back to clipboard
    }
  }
  
  // Copy to clipboard
  try {
    await navigator.clipboard.writeText(shareUrl);
    shareToastMessage.value = 'Link copied!';
  } catch {
    shareToastMessage.value = 'Failed to copy';
  }
  
  showShareToast.value = true;
  setTimeout(() => {
    showShareToast.value = false;
  }, 2000);
}

function handleClose() {
  organizationsStore.clearSelectedEntity();
  isFullscreen.value = false;
  emit('close');
}

function handleEdit() {
  if (entity.value) {
    emit('edit', entity.value);
  }
}

function handleOrganizationClick(org: SalesTarget) {
  // For SalesTarget, we select it as an organization type
  organizationsStore.selectEntity('organization', org as unknown as OrganizationRootItem);
}

function handleOrganizationEdit(org: SalesTarget) {
  emit('edit-organization', org);
}

// Helper functions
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
      return 'Metro Area';
    case 'organization':
      return 'Organization';
    default:
      return type;
  }
}
</script>

