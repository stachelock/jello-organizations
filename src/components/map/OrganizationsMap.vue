<template>
  <div class="relative w-full h-full">
    <!-- Loading Indicator -->
    <div 
      v-if="isLoading && mapMarkers.length > 0"
      class="absolute top-4 right-4 z-10 bg-white rounded-lg shadow-md px-3 py-2 flex items-center space-x-2"
    >
      <UiLoading size="xs" theme="primary" />
      <span class="text-xs text-gray-600">Updating...</span>
    </div>

    <!-- Map Error State -->
    <div 
      v-if="mapError" 
      class="absolute inset-0 flex items-center justify-center bg-red-50 z-20"
    >
      <div class="text-center p-6 max-w-md">
        <div class="text-red-600 mb-4">
          <svg class="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9z"></path>
          </svg>
        </div>
        <h3 class="text-lg font-semibold text-red-800 mb-2">Map Loading Failed</h3>
        <p class="text-red-600 mb-4">{{ mapError }}</p>
        <UiButton 
          label="Retry"
          theme="danger"
          @click="retryMapLoad"
        />
      </div>
    </div>

    <!-- Map Container -->
    <div 
      v-show="!mapError"
      class="w-full h-full relative overflow-hidden"
    >
      <GoogleMap
        v-if="isGoogleMapsReady"
        id="organizations-map"
        ref="mapRef"
        :api-promise="googleApiPromise"
        :center="mapCenter"
        :zoom="mapZoom"
        :styles="mapStyles"
        :disable-default-ui="true"
        :clickable-icons="false"
        style="width: 100%; height: 100%; position: relative; overflow: hidden;"
        @idle="onMapIdle"
        @zoom_changed="onZoomChanged"
        @bounds_changed="onBoundsChanged"
        @click="onMapClick"
      >
        <template #default="{ ready, map }">
          <template v-if="ready && map">
            <!-- MSA Polygons (actual geographic boundaries from OSM) -->
            <Polygon
              v-for="msa in polygonMsas"
              :key="`polygon-${msa.id}`"
              :options="getPolygonOptions(msa)"
              @click="() => handleMarkerClick(msa)"
            />
            
            <!-- MSA Rectangles (viewport bounds fallback) -->
            <Rectangle
              v-for="msa in rectangleMsas"
              :key="`rect-${msa.id}`"
              :options="getRectangleOptions(msa)"
              @click="() => handleMarkerClick(msa)"
            />
            
            <!-- Point Markers (universities and MSAs without boundaries) -->
            <Marker
              v-for="marker in [...pointMarkers, ...pointMsas]"
              :key="marker.id"
              :options="getMarkerOptions(marker)"
              @click="() => handleMarkerClick(marker)"
            />
          </template>
        </template>
      </GoogleMap>
    </div>

    <!-- Map Controls -->
    <div class="absolute bottom-4 left-4 z-10 flex flex-col space-y-2">
      <!-- Zoom Controls -->
      <div class="bg-white rounded-lg shadow-md overflow-hidden w-8">
        <button 
          @click="zoomIn"
          class="block w-8 h-8 flex items-center justify-center hover:bg-gray-50 border-b border-gray-200"
          aria-label="Zoom in"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
          </svg>
        </button>
        <button 
          @click="zoomOut"
          class="block w-8 h-8 flex items-center justify-center hover:bg-gray-50"
          aria-label="Zoom out"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"></path>
          </svg>
        </button>
      </div>

      <!-- Center on US Button -->
      <button
        @click="centerOnUS"
        class="bg-white rounded-lg shadow-md px-2 py-2 hover:bg-gray-50 text-xs font-medium text-gray-700"
        title="Center on US"
      >
        🇺🇸 Center
      </button>

      <!-- MSA Boundary Toggle -->
      <div 
        v-if="hasMsaMarkers"
        class="bg-white rounded-lg shadow-md px-3 py-2"
      >
        <label class="flex items-center space-x-2 cursor-pointer">
          <div class="relative">
            <input 
              type="checkbox"
              v-model="showMsaBoundaries"
              class="sr-only peer"
            />
            <div class="w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600"></div>
          </div>
          <span class="text-xs font-medium text-gray-700 whitespace-nowrap">
            <svg class="w-3 h-3 inline-block mr-0.5 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd" />
            </svg>
            Boundaries
          </span>
        </label>
      </div>
    </div>

    <!-- Loading Initial Data -->
    <div 
      v-if="isLoading && mapMarkers.length === 0"
      class="absolute top-4 left-4 z-10 bg-white rounded-lg shadow-md p-4 flex items-center space-x-3"
    >
      <UiLoading size="sm" theme="primary" />
      <div class="text-sm text-gray-600 font-medium">Loading map data...</div>
    </div>

    <!-- Marker count badge -->
    <div 
      v-if="mapMarkers.length > 0"
      class="absolute top-4 right-4 z-10 bg-white/90 backdrop-blur rounded-md px-2 py-1 text-xs text-gray-700 shadow"
    >
      {{ visibleMarkers.length }} / {{ mapMarkers.length }} visible
    </div>

    <!-- Boundary visibility hint (shown when boundaries toggle is off) -->
    <div 
      v-if="hasMsaMarkers && !shouldShowBoundaries"
      class="absolute top-14 right-4 z-10 bg-purple-100/90 backdrop-blur rounded-md px-2 py-1.5 text-xs text-purple-700 shadow max-w-48"
    >
      Toggle <span class="font-medium">Boundaries</span> to see metro area outlines
    </div>

    <!-- Loading polygons indicator -->
    <div 
      v-if="isLoadingPolygons && shouldShowBoundaries"
      class="absolute top-14 right-4 z-10 bg-purple-100/90 backdrop-blur rounded-md px-2 py-1.5 text-xs text-purple-700 shadow flex items-center space-x-1.5"
    >
      <UiLoading size="xs" theme="primary" />
      <span>Loading boundaries...</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { GoogleMap, Marker, Polygon, Rectangle } from 'vue3-google-map';
