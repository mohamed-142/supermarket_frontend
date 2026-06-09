import { create } from 'zustand';
import * as sessionsApi from '../api/sessions';
import type { CashierSessionResponse } from '../types';

interface SessionState {
  session: CashierSessionResponse | null;
  loading: boolean;
  fetchActive: () => Promise<void>;
}

export const useSessionStore = create<SessionState>((set) => ({
  session: null,
  loading: true,

  fetchActive: async () => {
    try {
      const res = await sessionsApi.getActive();
      set({ session: res.data.data, loading: false });
    } catch {
      set({ session: null, loading: false });
    }
  },
}));
