/**
 * Algolia service for Organizations app
 * Supports four separate indices: universities, organizations, msa, sales_targets
 */

import algoliasearch, { SearchClient, SearchIndex } from 'algoliasearch';
import type { UniversityItem, UniversitySearchResult } from '@/types/university';
import type { OrganizationRootItem, OrganizationSearchResult } from '@/types/organization';
import type { MsaItem, MsaSearchResult } from '@/types/msa';
import type { EntityType, SalesTarget } from '@/types';

const APPLICATION_ID = import.meta.env.VITE_ALGOLIA_SEARCH_APP_ID as string;
const SEARCH_KEY = import.meta.env.VITE_ALGOLIA_SEARCH_API_KEY as string;
const INDEX_PREFIX = import.meta.env.VITE_ALGOLIA_INDEX_PREFIX || 'prod';

// Index names
const INDICES = {
  universities: `${INDEX_PREFIX}_universities`,
  organizations: `${INDEX_PREFIX}_organizations`,
  msa: `${INDEX_PREFIX}_msa`,
  salesTargets: `${INDEX_PREFIX}_sales_targets`
} as const;

export interface SearchOptions {
  query?: string;
  hitsPerPage?: number;
  page?: number;
  filters?: string;
  aroundLatLng?: string;
  aroundRadius?: number;
  insideBoundingBox?: string;
  facetFilters?: string[][];
}

export interface SearchResult<T> {
  hits: T[];
  nbHits: number;
  nbPages: number;
  page: number;
  hitsPerPage: number;
  processingTimeMS: number;
}

export interface CombinedSearchResult {
  universities: SearchResult<UniversitySearchResult>;
  organizations: SearchResult<OrganizationSearchResult>;
  msa: SearchResult<MsaSearchResult>;
  totalHits: number;
}

class AlgoliaOrganizationsService {
  private client: SearchClient | null = null;
  private indices: Map<string, SearchIndex> = new Map();

  /**
   * Initialize the Algolia client
   */
  initialize(): void {
    if (this.client) {
      return;
    }

    if (!APPLICATION_ID || !SEARCH_KEY) {
      console.error('[AlgoliaOrganizations] Missing Algolia credentials');
      return;
    }

    this.client = algoliasearch(APPLICATION_ID, SEARCH_KEY);
    console.log('[AlgoliaOrganizations] Client initialized', { 
      applicationId: APPLICATION_ID,
      indices: INDICES 
    });
  }

  /**
   * Get or create an index reference
   */
  private getIndex(indexName: string): SearchIndex {
    if (!this.client) {
      this.initialize();
    }

    if (!this.client) {
      throw new Error('Algolia client not initialized');
    }

    if (!this.indices.has(indexName)) {
      this.indices.set(indexName, this.client.initIndex(indexName));
    }

    return this.indices.get(indexName)!;
  }

  /**
   * Search universities index
   */
  async searchUniversities(options: SearchOptions = {}): Promise<SearchResult<UniversitySearchResult>> {
    const index = this.getIndex(INDICES.universities);
    
    const searchParams: any = {
      query: options.query || '',
      hitsPerPage: options.hitsPerPage || 100,
      page: options.page || 0,
    };

    if (options.filters) {
      searchParams.filters = options.filters;
    }

    if (options.aroundLatLng) {
      searchParams.aroundLatLng = options.aroundLatLng;
      if (options.aroundRadius) {
        searchParams.aroundRadius = options.aroundRadius;
      }
    }

    if (options.insideBoundingBox) {
      searchParams.insideBoundingBox = options.insideBoundingBox;
    }

    if (options.facetFilters) {
      searchParams.facetFilters = options.facetFilters;
    }

    try {
      const response = await index.search<UniversitySearchResult>(options.query || '', searchParams);
      
      console.log('[AlgoliaOrganizations] Universities search:', {
        query: options.query,
        nbHits: response.nbHits,
        page: response.page
      });

      return {
        hits: response.hits,
        nbHits: response.nbHits,
        nbPages: response.nbPages,
        page: response.page,
        hitsPerPage: response.hitsPerPage,
        processingTimeMS: response.processingTimeMS
      };
    } catch (error) {
      console.error('[AlgoliaOrganizations] Universities search failed:', error);
      throw error;
    }
  }

  /**
   * Search organizations index
   */
  async searchOrganizations(options: SearchOptions = {}): Promise<SearchResult<OrganizationSearchResult>> {
    const index = this.getIndex(INDICES.organizations);
    
    const searchParams: any = {
      query: options.query || '',
      hitsPerPage: options.hitsPerPage || 100,
      page: options.page || 0,
    };

    if (options.filters) {
      searchParams.filters = options.filters;
    }

    if (options.facetFilters) {
      searchParams.facetFilters = options.facetFilters;
    }

    try {
      const response = await index.search<OrganizationSearchResult>(options.query || '', searchParams);
      
      console.log('[AlgoliaOrganizations] Organizations search:', {
        query: options.query,
        nbHits: response.nbHits,
        page: response.page
      });

      return {
        hits: response.hits,
        nbHits: response.nbHits,
        nbPages: response.nbPages,
        page: response.page,
        hitsPerPage: response.hitsPerPage,
        processingTimeMS: response.processingTimeMS
      };
    } catch (error) {
      console.error('[AlgoliaOrganizations] Organizations search failed:', error);
      throw error;
    }
  }

