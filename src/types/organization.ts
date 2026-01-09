/**
 * Organization types for Organizations app
 * Based on the Firestore structure at /organizations
 */

export type OrganizationType = 
  | 'collegiate' 
  | 'civic' 
  | 'religious' 
  | 'sports' 
  | 'professional' 
  | 'hobbyist' 
  | 'cultural'
  | 'business'
  | 'nonprofit'
  | 'general';

export type LocationType = 
  | 'university' 
  | 'metro_area' 
  | 'community' 
  | 'regional' 
  | 'national' 
  | 'international';

export type InstitutionType = 
  | 'university'
  | 'college'
  | 'high_school'
  | 'community'
  | 'regional'
  | 'national'
  | 'international';

export type DataSource = 
  | 'manual'
  | 'scraper'
  | 'import'
  | 'api'
  | 'migration';

export interface MetroArea {
  msa: string;
  city: string;
  state: string;
}

// ============================================================================
// Contact Information Types
// ============================================================================

export interface ContactPerson {
  id: string;
  name: string;
  title?: string;
  email?: string;
  phone?: string;
  isPrimary?: boolean;
  department?: string;
  notes?: string;
  addedBy?: string;
  addedAt?: string;
  lastVerifiedAt?: string;
  lastVerifiedBy?: string;
}

export interface Address {
  street1?: string;
  street2?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  isVerified?: boolean;
  verifiedAt?: string;
  verifiedBy?: string;
}

export interface SocialPresence {
  website?: string;
  instagram?: string;
  twitter?: string;
  facebook?: string;
  linkedin?: string;
  youtube?: string;
  tiktok?: string;
}

/**
 * Additional link entry for organizations
 */
export interface OrganizationLink {
  label: string;
  url: string;
  type?: 'official' | 'social' | 'resource' | 'other';
  addedBy?: string;
  addedAt?: string;
}

/**
 * Links collection for organizations
 */
export interface OrganizationLinks {
  primaryWebsite?: string;
  additionalLinks?: OrganizationLink[];
}

export interface LegalInfo {
  ein?: string;
  taxExemptStatus?: string;
  incorporationState?: string;
  foundedYear?: number;
  registrationNumber?: string;
}

export interface OrganizationDetails {
  contacts?: ContactPerson[];
  primaryAddress?: Address;
  mailingAddress?: Address;
  socialMedia?: SocialPresence;
  legalInfo?: LegalInfo;
  links?: OrganizationLinks;
  description?: string;
  mission?: string;
  memberCount?: number;
  annualBudget?: number;
  tags?: string[];
  categories?: string[];
}

export interface InstitutionDetails {
  contacts?: ContactPerson[];
  address?: Address;
  socialMedia?: SocialPresence;
  links?: OrganizationLinks;
  charterDate?: string;
  memberCount?: number;
  advisorName?: string;
  advisorEmail?: string;
  meetingSchedule?: string;
  isActive?: boolean;
  lastActiveDate?: string;
}

// ============================================================================
// Data Source & Edit History Types
// ============================================================================

export interface DataSourceMetadata {
  primarySource: DataSource;
  createdSource: DataSource;
  createdAt: string;
  createdBy?: string;
  updatedAt: string;
  updatedBy?: string;
  lastScrapedAt?: string;
  lastScrapedFrom?: string;
  scrapeJobId?: string;
  isProtected: boolean;
  protectedAt?: string;
  protectedBy?: string;
  protectedReason?: string;
  isVerified: boolean;
  verifiedAt?: string;
  verifiedBy?: string;
  needsReview: boolean;
  reviewReason?: string;
  reviewFlaggedAt?: string;
  reviewFlaggedBy?: string;
}

export interface FieldChange {
  field: string;
  oldValue?: any;
  newValue?: any;
  changeType: 'add' | 'update' | 'remove';
}

export interface EditHistoryEntry {
  id: string;
  timestamp: string;
  action: string;
  source: DataSource;
  userId?: string;
  userName?: string;
  userEmail?: string;
  changes: FieldChange[];
  summary?: string;
  reason?: string;
  sourceUrl?: string;
  jobId?: string;
  batchId?: string;
}

// ============================================================================
// Main Organization Types
// ============================================================================

export interface OrganizationRootItem {
  id: string;
  objectID?: string;
  name: string;
  aliases?: string[];
  approved: boolean;
  type?: OrganizationType;
  details?: OrganizationDetails;
  sourceMetadata?: DataSourceMetadata;
}

export interface InstitutionItem {
  id: string;
  name: string;
  aliases?: string[];
  approved?: boolean;
  location?: {
    city?: string;
    state?: string;
    country?: string;
  };
  type?: InstitutionType;
  locationType?: LocationType;
  universityRef?: string;
  metroArea?: MetroArea;
  details?: InstitutionDetails;
  sourceMetadata?: DataSourceMetadata;
}

export interface OrganizationWithInstitutions extends OrganizationRootItem {
  institutions?: InstitutionItem[];
}

export interface OrganizationColorScheme {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
}

export interface OrganizationProfile {
  type: OrganizationType;
  subtype?: string;
  gender?: 'male' | 'female' | 'mixed' | null;
  colorScheme?: OrganizationColorScheme;
  recommendedComponents?: string[];
  contentThemes?: string[];
}

export interface FullOrganizationDocument extends OrganizationWithInstitutions {
  profile?: OrganizationProfile;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
  editHistory?: EditHistoryEntry[];
  editHistoryCount?: number;
}

export interface OrganizationSearchResult extends OrganizationRootItem {
  _highlightResult?: Record<string, any>;
}

