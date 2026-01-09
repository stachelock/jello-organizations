<template>
  <div class="p-4">
    <!-- University Info -->
    <div class="border-b border-gray-200 pb-4">
      <div class="flex items-start space-x-4">
        <!-- Icon -->
        <div class="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-xl bg-blue-100">
          <BuildingLibraryIcon class="h-7 w-7 text-blue-600" />
        </div>
        
        <!-- Details -->
        <div class="min-w-0 flex-1">
          <h2 class="text-xl font-bold text-gray-900">{{ university?.name }}</h2>
          <p class="mt-1 text-sm text-gray-500">
            {{ university?.location?.city }}, {{ university?.location?.state }}
          </p>
          <div class="mt-2 flex flex-wrap gap-2">
            <span 
              v-if="university?.conference"
              class="inline-flex items-center rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-700"
            >
              {{ formatConference(university.conference) }}
            </span>
            <span 
              v-if="university?.verified"
              class="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700"
            >
              <CheckBadgeIcon class="mr-1 h-3 w-3" />
              Verified
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Platform Info -->
    <div v-if="university?.platform || university?.organizations_url" class="border-b border-gray-200 py-4">
      <h3 class="mb-3 text-sm font-semibold text-gray-900">Platform Details</h3>
      <dl class="space-y-2">
        <div v-if="university?.platform" class="flex items-center">
          <dt class="w-24 flex-shrink-0 text-sm text-gray-500">Platform</dt>
          <dd class="text-sm font-medium text-gray-900 capitalize">{{ university.platform }}</dd>
        </div>
        <div v-if="university?.organizations_url" class="flex items-start">
          <dt class="w-24 flex-shrink-0 text-sm text-gray-500">URL</dt>
          <dd class="min-w-0 flex-1">
            <a 
              :href="university.organizations_url" 
              target="_blank" 
              rel="noopener noreferrer"
              class="text-sm text-blue-600 hover:text-blue-700 hover:underline truncate block"
            >
              {{ university.organizations_url }}
            </a>
          </dd>
        </div>
      </dl>
    </div>

    <!-- Organizations Section -->
    <div class="py-4">
      <div class="mb-3 flex items-center justify-between">
        <h3 class="text-sm font-semibold text-gray-900">Organizations</h3>
        <span class="text-xs text-gray-500">
          {{ organizations?.length || 0 }} found
        </span>
      </div>

      <!-- Search & Filter -->
      <div v-if="(organizations?.length || 0) > 0 || searchQuery" class="mb-4 space-y-3">
        <div class="relative">
          <MagnifyingGlassIcon class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search organizations..."
            class="w-full pl-9 pr-3 py-2 text-sm rounded-lg border-gray-200 bg-gray-50 focus:border-blue-500 focus:ring-blue-500 focus:bg-white transition-colors"
          />
        </div>

        <!-- Filter Tags -->
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="tag in filterTags"
            :key="tag"
            @click="toggleTagFilter(tag)"
            class="px-2 py-0.5 text-xs rounded-full border transition-colors"
            :class="activeTagFilters.includes(tag)
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'"
          >
            {{ formatTag(tag) }}
          </button>
        </div>
      </div>

      <div v-if="loadingOrganizations" class="flex items-center justify-center py-8">
        <UiLoading size="md" theme="primary" />
      </div>

      <div v-else-if="!filteredOrganizations?.length" class="py-8 text-center">
        <UserGroupIcon class="mx-auto h-10 w-10 text-gray-300" />
        <p class="mt-2 text-sm text-gray-500">
          {{ searchQuery || activeTagFilters.length > 0 ? 'No matching organizations' : 'No organizations found' }}
        </p>
        <button
          v-if="searchQuery || activeTagFilters.length > 0"
          @click="clearFilters"
          class="mt-2 text-sm text-blue-600 hover:text-blue-700"
        >
          Clear filters
        </button>
      </div>

      <div v-else class="space-y-2 max-h-[400px] overflow-y-auto">
        <OrganizationListCard
          v-for="org in filteredOrganizations"
          :key="org.id"
          :organization="org"
          @click="$emit('organization-click', org)"
          @edit="$emit('organization-edit', org)"
        />
      </div>
    </div>

    <!-- Notes -->
    <div v-if="university?.notes" class="border-t border-gray-200 pt-4">
      <h3 class="mb-2 text-sm font-semibold text-gray-900">Notes</h3>
      <p class="text-sm text-gray-600 whitespace-pre-wrap">{{ university.notes }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { 
  BuildingLibraryIcon, 
  CheckBadgeIcon,
  UserGroupIcon,
  MagnifyingGlassIcon
} from '@heroicons/vue/24/outline';
import type { UniversityItem } from '@/types/university';
import type { SalesTarget } from '@/types';
import UiLoading from '@/components/ui/UiLoading.vue';
import OrganizationListCard from './OrganizationListCard.vue';

interface Props {
  university?: UniversityItem | null;
  organizations?: SalesTarget[];
  loadingOrganizations?: boolean;
}

const props = defineProps<Props>();

defineEmits<{
  'organization-click': [org: SalesTarget];
  'organization-edit': [org: SalesTarget];
}>();

// Local state for search/filter
const searchQuery = ref('');
const activeTagFilters = ref<string[]>([]);

// Common filter tags
const filterTags = ['sorority', 'fraternity', 'panhellenic', 'ifc', 'nphc', 'service'];

// Computed filtered organizations
const filteredOrganizations = computed(() => {
  let results = props.organizations || [];
  
  // Apply search filter
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase();
    results = results.filter(org => 
      org.organizationName?.toLowerCase().includes(query) ||
      org.name?.toLowerCase().includes(query) ||
      org.tags?.some(tag => tag.toLowerCase().includes(query))
    );
  }
  
  // Apply tag filters
  if (activeTagFilters.value.length > 0) {
    results = results.filter(org =>
      org.tags?.some(tag => activeTagFilters.value.includes(tag.toLowerCase()))
    );
  }
  
  return results;
});

function formatConference(conference: string): string {
  const conferenceNames: Record<string, string> = {
    'sec': 'SEC',
    'big-ten': 'Big Ten',
    'big-12': 'Big 12',
    'acc': 'ACC',
    'aac': 'AAC',
    'pac-12': 'Pac-12',
    'ivy-league': 'Ivy League',
    'big-east': 'Big East',
    'other': 'Other'
  };
  return conferenceNames[conference] || conference.toUpperCase();
}

function formatTag(tag: string): string {
  return tag.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
}

function toggleTagFilter(tag: string): void {
  const index = activeTagFilters.value.indexOf(tag);
  if (index === -1) {
    activeTagFilters.value.push(tag);
  } else {
    activeTagFilters.value.splice(index, 1);
  }
}

function clearFilters(): void {
  searchQuery.value = '';
  activeTagFilters.value = [];
}
</script>

