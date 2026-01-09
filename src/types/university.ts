/**
 * University types for Organizations app
 * Based on the Firestore structure at /universities
 */

export type UniversityPlatform = 
  | 'campuslabs'
  | 'campusgroups'
  | 'orgsync'
  | 'api'
  | 'custom';

export type Conference = 
  | 'sec'
  | 'big-ten'
  | 'big-12'
  | 'acc'
  | 'aac'
  | 'mountain-west'
  | 'sun-belt'
  | 'conference-usa'
  | 'mac'
  | 'pac-12'
  | 'ivy-league'
  | 'big-east'
  | 'atlantic-10'
  | 'southern-conference'
  | 'caa'
  | 'big-sky'
  | 'swac'
  | 'meac'
  | 'missouri-valley'
  | 'wcc'
  | 'other';

export interface UniversityLocation {
  city: string;
  state: string;
  country?: string;
  lat?: number;
  lng?: number;
}

export interface UniversityItem {
  id: string;
  objectID?: string;
  name: string;
  aliases?: string[];
  location: UniversityLocation;
  conference?: string;
  platform?: string;
  platform_type?: UniversityPlatform;
  organizations_url?: string;
  verified?: boolean;
  active_in_scraper?: boolean;
  notes?: string;
  _geoloc?: { lat: number; lng: number };
}

export interface UniversitySearchResult extends UniversityItem {
  _highlightResult?: Record<string, any>;
}

