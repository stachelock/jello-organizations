/**
 * Export service for downloading data as CSV
 */

import type { UniversityItem } from '@/types/university';
import type { OrganizationRootItem } from '@/types/organization';
import type { MsaItem } from '@/types/msa';

type ExportableItem = UniversityItem | OrganizationRootItem | MsaItem;

/**
 * Convert array of objects to CSV string
 */
function objectsToCSV(data: Record<string, any>[], headers?: string[]): string {
  if (data.length === 0) {
    return '';
  }

  // Get all unique keys if headers not provided
  const allKeys = headers || [...new Set(data.flatMap(obj => Object.keys(obj)))];
  
  // Create header row
  const headerRow = allKeys.join(',');
  
  // Create data rows
  const dataRows = data.map(obj => {
    return allKeys.map(key => {
      let value = obj[key];
      
      // Handle nested objects
      if (value && typeof value === 'object') {
        value = JSON.stringify(value);
      }
      
      // Handle null/undefined
      if (value === null || value === undefined) {
        return '';
      }
      
      // Convert to string and escape
      const strValue = String(value);
      
      // Escape quotes and wrap in quotes if contains comma, quote, or newline
      if (strValue.includes(',') || strValue.includes('"') || strValue.includes('\n')) {
        return `"${strValue.replace(/"/g, '""')}"`;
      }
      
      return strValue;
    }).join(',');
  });
  
  return [headerRow, ...dataRows].join('\n');
}

/**
 * Download content as a file
 */
function downloadFile(content: string, filename: string, mimeType: string = 'text/csv'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export universities to CSV
 */
export function exportUniversitiesToCSV(universities: UniversityItem[], filename = 'universities.csv'): void {
  const data = universities.map(u => ({
    id: u.id,
    name: u.name,
    city: u.location?.city || '',
    state: u.location?.state || '',
    conference: u.conference || '',
    platform: u.platform || '',
    organizations_url: u.organizations_url || '',
    verified: u.verified ? 'Yes' : 'No',
    active_in_scraper: u.active_in_scraper ? 'Yes' : 'No',
    latitude: u._geoloc?.lat || u.location?.lat || '',
    longitude: u._geoloc?.lng || u.location?.lng || ''
  }));
  
  const headers = [
    'id', 'name', 'city', 'state', 'conference', 'platform', 
    'organizations_url', 'verified', 'active_in_scraper', 'latitude', 'longitude'
  ];
  
  const csv = objectsToCSV(data, headers);
  downloadFile(csv, filename);
}

/**
 * Export organizations to CSV
 */
export function exportOrganizationsToCSV(organizations: OrganizationRootItem[], filename = 'organizations.csv'): void {
  const data = organizations.map(o => ({
    id: o.id,
    name: o.name,
    type: o.type || '',
    approved: o.approved ? 'Yes' : 'No',
    aliases: o.aliases?.join('; ') || ''
  }));
  
  const headers = ['id', 'name', 'type', 'approved', 'aliases'];
  
  const csv = objectsToCSV(data, headers);
  downloadFile(csv, filename);
}

/**
 * Export MSAs to CSV
 */
export function exportMSAsToCSV(msas: MsaItem[], filename = 'metro_areas.csv'): void {
  const data = msas.map(m => ({
    id: m.id,
    name: m.name,
    primary_city: m.primary_city,
    state: m.state,
    population: m.population || '',
    major_cities: m.major_cities?.join('; ') || '',
    latitude: m._geoloc?.lat || '',
    longitude: m._geoloc?.lng || ''
  }));
  
  const headers = ['id', 'name', 'primary_city', 'state', 'population', 'major_cities', 'latitude', 'longitude'];
  
  const csv = objectsToCSV(data, headers);
  downloadFile(csv, filename);
}

/**
 * Export to JSON
 */
export function exportToJSON(data: any[], filename: string): void {
  const json = JSON.stringify(data, null, 2);
  downloadFile(json, filename, 'application/json');
}

/**
 * Generate share link for an entity
 */
export function generateShareLink(entityType: string, entityId: string): string {
  const baseUrl = window.location.origin;
  return `${baseUrl}/${entityType}/${entityId}`;
}

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      return true;
    } catch {
      return false;
    } finally {
      document.body.removeChild(textarea);
    }
  }
}

