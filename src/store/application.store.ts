import { defineStore } from 'pinia';

export interface ApplicationState {
  isPageReady: boolean;
  isRouterNavigating: boolean;
  currentTab: number;
  sidebarOpen: boolean;
}

export const useApplicationStore = defineStore('application', {
  state: (): ApplicationState => ({
    isPageReady: false,
    isRouterNavigating: false,
    currentTab: 0,
    sidebarOpen: false,
  }),

  actions: {
    setState<K extends keyof ApplicationState>(payload: { key: K; value: ApplicationState[K] }) {
      this[payload.key] = payload.value;
    },

    setPageReady(ready: boolean) {
      this.isPageReady = ready;
    },

    setRouterNavigating(navigating: boolean) {
      this.isRouterNavigating = navigating;
    },

    toggleSidebar() {
      this.sidebarOpen = !this.sidebarOpen;
    },
  },
});

