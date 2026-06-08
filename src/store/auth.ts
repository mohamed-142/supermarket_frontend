import { create } from 'zustand';
import type { AuthResponse } from '../types';

interface AuthState {
  user: AuthResponse | null;
  token: string | null;
  login: (user: AuthResponse) => void;
  logout: () => void;
}

const stored = localStorage.getItem('user');

export const useAuthStore = create<AuthState>((set) => ({
  user: stored ? (JSON.parse(stored) as AuthResponse) : null,
  token: localStorage.getItem('token'),

  login: (user) => {
    localStorage.setItem('token', user.token);
    localStorage.setItem('user', JSON.stringify(user));
    set({ user, token: user.token });
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ user: null, token: null });
  },
}));
