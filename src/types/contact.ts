/**
 * Research Contact types for Organizations app
 * Contacts are stored at: organizations/institutions/{institutionId}/contacts/{contactId}
 */

/**
 * Research quality rating (1-5 stars)
 */
export type ResearchQuality = 1 | 2 | 3 | 4 | 5;

/**
 * Quality rating labels
 */
export const QUALITY_LABELS: Record<ResearchQuality, string> = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent'
};

/**
 * Individual research contact for an institution
 * This represents a contact person discovered during research
 */
export interface ResearchContact {
  /** Unique identifier for the contact (auto-generated if not provided) */
  id: string;
  
  /** Contact's full name (required) */
  name: string;
  
  /** Contact's email address (required) */
  email: string;
  
  /** Position or title (e.g., "President", "Advisor") */
  title?: string;
  
  /** Phone number */
  phone?: string;
  
  /** Research quality rating (1-5) */
  researchQuality?: ResearchQuality;
  
  /** Additional notes about the contact or research */
  notes?: string;
  
  /** Is this the primary contact for the institution? */
  isPrimary?: boolean;
  
  // Audit fields (managed by firekit-ts)
  /** User ID who added this contact */
  createdBy?: string;
  /** ISO timestamp when contact was added */
  createdAt?: string;
  /** User ID who last updated this contact */
  updatedBy?: string;
  /** ISO timestamp when contact was last updated */
  updatedAt?: string;
}

/**
 * Payload for creating/updating a research contact
 * Omits server-managed fields
 */
export interface ResearchContactInput {
  name: string;
  email: string;
  title?: string;
  phone?: string;
  researchQuality?: ResearchQuality;
  notes?: string;
  isPrimary?: boolean;
}

/**
 * Reference to the institution this contact belongs to
 */
export interface InstitutionContactRef {
  /** Parent organization ID (e.g., "pi_kappa_alpha") */
  organizationId: string;
  /** Institution ID (e.g., "auburn", "birmingham-al") */
  institutionId: string;
  /** Institution type: 'university' or 'msa' */
  institutionType: 'university' | 'msa';
}

/**
 * Full contact with institution reference
 */
export interface ResearchContactWithRef extends ResearchContact {
  ref: InstitutionContactRef;
}

