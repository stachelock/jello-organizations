export * from './university';
export * from './organization';
export * from './msa';
export * from './contact';

/**
 * Entity type discriminator for unified handling
 */
export type EntityType = 'university' | 'organization' | 'msa';

/**
 * Unified entity for map display
 */
export interface MapEntity {
  id: string;
  type: EntityType;
  name: string;
  location?: {
    lat: number;
    lng: number;
  };
  /** Viewport bounds for area entities (like MSAs) - fallback if no polygon */
  viewport?: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
  /** Actual geographic boundary polygon paths (preferred over viewport) */
  polygon?: Array<Array<{ lat: number; lng: number }>>;
  /** Source of boundary data */
  boundarySource?: 'osm' | 'google';
  subtitle?: string;
}

/**
 * Auth session state
 */
export interface AuthState {
  status: 'idle' | 'authenticating' | 'completed' | 'error';
  uid?: string;
  email?: string;
  displayName?: string;
  phoneNumber?: string;
  error?: string;
}

// ============================================================================
// Sales Target Types (for institution-level organizations)
// ============================================================================

export type SalesTargetType = 
  | 'greek_chapter'
  | 'civic_club'
  | 'professional_org'
  | 'sports_club'
  | 'religious_org'
  | 'nonprofit'
  | 'other';

/**
 * Research quality rating (1-5 stars)
 */
export type ResearchQuality = 1 | 2 | 3 | 4 | 5;

/**
 * SalesTarget - A flattened record for organizations
 * Combines parent organization (e.g., "Alpha Delta Pi") with
 * institution (e.g., "Auburn University chapter")
 */
export interface SalesTarget {
  // Identifiers
  id: string;                     // Composite: "{orgId}_{institutionId}"
  objectID?: string;              // Algolia ID
  organizationId: string;         // Parent org ID (e.g., "alpha_delta_pi")
  institutionId: string;          // Institution ID (e.g., "auburn")
  
  // Display names
  name: string;                   // Full display: "Alpha Delta Pi - Auburn University"
  organizationName: string;       // Parent org: "Alpha Delta Pi"
  institutionName: string;        // Institution: "Auburn University"
  chapterDesignation?: string;    // e.g., "Alpha Gamma", "Delta Sigma"
  aliases?: string[];             // Org aliases (e.g., ["Fiji", "Phi Gam"] for Phi Gamma Delta)
  
  // Categorization
  type: import('./organization').OrganizationType;
  targetType: SalesTargetType;
  tags: string[];
  
  // Location
  locationType: import('./organization').LocationType;
  city?: string;
  state?: string;
  universityRef?: string;
  msaRef?: string;
  conference?: string;            // e.g., "SEC", "Big Ten"
  _geoloc?: { lat: number; lng: number };
  
  // Contact summary (from Algolia)
  hasContacts: boolean;
  hasEmail: boolean;
  primaryContactName?: string;
  primaryContactEmail?: string;
  
  // Social
  website?: string;
  hasInstagram?: boolean;
  hasFacebook?: boolean;
  
  // Research quality
  researchQuality?: ResearchQuality;  // 1-5 rating
  
  // Algolia highlight result
  _highlightResult?: Record<string, any>;
}