import { Loader } from '@googlemaps/js-api-loader';
import { ultraLight } from 'vue3-google-map/themes';
import { useOrganizationsStore } from '@/store/organizations.store';
import type { MapEntity, EntityType } from '@/types';
import UiLoading from '@/components/ui/UiLoading.vue';
import UiButton from '@/components/ui/UiButton.vue';

// Debounce helper
function debounce<T extends (...args: any[]) => any>(fn: T, ms: number): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), ms);
  };
}

// Props
interface Props {
  initialCenter?: { lat: number; lng: number };
  initialZoom?: number;
}

const props = withDefaults(defineProps<Props>(), {
  initialCenter: () => ({ lat: 39.8283, lng: -98.5795 }), // Geographic center of US
  initialZoom: 4
});

// Constants
const MSA_DETAIL_ZOOM = 8; // Zoom level when clicking on an MSA to show its boundary
const UNIVERSITY_DETAIL_ZOOM = 14; // Zoom level when clicking on a university
const ZOOM_ANIMATION_DELAY = 400; // ms to wait for zoom animation to complete

// Emits
const emit = defineEmits<{
  'entity-click': [entity: MapEntity];
  'bounds-changed': [bounds: { north: number; south: number; east: number; west: number }];
}>();

// Store
const organizationsStore = useOrganizationsStore();

// Map state
const mapRef = ref<InstanceType<typeof GoogleMap> | null>(null);
const mapCenter = ref<google.maps.LatLngLiteral>(props.initialCenter);
const mapZoom = ref<number>(props.initialZoom);
const mapError = ref<string | null>(null);
const googleApiPromise = ref<Promise<typeof google> | null>(null);
const isGoogleMapsReady = ref(false);
const currentBounds = ref<google.maps.LatLngBounds | null>(null);
const showMsaBoundaries = ref(false); // Toggle for showing MSA boundaries regardless of zoom

// Loading state
const isLoading = computed(() => organizationsStore.isLoading);
const isLoadingPolygons = computed(() => organizationsStore.loadingStates.polygons);

// Map markers from store
const mapMarkers = computed(() => organizationsStore.mapMarkers);

// Visible markers (within current bounds)
const visibleMarkers = computed(() => {
  if (!currentBounds.value) {
    return mapMarkers.value;
  }
  
  return mapMarkers.value.filter(marker => {
    if (!marker.location) return false;
    return currentBounds.value!.contains(
      new google.maps.LatLng(marker.location.lat, marker.location.lng)
    );
  });
});

// Point markers (entities without area boundaries - universities)
const pointMarkers = computed(() => {
  return visibleMarkers.value.filter(m => m.type !== 'msa');
});

// Check if we should show boundaries - only when toggle is explicitly enabled
const shouldShowBoundaries = computed(() => showMsaBoundaries.value);

// Check if there are any MSA markers visible (for showing the boundary toggle)
const hasMsaMarkers = computed(() => 
  visibleMarkers.value.some(m => m.type === 'msa')
);

// MSA markers with polygon boundaries (only show when zoomed in)
const polygonMsas = computed(() => {
  if (!shouldShowBoundaries.value) return [];
  return visibleMarkers.value.filter(m => 
    m.type === 'msa' && m.polygon && m.polygon.length > 0
  );
});

// MSA markers with viewport bounds only (no polygon) - only show when zoomed in
const rectangleMsas = computed(() => {
  if (!shouldShowBoundaries.value) return [];
  return visibleMarkers.value.filter(m => 
    m.type === 'msa' && !m.polygon && m.viewport
  );
});

