/**
 * Metro Statistical Area (MSA) types for Organizations app
 */

/**
 * Geographic bounds representing a viewport or area
 * Compatible with Google Maps LatLngBoundsLiteral
 */
export interface GeoBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

/**
 * A single point with latitude and longitude
 */
export interface LatLngLiteral {
  lat: number;
  lng: number;
}

/**
 * Polygon paths for geographic boundaries
 * Each path is an array of points forming a closed polygon
 */
export type PolygonPaths = LatLngLiteral[][];

export interface MsaItem {
  id: string;
  objectID?: string;
  name: string;
  primary_city: string;
  state: string;
  population: number;
  major_cities: string[];
  _geoloc?: { lat: number; lng: number };
  /** Viewport bounds for displaying the MSA on a map (fallback) */
  viewport?: GeoBounds;
  /** Actual geographic boundary polygon from OpenStreetMap */
  polygon?: PolygonPaths;
  /** Source of the boundary data */
  boundarySource?: 'osm' | 'google';
}

export interface MsaSearchResult extends MsaItem {
  _highlightResult?: Record<string, any>;
}

export interface MsaWithOrganizations extends MsaItem {
  organizations?: string[];
  organizationCount?: number;
}

