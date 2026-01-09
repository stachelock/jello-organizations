/**
 * MSA Firestore Service
 * Fetches MSA polygon data from Firestore (too large for Algolia indexing)
 */

import { firestore, collection, doc, getDoc, getDocs, query, where, type DocumentData } from '@/firebase/firestore';
import type { MsaItem, PolygonPaths } from '@/types/msa';

// Collection reference
const MSA_COLLECTION = 'msas';

/**
 * Convert Firestore object format to PolygonPaths array format
 * Firestore stores arrays as objects with numeric string keys
 */
function convertToPolygonPaths(data: unknown): PolygonPaths | null {
  if (!data) return null;
  
  // Already an array
  if (Array.isArray(data)) {
    return data as PolygonPaths;
  }
  
  // Object with numeric keys (Firestore array representation)
  if (typeof data === 'object') {
    const obj = data as Record<string, unknown>;
    const paths: Array<Array<{ lat: number; lng: number }>> = [];
    
    // Get keys and sort numerically
    const pathKeys = Object.keys(obj).filter(k => !isNaN(Number(k))).sort((a, b) => Number(a) - Number(b));
    
    for (const pathKey of pathKeys) {
      const pathData = obj[pathKey];
      if (!pathData) continue;
      
      const points: Array<{ lat: number; lng: number }> = [];
      
      if (Array.isArray(pathData)) {
        // Path is already an array
        for (const point of pathData) {
          if (point && typeof point.lat === 'number' && typeof point.lng === 'number') {
            points.push({ lat: point.lat, lng: point.lng });
          }
        }
      } else if (typeof pathData === 'object') {
        // Path is an object with numeric keys
        const pointObj = pathData as Record<string, unknown>;
        const pointKeys = Object.keys(pointObj).filter(k => !isNaN(Number(k))).sort((a, b) => Number(a) - Number(b));
        
        for (const pointKey of pointKeys) {
          const point = pointObj[pointKey] as { lat?: number; lng?: number } | null;
          if (point && typeof point.lat === 'number' && typeof point.lng === 'number') {
            points.push({ lat: point.lat, lng: point.lng });
          }
        }
      }
      
      if (points.length > 0) {
        paths.push(points);
      }
    }
    
    return paths.length > 0 ? paths : null;
  }
  
  return null;
}

/**
 * Get MSA document from Firestore by ID
 */
export async function getMsaById(msaId: string): Promise<MsaItem | null> {
  try {
    const docRef = doc(firestore, MSA_COLLECTION, msaId);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      console.log(`[MsaFirestoreService] MSA not found: ${msaId}`);
      return null;
    }
    
    const data = docSnap.data();
    return {
      id: docSnap.id,
      ...data,
    } as MsaItem;
  } catch (error) {
    console.error(`[MsaFirestoreService] Error fetching MSA ${msaId}:`, error);
    return null;
  }
}

/**
 * Get polygon data for a specific MSA
 */
export async function getMsaPolygon(msaId: string): Promise<PolygonPaths | null> {
  try {
    const msa = await getMsaById(msaId);
    return msa?.polygon || null;
  } catch (error) {
    console.error(`[MsaFirestoreService] Error fetching polygon for ${msaId}:`, error);
    return null;
  }
}

/**
 * Batch fetch polygon data for multiple MSAs
 * More efficient than individual fetches
 */
export async function getMsaPolygonsBatch(msaIds: string[]): Promise<Map<string, PolygonPaths>> {
  const polygonMap = new Map<string, PolygonPaths>();
  
  if (msaIds.length === 0) {
    return polygonMap;
  }
  
  try {
    // Firestore 'in' query supports up to 30 items, so we batch if needed
    const batchSize = 30;
    const batches: string[][] = [];
    
    for (let i = 0; i < msaIds.length; i += batchSize) {
      batches.push(msaIds.slice(i, i + batchSize));
    }
    
    for (const batch of batches) {
      const msaRef = collection(firestore, MSA_COLLECTION);
      // Query by 'id' field since that's what's stored in the document
      const q = query(msaRef, where('id', 'in', batch));
      const querySnap = await getDocs(q);
      
      querySnap.forEach((docSnap) => {
        const data = docSnap.data();
        const msaId = data.id || docSnap.id;
        
        if (data.polygon) {
          // Convert Firestore object format to array if needed
          const polygon = convertToPolygonPaths(data.polygon);
          if (polygon && polygon.length > 0) {
            polygonMap.set(msaId, polygon);
          }
        }
      });
    }
    
    console.log(`[MsaFirestoreService] Fetched polygons for ${polygonMap.size}/${msaIds.length} MSAs`);
    return polygonMap;
  } catch (error) {
    console.error('[MsaFirestoreService] Error batch fetching polygons:', error);
    return polygonMap;
  }
}

/**
 * Fetch all MSAs from Firestore (with polygon data)
 */
export async function getAllMsas(): Promise<MsaItem[]> {
  try {
    const msaRef = collection(firestore, MSA_COLLECTION);
    const querySnap = await getDocs(msaRef);
    
    const msas: MsaItem[] = [];
    querySnap.forEach((docSnap) => {
      const data = docSnap.data();
      msas.push({
        id: docSnap.id,
        ...data,
      } as MsaItem);
    });
    
    console.log(`[MsaFirestoreService] Fetched ${msas.length} MSAs from Firestore`);
    return msas;
  } catch (error) {
    console.error('[MsaFirestoreService] Error fetching all MSAs:', error);
    return [];
  }
}

/**
 * Enrich Algolia MSA results with polygon data from Firestore
 */
export async function enrichMsasWithPolygons<T extends { id: string }>(
  msas: T[]
): Promise<(T & { polygon?: PolygonPaths; boundarySource?: 'osm' | 'google' })[]> {
  if (msas.length === 0) {
    return msas;
  }
  
  const msaIds = msas.map(m => m.id);
  const polygonMap = await getMsaPolygonsBatch(msaIds);
  
  return msas.map(msa => {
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
}

export const msaFirestoreService = {
  getMsaById,
  getMsaPolygon,
  getMsaPolygonsBatch,
  getAllMsas,
  enrichMsasWithPolygons,
};