  /**
   * Search MSA index
   */
  async searchMSAs(options: SearchOptions = {}): Promise<SearchResult<MsaSearchResult>> {
    const index = this.getIndex(INDICES.msa);
    
    const searchParams: any = {
      query: options.query || '',
      hitsPerPage: options.hitsPerPage || 100,
      page: options.page || 0,
    };

    if (options.filters) {
      searchParams.filters = options.filters;
    }

    if (options.aroundLatLng) {
      searchParams.aroundLatLng = options.aroundLatLng;
      if (options.aroundRadius) {
        searchParams.aroundRadius = options.aroundRadius;
      }
    }

    if (options.insideBoundingBox) {
      searchParams.insideBoundingBox = options.insideBoundingBox;
    }

    if (options.facetFilters) {
      searchParams.facetFilters = options.facetFilters;
    }

    try {
      const response = await index.search<MsaSearchResult>(options.query || '', searchParams);
      
      console.log('[AlgoliaOrganizations] MSA search:', {
        query: options.query,
        nbHits: response.nbHits,
        page: response.page
      });

      return {
        hits: response.hits,
        nbHits: response.nbHits,
        nbPages: response.nbPages,
        page: response.page,
        hitsPerPage: response.hitsPerPage,
        processingTimeMS: response.processingTimeMS
      };
    } catch (error) {
      console.error('[AlgoliaOrganizations] MSA search failed:', error);
      throw error;
    }
  }

  /**
   * Search all indices simultaneously
   */
  async searchAll(options: SearchOptions = {}): Promise<CombinedSearchResult> {
    const [universities, organizations, msa] = await Promise.all([
      this.searchUniversities(options),
      this.searchOrganizations(options),
      this.searchMSAs(options)
    ]);

    return {
      universities,
      organizations,
      msa,
      totalHits: universities.nbHits + organizations.nbHits + msa.nbHits
    };
  }

  /**
   * Search by entity type
   */
  async searchByType(type: EntityType, options: SearchOptions = {}): Promise<SearchResult<any>> {
    switch (type) {
      case 'university':
        return this.searchUniversities(options);
      case 'organization':
        return this.searchOrganizations(options);
      case 'msa':
        return this.searchMSAs(options);
      default:
        throw new Error(`Unknown entity type: ${type}`);
    }
  }

  /**
   * Get a single university by ID
   */
  async getUniversityById(id: string): Promise<UniversityItem | null> {
    const index = this.getIndex(INDICES.universities);
    
    try {
      const result = await index.getObject<UniversityItem>(id);
      return result;
    } catch (error: any) {
      if (error.status === 404) {
        return null;
      }
      throw error;
    }
  }

  /**
   * Get a single organization by ID
   */
  async getOrganizationById(id: string): Promise<OrganizationRootItem | null> {
    const index = this.getIndex(INDICES.organizations);
    
    try {
      const result = await index.getObject<OrganizationRootItem>(id);
      return result;
    } catch (error: any) {
      if (error.status === 404) {
        return null;
      }
      throw error;
    }
  }

  /**
   * Get a single MSA by ID
   */
  async getMsaById(id: string): Promise<MsaItem | null> {
    const index = this.getIndex(INDICES.msa);
    
    try {
      const result = await index.getObject<MsaItem>(id);
      return result;
    } catch (error: any) {
      if (error.status === 404) {
        return null;
      }
      throw error;
    }
  }

  /**
   * Search universities within map bounds
   */
  async searchUniversitiesInBounds(
    bounds: { north: number; south: number; east: number; west: number },
    options: Omit<SearchOptions, 'insideBoundingBox'> = {}
  ): Promise<SearchResult<UniversitySearchResult>> {
    const boundingBox = `${bounds.north},${bounds.west},${bounds.south},${bounds.east}`;
    return this.searchUniversities({
      ...options,
      insideBoundingBox: boundingBox
    });
  }

  /**
   * Search MSAs within map bounds
   */
  async searchMSAsInBounds(
    bounds: { north: number; south: number; east: number; west: number },
    options: Omit<SearchOptions, 'insideBoundingBox'> = {}
  ): Promise<SearchResult<MsaSearchResult>> {
    const boundingBox = `${bounds.north},${bounds.west},${bounds.south},${bounds.east}`;
    return this.searchMSAs({
      ...options,
      insideBoundingBox: boundingBox
    });
  }

