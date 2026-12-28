import { create } from 'zustand';
import type { CodeRequest } from '../api';

/** The code request between two sign-in screens. It is never saved. */
interface AuthFlow {
  request: CodeRequest | null;
  setRequest(request: CodeRequest | null): void;
}

export const useAuthFlow = create<AuthFlow>((set) => ({ request: null, setRequest: (request) => set({ request }) }));
