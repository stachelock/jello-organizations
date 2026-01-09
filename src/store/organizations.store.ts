/**
 * Organizations Store
 * Main Pinia store for managing universities, organizations, and MSAs
 */

import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { algoliaOrganizationsService } from '@/services/algolia-organizations.service';
import { msaFirestoreService } from '@/services/msa-firestore.service';
import { contactsService } from '@/services/contacts.service';
import type { UniversityItem, UniversitySearchResult } from '@/types/university';
import type { OrganizationRootItem, OrganizationSearchResult } from '@/types/organization';
import type { MsaItem, MsaSearchResult } from '@/types/msa';
import type { EntityType, MapEntity, ResearchContact, ResearchContactInput } from '@/types';

export type ViewMode = 'universities' | 'msa' | 'all';

export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

// Zoom threshold for loading polygon data
const POLYGON_FETCH_ZOOM_THRESHOLD = 6;

export const useOrganizationsStore = defineStore('organizations', () => {
  // State
  const isInitialized = ref(false);
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  
  // Data
  const universities = ref<UniversitySearchResult[]>([]);
  const organizations = ref<OrganizationSearchResult[]>([]);
  const msas = ref<MsaSearchResult[]>([]);
  
  // Selected entity
  const selectedEntity = ref<{
    type: EntityType;
    data: UniversityItem | OrganizationRootItem | MsaItem | null;
  } | null>(null);
  
  // Search & filter state
  const searchQuery = ref('');
  const currentViewMode = ref<ViewMode>('universities');
  const mapBounds = ref<MapBounds | null>(null);
  const filterByBounds = ref(false);
  const currentZoom = ref(4);
  
  // Track which MSAs have had their polygon data loaded
  const loadedPolygonIds = ref<Set<string>>(new Set());
  
  // Conference filter for universities
  const selectedConference = ref<string | null>(null);
  
  // Organization type filter
  const selectedOrgType = ref<string | null>(null);

  // Loading states
  const loadingStates = ref({
    universities: false,
    organizations: false,
    msa: false,
    search: false,
    polygons: false
  });

  // Computed
  const currentTypeLabel = computed(() => {
    const labels: Record<ViewMode, string> = {
      universities: 'Universities',
      msa: 'Metro Areas',
      all: 'All'
    };
    return labels[currentViewMode.value];
  });

  const filteredUniversities = computed(() => {
    let results = universities.value;
    
    if (selectedConference.value) {
      results = results.filter(u => u.conference === selectedConference.value);
    }
    
    if (filterByBounds.value && mapBounds.value) {
      results = results.filter(u => {
        const lat = u._geoloc?.lat ?? u.location?.lat;
        const lng = u._geoloc?.lng ?? u.location?.lng;
        if (lat === undefined || lng === undefined) return false;
        
        const bounds = mapBounds.value!;
        return lat >= bounds.south && lat <= bounds.north &&
               lng >= bounds.west && lng <= bounds.east;
      });
    }
    
    return results;
  });

  const filteredMsas = computed(() => {
    let results = msas.value;
    
    if (filterByBounds.value && mapBounds.value) {
      results = results.filter(m => {
        const lat = m._geoloc?.lat;
        const lng = m._geoloc?.lng;
        if (lat === undefined || lng === undefined) return false;
        
        const bounds = mapBounds.value!;
        return lat >= bounds.south && lat <= bounds.north &&
               lng >= bounds.west && lng <= bounds.east;
      });
    }
    
    return results;
  });

  const filteredOrganizations = computed(() => {
    let results = organizations.value;
    
    if (selectedOrgType.value) {
      results = results.filter(o => o.type === selectedOrgType.value);
    }
    
    return results;
  });

  const mapMarkers = computed((): MapEntity[] => {
    const markers: MapEntity[] = [];
    
    if (currentViewMode.value === 'universities' || currentViewMode.value === 'all') {
      filteredUniversities.value.forEach(u => {
        const lat = u._geoloc?.lat ?? u.location?.lat;
        const lng = u._geoloc?.lng ?? u.location?.lng;
        if (lat !== undefined && lng !== undefined) {
          markers.push({
            id: u.id,
            type: 'university',
            name: u.name,
            location: { lat, lng },
            subtitle: u.conference || `${u.location?.city}, ${u.location?.state}`
          });
        }
      });
    }
    
    if (currentViewMode.value === 'msa' || currentViewMode.value === 'all') {
      filteredMsas.value.forEach(m => {
        const lat = m._geoloc?.lat;
        const lng = m._geoloc?.lng;
        if (lat !== undefined && lng !== undefined) {
          markers.push({
            id: m.id,
            type: 'msa',
            name: m.name,
            location: { lat, lng },
            viewport: m.viewport,
            polygon: m.polygon,
            boundarySource: m.boundarySource,
            subtitle: `${m.primary_city}, ${m.state}`
          });
        }
      });
    }
    
    return markers;
  });

  const totalResults = computed(() => {
    switch (currentViewMode.value) {
      case 'universities':
        return filteredUniversities.value.length;
      case 'msa':
        return filteredMsas.value.length;
      case 'all':
        return filteredUniversities.value.length + filteredMsas.value.length;
      default:
        return 0;
    }
  });

  // Actions
  async function initialize() {
    if (isInitialized.value) {
      return;
    }

    try {
      isLoading.value = true;
      error.value = null;
      
      algoliaOrganizationsService.initialize();
      isInitialized.value = true;
      
      console.log('[OrganizationsStore] Initialized');
    } catch (err: any) {
      console.error('[OrganizationsStore] Initialization failed:', err);
      error.value = err.message || 'Failed to initialize';
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchUniversities(options: { query?: string } = {}) {
    if (!isInitialized.value) {
      await initialize();
    }

    try {
      loadingStates.value.universities = true;
      error.value = null;
      
      const filters: string[] = [];
      if (selectedConference.value) {
        filters.push(`conference:"${selectedConference.value}"`);
      }
      
      const result = await algoliaOrganizationsService.searchUniversities({
        query: options.query || searchQuery.value,
        hitsPerPage: 1000,
        filters: filters.length > 0 ? filters.join(' AND ') : undefined
      });
      
      universities.value = result.hits;
      console.log('[OrganizationsStore] Fetched universities:', result.nbHits);
    } catch (err: any) {
      console.error('[OrganizationsStore] Fetch universities failed:', err);
      error.value = err.message || 'Failed to fetch universities';
    } finally {
      loadingStates.value.universities = false;
    }
  }

  async function fetchOrganizations(options: { query?: string } = {}) {
    if (!isInitialized.value) {
      await initialize();
    }

    try {
      loadingStates.value.organizations = true;
      error.value = null;
      
      const filters: string[] = [];
      if (selectedOrgType.value) {
        filters.push(`type:"${selectedOrgType.value}"`);
      }
      
      const result = await algoliaOrganizationsService.searchOrganizations({
        query: options.query || searchQuery.value,
        hitsPerPage: 1000,
        filters: filters.length > 0 ? filters.join(' AND ') : undefined
      });
      
      organizations.value = result.hits;
      console.log('[OrganizationsStore] Fetched organizations:', result.nbHits);
    } catch (err: any) {
      console.error('[OrganizationsStore] Fetch organizations failed:', err);
      error.value = err.message || 'Failed to fetch organizations';
    } finally {
      loadingStates.value.organizations = false;
    }
  }

  async function fetchMSAs(options: { query?: string } = {}) {
    if (!isInitialized.value) {
      await initialize();
    }

    try {
      loadingStates.value.msa = true;
      error.value = null;
      
      const result = await algoliaOrganizationsService.searchMSAs({
        query: options.query || searchQuery.value,
        hitsPerPage: 200
      });
      
      // Store MSA data from Algolia (without polygon data)
      // Polygons will be fetched on-demand when zoomed in
      msas.value = result.hits;
      console.log('[OrganizationsStore] Fetched MSAs:', result.nbHits);
      
      // If we're already at the right zoom level, fetch polygons for visible area
      if (currentZoom.value >= POLYGON_FETCH_ZOOM_THRESHOLD && mapBounds.value) {
        await fetchPolygonsForVisibleMsas();
      }
    } catch (err: any) {
      console.error('[OrganizationsStore] Fetch MSAs failed:', err);
      error.value = err.message || 'Failed to fetch MSAs';
    } finally {
      loadingStates.value.msa = false;
    }
  }

  async function searchEntities(query: string) {
    searchQuery.value = query;
    
    const promises: Promise<any>[] = [];
    
    if (currentViewMode.value === 'universities' || currentViewMode.value === 'all') {
      promises.push(fetchUniversities({ query }));
    }
    
    if (currentViewMode.value === 'msa' || currentViewMode.value === 'all') {
      promises.push(fetchMSAs({ query }));
    }
    
    await Promise.all(promises);
  }

  /**
   * Fetch polygon data only for MSAs currently visible within map bounds
   * Called when zoomed in to appropriate level or when boundary toggle is enabled
   * @param force - If true, bypasses zoom threshold check (used when toggle is manually enabled)
   */
  async function fetchPolygonsForVisibleMsas(force = false) {
    if (!mapBounds.value) return;
    if (!force && currentZoom.value < POLYGON_FETCH_ZOOM_THRESHOLD) {
      return;
    }
    
    // Find MSAs within current bounds that don't have polygon data yet
    const bounds = mapBounds.value;
    const msasNeedingPolygons = msas.value.filter(m => {
      // Skip if already loaded or already has polygon
      if (loadedPolygonIds.value.has(m.id)) return false;
      if (m.polygon) return false;
      
      // Check if MSA center is within bounds
      const lat = m._geoloc?.lat;
      const lng = m._geoloc?.lng;
      if (lat === undefined || lng === undefined) return false;
      
      return lat >= bounds.south && lat <= bounds.north &&
             lng >= bounds.west && lng <= bounds.east;
    });
    
    if (msasNeedingPolygons.length === 0) {
      return;
    }
    
    console.log(`[OrganizationsStore] Fetching polygons for ${msasNeedingPolygons.length} visible MSAs`);
    loadingStates.value.polygons = true;
    
    try {
      const msaIds = msasNeedingPolygons.map(m => m.id);
      const polygonMap = await msaFirestoreService.getMsaPolygonsBatch(msaIds);
      
      // Mark these as loaded (even if no polygon found, so we don't re-fetch)
      msaIds.forEach(id => loadedPolygonIds.value.add(id));
      
      // Update MSA data with fetched polygons
      if (polygonMap.size > 0) {
        msas.value = msas.value.map(msa => {
          const polygon = polygonMap.get(msa.id);
          if (polygon) {
            return {
              ...msa,
              polygon,
              boundarySource: 'osm' as const,
            };
          }
          return msa;
        });
        
        console.log(`[OrganizationsStore] Loaded ${polygonMap.size} polygons for visible MSAs`);
      }
    } catch (err: any) {
      console.error('[OrganizationsStore] Failed to fetch polygons:', err);
    } finally {
      loadingStates.value.polygons = false;
    }
  }

  async function loadInitialData() {
    if (!isInitialized.value) {
      await initialize();
    }

    try {
      isLoading.value = true;
      
      await Promise.all([
        fetchUniversities(),
        fetchMSAs()
      ]);
      
      console.log('[OrganizationsStore] Initial data loaded');
    } catch (err: any) {
      console.error('[OrganizationsStore] Load initial data failed:', err);
      error.value = err.message || 'Failed to load data';
    } finally {
      isLoading.value = false;
    }
  }

  function setViewMode(mode: ViewMode) {
    currentViewMode.value = mode;
  }

  function setMapBounds(bounds: MapBounds | null) {
    mapBounds.value = bounds;
  }

  function setCurrentZoom(zoom: number) {
    const wasBelow = currentZoom.value < POLYGON_FETCH_ZOOM_THRESHOLD;
    currentZoom.value = zoom;
    const isNowAbove = zoom >= POLYGON_FETCH_ZOOM_THRESHOLD;
    
    // If we just crossed the threshold upward, trigger polygon fetch
    if (wasBelow && isNowAbove && mapBounds.value) {
      fetchPolygonsForVisibleMsas();
    }
  }

  /**
   * Called when map view changes (zoom or bounds)
   * Triggers polygon loading if conditions are met
   * @param zoom - Current zoom level
   * @param bounds - Current map bounds
   * @param boundariesEnabled - Whether the boundaries toggle is enabled (default: false)
   */
  async function onMapViewChanged(zoom: number, bounds: MapBounds, boundariesEnabled = false) {
    const wasBelow = currentZoom.value < POLYGON_FETCH_ZOOM_THRESHOLD;
    currentZoom.value = zoom;
    mapBounds.value = bounds;
    
    // Only fetch polygons if boundaries toggle is enabled and zoomed in enough
    if (boundariesEnabled && zoom >= POLYGON_FETCH_ZOOM_THRESHOLD) {
      // If we just crossed the threshold OR bounds changed significantly, fetch
      if (wasBelow || currentViewMode.value === 'msa' || currentViewMode.value === 'all') {
        await fetchPolygonsForVisibleMsas();
      }
    }
  }

  /**
   * Fetch polygon for a single MSA by ID
   * Used when clicking on an MSA to zoom in
   */
  async function fetchPolygonForMsa(msaId: string): Promise<void> {
    // Skip if already loaded or already has polygon
    if (loadedPolygonIds.value.has(msaId)) return;
    
    const msa = msas.value.find(m => m.id === msaId);
    if (!msa || msa.polygon) return;
    
    console.log(`[OrganizationsStore] Fetching polygon for MSA: ${msaId}`);
    
    try {
      const polygonMap = await msaFirestoreService.getMsaPolygonsBatch([msaId]);
      loadedPolygonIds.value.add(msaId);
      
      const polygon = polygonMap.get(msaId);
      if (polygon) {
        msas.value = msas.value.map(m => {
          if (m.id === msaId) {
            return { ...m, polygon, boundarySource: 'osm' as const };
          }
          return m;
        });
        console.log(`[OrganizationsStore] Loaded polygon for MSA: ${msaId}`);
      }
    } catch (err: any) {
      console.error(`[OrganizationsStore] Failed to fetch polygon for ${msaId}:`, err);
    }
  }

  function setFilterByBounds(enabled: boolean) {
    filterByBounds.value = enabled;
  }

  function selectEntity(type: EntityType, data: UniversityItem | OrganizationRootItem | MsaItem) {
    selectedEntity.value = { type, data };
  }

  function clearSelectedEntity() {
    selectedEntity.value = null;
  }

  function setConferenceFilter(conference: string | null) {
    selectedConference.value = conference;
  }

  function setOrgTypeFilter(type: string | null) {
    selectedOrgType.value = type;
  }

  function clearCache() {
    universities.value = [];
    organizations.value = [];
    msas.value = [];
    selectedEntity.value = null;
    searchQuery.value = '';
    error.value = null;
    isInitialized.value = false;
    loadedPolygonIds.value.clear();
    institutionContacts.value = {};
    algoliaOrganizationsService.clearCache();
    console.log('[OrganizationsStore] Cache cleared');
  }

  // ============================================================================
  // Contact Management
  // ============================================================================
  
  // Cache for institution contacts keyed by institutionId
  const institutionContacts = ref<Record<string, ResearchContact[]>>({});
  const contactsLoading = ref(false);
  const contactsError = ref<string | null>(null);

  /**
   * Save a new research contact for an institution
   * @param institutionId - The institution ID (university or MSA)
   * @param contact - The contact data to save
   */
  async function saveContact(
    institutionId: string,
    contact: ResearchContactInput
  ): Promise<ResearchContact | null> {
    contactsLoading.value = true;
    contactsError.value = null;
    
    try {
      const savedContact = await contactsService.save(institutionId, contact);
      
      if (savedContact) {
        // Update local cache
        if (!institutionContacts.value[institutionId]) {
          institutionContacts.value[institutionId] = [];
        }
        institutionContacts.value[institutionId].push(savedContact);
        console.log(`[OrganizationsStore] Contact saved for institution ${institutionId}`);
      }
      
      return savedContact;
    } catch (err: any) {
      console.error('[OrganizationsStore] Failed to save contact:', err);
      contactsError.value = err.message || 'Failed to save contact';
      return null;
    } finally {
      contactsLoading.value = false;
    }
  }

  /**
   * Update an existing research contact
   * @param institutionId - The institution ID
   * @param contactId - The contact ID to update
   * @param updates - Partial contact data to update
   */
  async function updateContact(
    institutionId: string,
    contactId: string,
    updates: Partial<ResearchContactInput>
  ): Promise<ResearchContact | null> {
    contactsLoading.value = true;
    contactsError.value = null;
    
    try {
      const updatedContact = await contactsService.update(institutionId, contactId, updates);
      
      if (updatedContact) {
        // Update local cache
        const contacts = institutionContacts.value[institutionId];
        if (contacts) {
          const index = contacts.findIndex(c => c.id === contactId);
          if (index !== -1) {
            institutionContacts.value[institutionId][index] = updatedContact;
          }
        }
        console.log(`[OrganizationsStore] Contact ${contactId} updated`);
      }
      
      return updatedContact;
    } catch (err: any) {
      console.error('[OrganizationsStore] Failed to update contact:', err);
      contactsError.value = err.message || 'Failed to update contact';
      return null;
    } finally {
      contactsLoading.value = false;
    }
  }

  /**
   * Delete a research contact
   * @param institutionId - The institution ID
   * @param contactId - The contact ID to delete
   */
  async function deleteContact(
    institutionId: string,
    contactId: string
  ): Promise<boolean> {
    contactsLoading.value = true;
    contactsError.value = null;
    
    try {
      const success = await contactsService.delete(institutionId, contactId);
      
      if (success) {
        // Update local cache
        const contacts = institutionContacts.value[institutionId];
        if (contacts) {
          institutionContacts.value[institutionId] = contacts.filter(c => c.id !== contactId);
        }
        console.log(`[OrganizationsStore] Contact ${contactId} deleted`);
      }
      
      return success;
    } catch (err: any) {
      console.error('[OrganizationsStore] Failed to delete contact:', err);
      contactsError.value = err.message || 'Failed to delete contact';
      return false;
    } finally {
      contactsLoading.value = false;
    }
  }

  /**
   * Fetch all contacts for an institution
   * @param institutionId - The institution ID
   * @param forceRefresh - Force a refresh from server
   */
  async function fetchContacts(
    institutionId: string,
    forceRefresh = false
  ): Promise<ResearchContact[]> {
    // Return cached if available and not forcing refresh
    if (!forceRefresh && institutionContacts.value[institutionId]) {
      return institutionContacts.value[institutionId];
    }
    
    contactsLoading.value = true;
    contactsError.value = null;
    
    try {
      const contacts = await contactsService.list(institutionId);
      institutionContacts.value[institutionId] = contacts;
      console.log(`[OrganizationsStore] Fetched ${contacts.length} contacts for ${institutionId}`);
      return contacts;
    } catch (err: any) {
      console.error('[OrganizationsStore] Failed to fetch contacts:', err);
      contactsError.value = err.message || 'Failed to fetch contacts';
      return [];
    } finally {
      contactsLoading.value = false;
    }
  }

  /**
   * Get contacts for an institution from cache
   * @param institutionId - The institution ID
   */
  function getContactsForInstitution(institutionId: string): ResearchContact[] {
    return institutionContacts.value[institutionId] || [];
  }

  /**
   * Save or update a contact (convenience method)
   * @param institutionId - The institution ID
   * @param contact - The contact data
   * @param existingContactId - Optional existing contact ID for updates
   */
  async function saveOrUpdateContact(
    institutionId: string,
    contact: ResearchContactInput,
    existingContactId?: string
  ): Promise<ResearchContact | null> {
    if (existingContactId) {
      return updateContact(institutionId, existingContactId, contact);
    }
    return saveContact(institutionId, contact);
  }

  return {
    // State
    isInitialized,
    isLoading,
    error,
    universities,
    organizations,
    msas,
    selectedEntity,
    searchQuery,
    currentViewMode,
    mapBounds,
    filterByBounds,
    selectedConference,
    selectedOrgType,
    loadingStates,
    currentZoom,
    
    // Contact State
    institutionContacts,
    contactsLoading,
    contactsError,
    
    // Computed
    currentTypeLabel,
    filteredUniversities,
    filteredMsas,
    filteredOrganizations,
    mapMarkers,
    totalResults,
    
    // Actions
    initialize,
    fetchUniversities,
    fetchOrganizations,
    fetchMSAs,
    searchEntities,
    loadInitialData,
    setViewMode,
    setMapBounds,
    setCurrentZoom,
    onMapViewChanged,
    fetchPolygonsForVisibleMsas,
    fetchPolygonForMsa,
    setFilterByBounds,
    selectEntity,
    clearSelectedEntity,
    setConferenceFilter,
    setOrgTypeFilter,
    clearCache,
    
    // Contact Actions
    saveContact,
    updateContact,
    deleteContact,
    fetchContacts,
    getContactsForInstitution,
    saveOrUpdateContact
  };
});