  /**
   * Get universities by conference
   */
  async getUniversitiesByConference(conference: string): Promise<SearchResult<UniversitySearchResult>> {
    return this.searchUniversities({
      filters: `conference:"${conference}"`,
      hitsPerPage: 500
    });
  }

  /**
   * Get organizations by type
   */
  async getOrganizationsByType(type: string): Promise<SearchResult<OrganizationSearchResult>> {
    return this.searchOrganizations({
      filters: `type:"${type}"`,
      hitsPerPage: 500
    });
  }

  // ============================================================================
  // Sales Targets Methods (for institution-level organizations)
  // ============================================================================

  /**
   * Search sales targets index
   */
  async searchSalesTargets(options: SearchOptions = {}): Promise<SearchResult<SalesTarget>> {
    const index = this.getIndex(INDICES.salesTargets);
    
    const searchParams: any = {
      query: options.query || '',
      hitsPerPage: options.hitsPerPage || 100,
      page: options.page || 0,
    };

    if (options.filters) {
      searchParams.filters = options.filters;
    }

    if (options.facetFilters) {
      searchParams.facetFilters = options.facetFilters;
    }

    try {
      const response = await index.search<SalesTarget>(options.query || '', searchParams);
      
      console.log('[AlgoliaOrganizations] Sales targets search:', {
        query: options.query,
        filters: options.filters,
        nbHits: response.nbHits,
        page: response.page
      });

      return {
        hits: response.hits,
        nbHits: response.nbHits,
        nbPages: response.nbPages,
        page: response.page,
        hitsPerPage: response.hitsPerPage,
        processingTimeMS: response.processingTimeMS
      };
    } catch (error) {
      console.error('[AlgoliaOrganizations] Sales targets search failed:', error);
      throw error;
    }
  }

  /**
   * Get sales targets by university reference
   * Returns all organizations associated with a university
   */
  async getSalesTargetsByUniversity(universityRef: string): Promise<SalesTarget[]> {
    const result = await this.searchSalesTargets({
      filters: `universityRef:"${universityRef}"`,
      hitsPerPage: 500
    });
    return result.hits;
  }

  /**
   * Get sales targets by MSA reference
   * Returns all organizations associated with a metro area
   */
  async getSalesTargetsByMsa(msaRef: string): Promise<SalesTarget[]> {
    const result = await this.searchSalesTargets({
      filters: `msaRef:"${msaRef}"`,
      hitsPerPage: 500
    });
    return result.hits;
  }

  /**
   * Get a single sales target by ID
   */
  async getSalesTargetById(id: string): Promise<SalesTarget | null> {
    const index = this.getIndex(INDICES.salesTargets);
    
    try {
      const result = await index.getObject<SalesTarget>(id);
      return result;
    } catch (error: any) {
      if (error.status === 404) {
        return null;
      }
      throw error;
    }
  }

  /**
   * Get sales targets by type
   */
  async getSalesTargetsByType(type: string): Promise<SalesTarget[]> {
    const result = await this.searchSalesTargets({
      filters: `type:"${type}"`,
      hitsPerPage: 500
    });
    return result.hits;
  }

  /**
   * Get sales targets by conference
   */
  async getSalesTargetsByConference(conference: string): Promise<SalesTarget[]> {
    // Use flexible conference matching
    const conferenceFilters: Record<string, string> = {
      'SEC': 'conference:SEC OR conference:"Southeastern Conference" OR conference:"Southeastern Conference (SEC)"',
      'Big Ten': 'conference:"Big Ten" OR conference:"Big Ten Conference"',
      'ACC': 'conference:ACC OR conference:"Atlantic Coast Conference" OR conference:"Atlantic Coast Conference (ACC)"',
      'Pac-12': 'conference:"Pac-12" OR conference:"Pac-12 Conference"',
      'Big 12': 'conference:"Big 12" OR conference:"Big 12 Conference"',
      'Big East': 'conference:"Big East" OR conference:"Big East Conference"',
      'American Athletic': 'conference:"American Athletic" OR conference:"American Athletic Conference" OR conference:AAC',
      'Mountain West': 'conference:"Mountain West" OR conference:"Mountain West Conference"'
    };

    const filter = conferenceFilters[conference] || `conference:"${conference}"`;
    const result = await this.searchSalesTargets({
      filters: filter,
      hitsPerPage: 500
    });
    return result.hits;
  }

  /**
   * Get sales targets by tag
   */
  async getSalesTargetsByTag(tag: string): Promise<SalesTarget[]> {
    const result = await this.searchSalesTargets({
      filters: `tags:"${tag}"`,
      hitsPerPage: 500
    });
    return result.hits;
  }

  /**
   * Clear index cache
   */
  clearCache(): void {
    this.indices.clear();
    console.log('[AlgoliaOrganizations] Cache cleared');
  }
}

// Export singleton instance
export const algoliaOrganizationsService = new AlgoliaOrganizationsService();

