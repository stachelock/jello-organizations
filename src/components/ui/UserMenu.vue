<template>
  <Menu as="div" class="relative">
    <MenuButton class="flex items-center rounded-full bg-gray-100 p-1 text-gray-600 hover:bg-gray-200">
      <span class="sr-only">Open user menu</span>
      <UserCircleIcon class="h-7 w-7" />
    </MenuButton>

    <transition
      enter-active-class="transition ease-out duration-100"
      enter-from-class="transform opacity-0 scale-95"
      enter-to-class="transform opacity-100 scale-100"
      leave-active-class="transition ease-in duration-75"
      leave-from-class="transform opacity-100 scale-100"
      leave-to-class="transform opacity-0 scale-95"
    >
      <MenuItems class="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-lg bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
        <div class="border-b border-gray-100 px-4 py-2">
          <p class="text-sm font-medium text-gray-900">{{ displayName || 'User' }}</p>
          <p class="truncate text-xs text-gray-500">{{ email }}</p>
        </div>
        
        <MenuItem v-slot="{ active }">
          <a
            :href="profileUrl"
            :class="[
              active ? 'bg-gray-50' : '',
              'block px-4 py-2 text-sm text-gray-700'
            ]"
          >
            Your Profile
          </a>
        </MenuItem>
        
        <MenuItem v-slot="{ active }">
          <button
            type="button"
            :class="[
              active ? 'bg-gray-50' : '',
              'block w-full px-4 py-2 text-left text-sm text-gray-700'
            ]"
            @click="handleSignOut"
          >
            Sign out
          </button>
        </MenuItem>
      </MenuItems>
    </transition>
  </Menu>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/vue';
import { UserCircleIcon } from '@heroicons/vue/24/outline';
import { useAuth } from '@/composables/useAuth';
import { useAuthSessionStore } from '@/store/authSession.store';
import { useAppOrigins } from '@/composables/useAppOrigins';

const { signOut, currentUser } = useAuth();
const authSessionStore = useAuthSessionStore();
const { origins } = useAppOrigins();

const displayName = computed(() => {
  return currentUser.value?.displayName || authSessionStore.auth.displayName;
});

const email = computed(() => {
  return currentUser.value?.email || authSessionStore.auth.email;
});

const profileUrl = computed(() => {
  return origins.value.profile || 'https://profile.shir.ly';
});

async function handleSignOut() {
  try {
    await signOut();
    // Optionally redirect to home
    window.location.href = '/';
  } catch (error) {
    console.error('[UserMenu] Sign out failed:', error);
  }
}
</script>