// MSA markers as points - show when zoomed out OR when no boundary data exists
const pointMsas = computed(() => {
  // When zoomed out, show ALL MSAs as points
  if (!shouldShowBoundaries.value) {
    return visibleMarkers.value.filter(m => m.type === 'msa');
  }
  // When zoomed in, only show MSAs without boundary data as points
  return visibleMarkers.value.filter(m => 
    m.type === 'msa' && !m.polygon && !m.viewport
  );
});

// MSA boundary style colors
const msaBoundaryColors = {
  stroke: '#7c3aed', // Purple
  fill: '#7c3aed'
};

// Get polygon options for an MSA
function getPolygonOptions(msa: MapEntity): google.maps.PolygonOptions {
  return {
    paths: msa.polygon,
    strokeColor: msaBoundaryColors.stroke,
    strokeOpacity: 0.8,
    strokeWeight: 2,
    fillColor: msaBoundaryColors.fill,
    fillOpacity: 0.25,
    clickable: true,
    zIndex: 1
  };
}

// Get rectangle options for an MSA
function getRectangleOptions(msa: MapEntity): google.maps.RectangleOptions {
  return {
    bounds: msa.viewport!,
    strokeColor: msaBoundaryColors.stroke,
    strokeOpacity: 0.8,
    strokeWeight: 2,
    fillColor: msaBoundaryColors.fill,
    fillOpacity: 0.2,
    clickable: true,
    zIndex: 1
  };
}

// Map styles
const mapStyles = ultraLight;

// Marker colors by type
const markerColors: Record<EntityType, string> = {
  university: '#1e40af', // Blue
  organization: '#059669', // Green
  msa: '#7c3aed' // Purple
};

// Initialize Google Maps
async function initializeGoogleMaps() {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  
  if (!apiKey) {
    mapError.value = 'Google Maps API key not configured';
    console.error('[OrganizationsMap] Missing VITE_GOOGLE_MAPS_API_KEY');
    return;
  }

  try {
    const loader = new Loader({
      apiKey,
      version: 'weekly',
      libraries: ['places', 'geometry']
    });

    googleApiPromise.value = loader.load();
    await googleApiPromise.value;
    isGoogleMapsReady.value = true;
    console.log('[OrganizationsMap] Google Maps initialized');
  } catch (error: any) {
    console.error('[OrganizationsMap] Failed to load Google Maps:', error);
    mapError.value = error.message || 'Failed to load Google Maps';
  }
}

function retryMapLoad() {
  mapError.value = null;
  initializeGoogleMaps();
}

// Get marker options
function getMarkerOptions(marker: MapEntity): google.maps.MarkerOptions {
  const color = markerColors[marker.type] || markerColors.university;
  
  return {
    position: marker.location!,
    title: marker.name,
    icon: {
      path: google.maps.SymbolPath.CIRCLE,
      scale: 8,
      fillColor: color,
      fillOpacity: 0.9,
      strokeColor: '#ffffff',
      strokeWeight: 2
    },
    zIndex: marker.type === 'university' ? 10 : 5
  };
}

// Event handlers
async function handleMarkerClick(marker: MapEntity) {
  console.log('[OrganizationsMap] Marker clicked:', marker);
  
  // Zoom to the entity before opening the slideover
  await zoomToEntity(marker);
  
  // Wait for the zoom animation to settle before emitting
  await new Promise(resolve => setTimeout(resolve, ZOOM_ANIMATION_DELAY));
  
  emit('entity-click', marker);
}

/**
 * Zoom the map to fit an entity's boundaries or location
 * For MSAs, this will zoom to show the polygon or viewport bounds
 * For universities, this will zoom to a detailed street-level view
 * Will fetch polygon data if not already loaded for MSAs
 */
