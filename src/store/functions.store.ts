import { defineStore } from 'pinia';
import { createCallableFunction, createRequestFunction } from '@/firebase/functions';

export interface StoreFunctionPayload<T = any> {
  function_name: string;
  function_payload: T;
}

export interface FirebaseFunctionResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

export const useFunctionsStore = defineStore('functions', {
  state: () => ({
    loading: false,
    error: null as string | null,
  }),

  actions: {
    /**
     * Call a Firebase onCall function
     */
    async callFunction<T = any, R = any>(
      payload: StoreFunctionPayload<T>
    ): Promise<R | null> {
      this.loading = true;
      this.error = null;

      try {
        const callable = createCallableFunction<T, R>(payload.function_name);
        const result = await callable(payload.function_payload);
        return result;
      } catch (error: any) {
        console.error(`[FunctionsStore] Error calling ${payload.function_name}:`, error);
        this.error = error.message || 'Function call failed';
        throw error;
      } finally {
        this.loading = false;
      }
    },

    /**
     * Call a Firebase onRequest function
     */
    async callOnRequest<T = any, R = any>(
      functionName: string,
      payload?: T
    ): Promise<R> {
      this.loading = true;
      this.error = null;

      try {
        const requestFn = createRequestFunction(functionName);
        const result = await requestFn(payload);
        return result as R;
      } catch (error: any) {
        console.error(`[FunctionsStore] Error calling onRequest ${functionName}:`, error);
        this.error = error.message || 'Request function call failed';
        throw error;
      } finally {
        this.loading = false;
      }
    },
  },
});

