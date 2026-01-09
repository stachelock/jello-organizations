<template>
  <Listbox v-model="selectedConference">
    <div class="relative">
      <ListboxButton 
        class="relative w-full cursor-pointer rounded-lg bg-white py-2 pl-3 pr-10 text-left text-sm shadow-sm ring-1 ring-inset ring-gray-300 focus:outline-none focus:ring-2 focus:ring-jello-500"
      >
        <span class="block truncate">
          {{ selectedLabel }}
        </span>
        <span class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
          <ChevronUpDownIcon class="h-5 w-5 text-gray-400" aria-hidden="true" />
        </span>
      </ListboxButton>

      <transition
        leave-active-class="transition duration-100 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <ListboxOptions 
          class="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-lg bg-white py-1 text-sm shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none"
        >
          <ListboxOption
            v-for="conference in conferences"
            :key="conference.value"
            v-slot="{ active, selected }"
            :value="conference.value"
            as="template"
          >
            <li
              :class="[
                active ? 'bg-jello-50 text-jello-900' : 'text-gray-900',
                'relative cursor-pointer select-none py-2 pl-10 pr-4'
              ]"
            >
              <span :class="[selected ? 'font-medium' : 'font-normal', 'block truncate']">
                {{ conference.label }}
              </span>
              <span
                v-if="selected"
                class="absolute inset-y-0 left-0 flex items-center pl-3 text-jello-600"
              >
                <CheckIcon class="h-5 w-5" aria-hidden="true" />
              </span>
            </li>
          </ListboxOption>
        </ListboxOptions>
      </transition>
    </div>
  </Listbox>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { 
  Listbox, 
  ListboxButton, 
  ListboxOption, 
  ListboxOptions 
} from '@headlessui/vue';
import { CheckIcon, ChevronUpDownIcon } from '@heroicons/vue/20/solid';
import { useOrganizationsStore } from '@/store/organizations.store';

const organizationsStore = useOrganizationsStore();

const conferences = [
  { value: null, label: 'All Conferences' },
  { value: 'sec', label: 'SEC' },
  { value: 'big-ten', label: 'Big Ten' },
  { value: 'big-12', label: 'Big 12' },
  { value: 'acc', label: 'ACC' },
  { value: 'aac', label: 'AAC' },
  { value: 'pac-12', label: 'Pac-12' },
  { value: 'ivy-league', label: 'Ivy League' },
  { value: 'big-east', label: 'Big East' },
  { value: 'mountain-west', label: 'Mountain West' },
  { value: 'sun-belt', label: 'Sun Belt' },
  { value: 'conference-usa', label: 'Conference USA' },
  { value: 'mac', label: 'MAC' },
  { value: 'other', label: 'Other' }
];

const selectedConference = computed({
  get: () => organizationsStore.selectedConference,
  set: (value) => organizationsStore.setConferenceFilter(value)
});

const selectedLabel = computed(() => {
  const found = conferences.find(c => c.value === selectedConference.value);
  return found?.label || 'All Conferences';
});
</script>