async function zoomToEntity(entity: MapEntity) {
  if (!mapRef.value?.map) return;
  
  const map = mapRef.value.map;
  
  // For universities, zoom to a detailed view centered on the location
  if (entity.type === 'university' && entity.location) {
    map.setCenter(entity.location);
    map.setZoom(UNIVERSITY_DETAIL_ZOOM);
    return;
  }
  
  // For MSAs, try to fetch polygon if not present
  if (entity.type === 'msa' && !entity.polygon) {
    await organizationsStore.fetchPolygonForMsa(entity.id);
    // Get the updated entity from the store
    const updatedMsa = organizationsStore.msas.find(m => m.id === entity.id);
    if (updatedMsa?.polygon) {
      entity = { ...entity, polygon: updatedMsa.polygon };
    }
  }
  
  if (entity.polygon && entity.polygon.length > 0) {
    // Fit to polygon bounds
    const bounds = new google.maps.LatLngBounds();
    entity.polygon.forEach(path => {
      path.forEach(point => {
        bounds.extend(new google.maps.LatLng(point.lat, point.lng));
      });
    });
    
    const boundsJson = bounds.toJSON();
    
    // Sanity check: if bounds span more than 10 degrees in either direction,
    // the polygon data may be corrupted - fall back to location
    const latSpan = boundsJson.north - boundsJson.south;
    const lngSpan = boundsJson.east - boundsJson.west;
    const maxReasonableSpan = 10; // Most MSAs shouldn't span more than 10 degrees
    
    const boundsAreReasonable = latSpan > 0 && latSpan < maxReasonableSpan && 
      lngSpan > 0 && lngSpan < maxReasonableSpan;
    
    if (boundsAreReasonable) {
      map.fitBounds(bounds, { top: 50, right: 50, bottom: 50, left: 50 });
    } else if (entity.location) {
      // Polygon bounds corrupted, fall back to location
      map.setCenter(entity.location);
      map.setZoom(MSA_DETAIL_ZOOM);
    }
  } else if (entity.viewport) {
    // Fit to viewport bounds
    const bounds = new google.maps.LatLngBounds(
      { lat: entity.viewport.south, lng: entity.viewport.west },
      { lat: entity.viewport.north, lng: entity.viewport.east }
    );
    map.fitBounds(bounds, { top: 50, right: 50, bottom: 50, left: 50 });
  } else if (entity.location) {
    // Fallback: zoom to center point
    map.setCenter(entity.location);
    map.setZoom(MSA_DETAIL_ZOOM);
  }
}

function onMapIdle() {
  updateBounds();
}

function onZoomChanged() {
  if (mapRef.value?.map) {
    mapZoom.value = mapRef.value.map.getZoom() || props.initialZoom;
  }
}

// Debounced bounds update to avoid excessive polygon fetches while panning
const debouncedUpdateBounds = debounce(updateBounds, 300);

function onBoundsChanged() {
  // Update local bounds immediately for visibility filtering
  if (mapRef.value?.map) {
    const bounds = mapRef.value.map.getBounds();
    if (bounds) {
      currentBounds.value = bounds;
    }
  }
  // Debounce the store update and polygon fetch
  debouncedUpdateBounds();
}

function onMapClick() {
  // Could close info windows or deselect entities here
}

function updateBounds() {
  if (!mapRef.value?.map) return;
  
  const bounds = mapRef.value.map.getBounds();
  const zoom = mapRef.value.map.getZoom() || props.initialZoom;
  
  if (bounds) {
    currentBounds.value = bounds;
    
    const ne = bounds.getNorthEast();
    const sw = bounds.getSouthWest();
    
    const boundsData = {
      north: ne.lat(),
      south: sw.lat(),
      east: ne.lng(),
      west: sw.lng()
    };
    
    // Pass the boundaries toggle state to control polygon loading
    organizationsStore.onMapViewChanged(zoom, boundsData, showMsaBoundaries.value);
    emit('bounds-changed', boundsData);
  }
}

// Zoom controls
function zoomIn() {
  if (mapRef.value?.map) {
    const currentZoom = mapRef.value.map.getZoom() || 4;
    mapRef.value.map.setZoom(currentZoom + 1);
  }
}

function zoomOut() {
  if (mapRef.value?.map) {
    const currentZoom = mapRef.value.map.getZoom() || 4;
    mapRef.value.map.setZoom(Math.max(currentZoom - 1, 2));
  }
}

function centerOnUS() {
  mapCenter.value = { lat: 39.8283, lng: -98.5795 };
  mapZoom.value = 4;
  if (mapRef.value?.map) {
    mapRef.value.map.setCenter(mapCenter.value);
    mapRef.value.map.setZoom(mapZoom.value);
  }
}

// Expose methods for parent components
defineExpose({
  zoomIn,
  zoomOut,
  centerOnUS,
  zoomToEntity,
  getMap: () => mapRef.value?.map
});

// Watch for boundary toggle changes - fetch polygons when enabled
watch(showMsaBoundaries, async (enabled) => {
  if (enabled && currentBounds.value) {
    // When toggle is enabled, force fetch polygons for visible MSAs (bypass zoom check)
    await organizationsStore.fetchPolygonsForVisibleMsas(true);
  }
});

// Lifecycle
onMounted(() => {
  initializeGoogleMaps();
});
</script>

<style scoped>
.cluster-marker {
  @apply flex items-center justify-center rounded-full text-white font-bold shadow-lg;
  width: 36px;
  height: 36px;
  font-size: 12px;
}

.cluster-small {
  width: 30px;
  height: 30px;
  font-size: 11px;
}

.cluster-medium {
  width: 40px;
  height: 40px;
  font-size: 13px;
}

.cluster-large {
  width: 48px;
  height: 48px;
  font-size: 14px;
}
</style>

