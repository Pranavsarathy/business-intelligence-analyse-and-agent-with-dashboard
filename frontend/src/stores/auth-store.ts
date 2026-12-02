import { create } from 'zustand';
import api from '@/lib/api';
import { User, AuthResponse } from '@/types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  setUser: (user: User | null) => {
    set({
      user,
      isAuthenticated: !!user,
    });
    if (typeof window !== 'undefined') {
      if (user) {
        localStorage.setItem('visualiq_user', JSON.stringify(user));
      } else {
        localStorage.removeItem('visualiq_user');
      }
    }
  },

  setToken: (token: string | null) => {
    set({
      token,
      isAuthenticated: !!token,
    });
    if (typeof window !== 'undefined') {
      if (token) {
        localStorage.setItem('visualiq_token', token);
      } else {
        localStorage.removeItem('visualiq_token');
      }
    }
  },

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post<AuthResponse>('/api/auth/login', {
        email,
        password,
      });

      const { access_token, user } = response.data;

      if (typeof window !== 'undefined') {
        localStorage.setItem('visualiq_token', access_token);
        localStorage.setItem('visualiq_user', JSON.stringify(user));
      }

      set({
        user,
        token: access_token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (err: any) {
      const message = err.response?.data?.detail || err.message || 'Login failed. Please check your credentials.';
      set({
        isLoading: false,
        error: message,
      });
      throw new Error(message);
    }
  },

  register: async (email: string, password: string, fullName: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post<AuthResponse>('/api/auth/register', {
        email,
        password,
        full_name: fullName,
      });

      const { access_token, user } = response.data;

      if (typeof window !== 'undefined') {
        localStorage.setItem('visualiq_token', access_token);
        localStorage.setItem('visualiq_user', JSON.stringify(user));
      }

      set({
        user,
        token: access_token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (err: any) {
      const message = err.response?.data?.detail || err.message || 'Registration failed.';
      set({
        isLoading: false,
        error: message,
      });
      throw new Error(message);
    }
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('visualiq_token');
      localStorage.removeItem('visualiq_user');
    }
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
  },

  checkAuth: async () => {
    if (typeof window === 'undefined') return;

    const token = localStorage.getItem('visualiq_token');
    const storedUser = localStorage.getItem('visualiq_user');

    if (!token) {
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
      return;
    }

    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        set({
          user: parsed,
          token,
          isAuthenticated: true,
        });
      } catch (e) {
        // ignore JSON parse error
      }
    }

    try {
      set({ isLoading: true });
      const response = await api.get<User>('/api/auth/me');
      const user = response.data;
      localStorage.setItem('visualiq_user', JSON.stringify(user));
      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (err) {
      // If server is not yet running or token is invalid, but user has stored session, keep guest or demo fallback
      console.warn('Could not verify token with /api/auth/me, keeping cached session if valid:', err);
      set({ isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));
