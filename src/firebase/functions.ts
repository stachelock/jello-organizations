import { getFunctions, connectFunctionsEmulator, httpsCallable } from 'firebase/functions';
import app from './app';

export const functions = getFunctions(app);
export const Functions = functions; // Alias for compatibility

if (import.meta.env.DEV && import.meta.env.VITE_USE_FUNCTIONS_EMULATOR === '1') {
  connectFunctionsEmulator(functions, 'localhost', 5001);
}

// Base URL for Firebase onRequest functions
const FUNCTIONS_BASE_URL = `https://us-central1-${import.meta.env.VITE_FIREBASE_PROJECT_ID}.cloudfunctions.net`;

// Interface for HTTP request options
export interface HttpsRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  headers?: Record<string, string>;
}

/**
 * Helper to create a callable (onCall) function wrapper.
 * Automatically unwraps the Firebase callable response shape.
 */
export const createCallableFunction = <
  RequestData = Record<string, any>,
  ResponseData = any
>(name: string) => {
  const callable = httpsCallable<RequestData, ResponseData>(functions, name);

  return async (payload?: RequestData): Promise<ResponseData> => {
    const result = await callable(payload as RequestData);
    const raw = result?.data as any;
    return raw && raw.data !== undefined ? raw.data : raw;
  };
};

/**
 * Helper function to create an onRequest function
 * @param name - The name of the Firebase function
 * @param options - Optional HTTP request options
 * @returns A function that can be called with a payload to invoke the onRequest function
 */
export const createRequestFunction = (name: string, options?: HttpsRequestOptions) => {
  return async (payload?: any) => {
    const method = options?.method || 'POST';
    const headers = {
      'Content-Type': 'application/json',
      ...options?.headers
    };

    try {
      const response = await fetch(`${FUNCTIONS_BASE_URL}/${name}`, {
        method,
        headers,
        body: method !== 'GET' ? JSON.stringify(payload || {}) : undefined,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || `HTTP error ${response.status}`);
      }

      const json = await response.json();
      return json;
    } catch (error) {
      console.error(`Error calling onRequest function ${name}:`, error);
      throw error;
    }
  };
};

