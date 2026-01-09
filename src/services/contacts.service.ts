/**
 * Contacts Service
 * Handles CRUD operations for research contacts via firekitTsOnCallFirestoreSwitch
 * 
 * Firestore path: organizations/institutions/{institutionId}/contacts/{contactId}
 * 
 * The service uses firekit-ts which automatically handles:
 * - createdAt/createdBy timestamps on set
 * - updatedAt/updatedBy timestamps on update
 */

import { useFunctionsStore } from '@/store/functions.store';
import type { 
  ResearchContact, 
  ResearchContactInput, 
  InstitutionContactRef 
} from '@/types/contact';

/**
 * Generate a unique contact ID
 */
function generateContactId(): string {
  return `contact_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Build the Firestore path for a contact document
 * Path: organizations/institutions/{institutionId}/contacts/{contactId}
 */
function buildContactPath(institutionId: string, contactId: string): string {
  return `organizations/institutions/${institutionId}/contacts/${contactId}`;
}

/**
 * Build the Firestore path for the contacts collection
 * Path: organizations/institutions/{institutionId}/contacts
 */
function buildContactsCollectionPath(institutionId: string): string {
  return `organizations/institutions/${institutionId}/contacts`;
}

/**
 * Firestore switch payload types
 */
interface FirestoreSwitchPayload {
  action: 'set' | 'update' | 'delete' | 'get' | 'list' | 'query';
  path: string;
  payload?: Record<string, unknown>;
  merge?: boolean;
}

interface FirestoreSwitchResponse<T = unknown> {
  type: 'Success' | 'Error';
  message?: string;
  data?: T;
}

/**
 * Save a new research contact for an institution
 * Uses 'set' action which adds createdAt/createdBy timestamps
 * 
 * @param institutionId - The institution ID (university or MSA)
 * @param contact - The contact data to save
 * @returns The saved contact with server-generated fields
 */
export async function saveContact(
  institutionId: string,
  contact: ResearchContactInput
): Promise<ResearchContact | null> {
  const functionsStore = useFunctionsStore();
  const contactId = generateContactId();
  const path = buildContactPath(institutionId, contactId);
  
  const payload: ResearchContact = {
    id: contactId,
    ...contact,
  };

  try {
    console.log(`[ContactsService] Saving contact to ${path}`, payload);
    
    const response = await functionsStore.callFunction<FirestoreSwitchPayload, FirestoreSwitchResponse<ResearchContact>>({
      function_name: 'firekitTsOnCallFirestoreSwitch',
      function_payload: {
        action: 'set',
        path,
        payload: payload as unknown as Record<string, unknown>,
        merge: false // New document, don't merge
      }
    });

    if (response?.type === 'Success') {
      console.log(`[ContactsService] Contact saved successfully:`, response.data);
      return response.data || payload;
    }
    
    console.error(`[ContactsService] Failed to save contact:`, response?.message);
    return null;
  } catch (error) {
    console.error(`[ContactsService] Error saving contact:`, error);
    throw error;
  }
}

/**
 * Update an existing research contact
 * Uses 'update' action which adds updatedAt/updatedBy timestamps
 * 
 * @param institutionId - The institution ID
 * @param contactId - The contact ID to update
 * @param updates - Partial contact data to update
 * @returns The updated contact
 */
export async function updateContact(
  institutionId: string,
  contactId: string,
  updates: Partial<ResearchContactInput>
): Promise<ResearchContact | null> {
  const functionsStore = useFunctionsStore();
  const path = buildContactPath(institutionId, contactId);

  try {
    console.log(`[ContactsService] Updating contact at ${path}`, updates);
    
    const response = await functionsStore.callFunction<FirestoreSwitchPayload, FirestoreSwitchResponse<ResearchContact>>({
      function_name: 'firekitTsOnCallFirestoreSwitch',
      function_payload: {
        action: 'update',
        path,
        payload: updates as Record<string, unknown>
      }
    });

    if (response?.type === 'Success') {
      console.log(`[ContactsService] Contact updated successfully:`, response.data);
      return response.data || null;
    }
    
    console.error(`[ContactsService] Failed to update contact:`, response?.message);
    return null;
  } catch (error) {
    console.error(`[ContactsService] Error updating contact:`, error);
    throw error;
  }
}

/**
 * Delete a research contact
 * 
 * @param institutionId - The institution ID
 * @param contactId - The contact ID to delete
 * @returns True if deleted successfully
 */
export async function deleteContact(
  institutionId: string,
  contactId: string
): Promise<boolean> {
  const functionsStore = useFunctionsStore();
  const path = buildContactPath(institutionId, contactId);

  try {
    console.log(`[ContactsService] Deleting contact at ${path}`);
    
    const response = await functionsStore.callFunction<FirestoreSwitchPayload, FirestoreSwitchResponse>({
      function_name: 'firekitTsOnCallFirestoreSwitch',
      function_payload: {
        action: 'delete',
        path
      }
    });

    if (response?.type === 'Success') {
      console.log(`[ContactsService] Contact deleted successfully`);
      return true;
    }
    
    console.error(`[ContactsService] Failed to delete contact:`, response?.message);
    return false;
  } catch (error) {
    console.error(`[ContactsService] Error deleting contact:`, error);
    throw error;
  }
}

/**
 * Get a single research contact by ID
 * 
 * @param institutionId - The institution ID
 * @param contactId - The contact ID to fetch
 * @returns The contact data or null if not found
 */
export async function getContact(
  institutionId: string,
  contactId: string
): Promise<ResearchContact | null> {
  const functionsStore = useFunctionsStore();
  const path = buildContactPath(institutionId, contactId);

  try {
    console.log(`[ContactsService] Fetching contact from ${path}`);
    
    const response = await functionsStore.callFunction<FirestoreSwitchPayload, FirestoreSwitchResponse<ResearchContact>>({
      function_name: 'firekitTsOnCallFirestoreSwitch',
      function_payload: {
        action: 'get',
        path
      }
    });

    if (response?.type === 'Success' && response.data) {
      console.log(`[ContactsService] Contact fetched:`, response.data);
      return response.data;
    }
    
    console.log(`[ContactsService] Contact not found at ${path}`);
    return null;
  } catch (error) {
    console.error(`[ContactsService] Error fetching contact:`, error);
    throw error;
  }
}

/**
 * List all contacts for an institution
 * 
 * @param institutionId - The institution ID
 * @returns Array of contacts
 */
export async function listContacts(
  institutionId: string
): Promise<ResearchContact[]> {
  const functionsStore = useFunctionsStore();
  const path = buildContactsCollectionPath(institutionId);

  try {
    console.log(`[ContactsService] Listing contacts from ${path}`);
    
    const response = await functionsStore.callFunction<FirestoreSwitchPayload, FirestoreSwitchResponse<ResearchContact[]>>({
      function_name: 'firekitTsOnCallFirestoreSwitch',
      function_payload: {
        action: 'list',
        path
      }
    });

    if (response?.type === 'Success' && response.data) {
      console.log(`[ContactsService] Found ${response.data.length} contacts`);
      return response.data;
    }
    
    console.log(`[ContactsService] No contacts found at ${path}`);
    return [];
  } catch (error) {
    console.error(`[ContactsService] Error listing contacts:`, error);
    throw error;
  }
}

/**
 * Save or update a contact (upsert operation)
 * If contactId is provided, updates existing contact
 * Otherwise creates a new contact
 * 
 * @param institutionId - The institution ID
 * @param contact - The contact data
 * @param existingContactId - Optional existing contact ID for updates
 * @returns The saved/updated contact
 */
export async function saveOrUpdateContact(
  institutionId: string,
  contact: ResearchContactInput,
  existingContactId?: string
): Promise<ResearchContact | null> {
  if (existingContactId) {
    return updateContact(institutionId, existingContactId, contact);
  }
  return saveContact(institutionId, contact);
}

/**
 * Export the service object for convenience
 */
export const contactsService = {
  save: saveContact,
  update: updateContact,
  delete: deleteContact,
  get: getContact,
  list: listContacts,
  saveOrUpdate: saveOrUpdateContact,
  generateId: generateContactId,
  buildPath: buildContactPath,
  buildCollectionPath: buildContactsCollectionPath,
};

export default contactsService;

