<template>
  <Menu as="div" class="relative inline-block text-left">
    <MenuButton
      class="inline-flex items-center gap-x-1.5 rounded-lg bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
    >
      <ArrowDownTrayIcon class="h-4 w-4 text-gray-400" />
      Export
      <ChevronDownIcon class="h-4 w-4 text-gray-400" />
    </MenuButton>

    <transition
      enter-active-class="transition ease-out duration-100"
      enter-from-class="transform opacity-0 scale-95"
      enter-to-class="transform opacity-100 scale-100"
      leave-active-class="transition ease-in duration-75"
      leave-from-class="transform opacity-100 scale-100"
      leave-to-class="transform opacity-0 scale-95"
    >
      <MenuItems
        class="absolute right-0 z-10 mt-2 w-56 origin-top-right rounded-lg bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none"
      >
        <div class="py-1">
          <MenuItem v-slot="{ active }">
            <button
              type="button"
              :class="[
                active ? 'bg-gray-50 text-gray-900' : 'text-gray-700',
                'flex w-full items-center px-4 py-2 text-sm'
              ]"
              @click="handleExport('universities', 'csv')"
            >
              <DocumentTextIcon class="mr-3 h-4 w-4 text-gray-400" />
              Universities (CSV)
            </button>
          </MenuItem>
          <MenuItem v-slot="{ active }">
            <button
              type="button"
              :class="[
                active ? 'bg-gray-50 text-gray-900' : 'text-gray-700',
                'flex w-full items-center px-4 py-2 text-sm'
              ]"
              @click="handleExport('msa', 'csv')"
            >
              <DocumentTextIcon class="mr-3 h-4 w-4 text-gray-400" />
              Metro Areas (CSV)
            </button>
          </MenuItem>
          <MenuItem v-slot="{ active }">
            <button
              type="button"
              :class="[
                active ? 'bg-gray-50 text-gray-900' : 'text-gray-700',
                'flex w-full items-center px-4 py-2 text-sm'
              ]"
              @click="handleExport('organizations', 'csv')"
            >
              <DocumentTextIcon class="mr-3 h-4 w-4 text-gray-400" />
              Organizations (CSV)
            </button>
          </MenuItem>
          <div class="border-t border-gray-100 my-1"></div>
          <MenuItem v-slot="{ active }">
            <button
              type="button"
              :class="[
                active ? 'bg-gray-50 text-gray-900' : 'text-gray-700',
                'flex w-full items-center px-4 py-2 text-sm'
              ]"
              @click="handleExport('all', 'json')"
            >
              <CodeBracketIcon class="mr-3 h-4 w-4 text-gray-400" />
              All Data (JSON)
            </button>
          </MenuItem>
        </div>
      </MenuItems>
    </transition>
  </Menu>
</template>

<script setup lang="ts">
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/vue';
import { 
  ArrowDownTrayIcon, 
  ChevronDownIcon,
  DocumentTextIcon,
  CodeBracketIcon
} from '@heroicons/vue/20/solid';
import { useOrganizationsStore } from '@/store/organizations.store';
import { 
  exportUniversitiesToCSV, 
  exportOrganizationsToCSV, 
  exportMSAsToCSV,
  exportToJSON
} from '@/services/export.service';

const organizationsStore = useOrganizationsStore();

function handleExport(type: 'universities' | 'msa' | 'organizations' | 'all', format: 'csv' | 'json') {
  const timestamp = new Date().toISOString().split('T')[0];
  
  if (type === 'universities') {
    exportUniversitiesToCSV(organizationsStore.filteredUniversities, `universities_${timestamp}.csv`);
  } else if (type === 'msa') {
    exportMSAsToCSV(organizationsStore.filteredMsas, `metro_areas_${timestamp}.csv`);
  } else if (type === 'organizations') {
    exportOrganizationsToCSV(organizationsStore.filteredOrganizations, `organizations_${timestamp}.csv`);
  } else if (type === 'all' && format === 'json') {
    const allData = {
      universities: organizationsStore.filteredUniversities,
      msas: organizationsStore.filteredMsas,
      organizations: organizationsStore.filteredOrganizations,
      exportedAt: new Date().toISOString()
    };
    exportToJSON([allData], `organizations_export_${timestamp}.json`);
  }
}
</script>

