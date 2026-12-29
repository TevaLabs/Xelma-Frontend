import { create } from 'zustand';
import { persist, type PersistStorage, type StorageValue } from 'zustand/middleware';

const JWT_KEY = 'xelma_jwt';
const AUTH_PERSIST_VERSION = 1;

interface AuthState {
  jwt: string | null;
  isAuthenticated: boolean;
  isAuthenticating: boolean;
  setJwt: (token: string) => void;
  clearAuth: () => void;
}

type PersistedAuthState = Pick<AuthState, 'jwt' | 'isAuthenticated'>;

/**
 * Storage adapter for the persisted auth state.
 *
 * Older builds wrote the raw token string directly to JWT_KEY, while zustand
 * persist writes a JSON object `{ state, version }`. This adapter accepts both
 * formats so existing sessions survive, and wraps raw tokens as a version-0
 * value so the persist migration can upgrade them.
 */
const authStorage: PersistStorage<PersistedAuthState> = {
  getItem: (name): StorageValue<PersistedAuthState> | null => {
    let raw: string | null;
    try {
      raw = localStorage.getItem(name);
    } catch {
      return null;
    }
    if (raw === null) return null;

    try {
      const parsed: unknown = JSON.parse(raw);
      if (
        parsed &&
        typeof parsed === 'object' &&
        'state' in parsed &&
        typeof (parsed as { state: unknown }).state === 'object'
      ) {
        return parsed as StorageValue<PersistedAuthState>;
      }
    } catch {
      // Not JSON: legacy raw token written by the old manual setItem.
    }

    return { state: { jwt: raw, isAuthenticated: true }, version: 0 };
  },
  setItem: (name, value) => {
    localStorage.setItem(name, JSON.stringify(value));
  },
  removeItem: (name) => {
    localStorage.removeItem(name);
  },
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      jwt: null,
      isAuthenticated: false,
      isAuthenticating: false,

      setJwt: (token: string) => {
        set({ jwt: token, isAuthenticated: true });
      },

      clearAuth: () => {
        set({ jwt: null, isAuthenticated: false });
      },
    }),
    {
      name: JWT_KEY,
      storage: authStorage,
      version: AUTH_PERSIST_VERSION,
      partialize: (state) => ({ jwt: state.jwt, isAuthenticated: state.isAuthenticated }),
      migrate: (persistedState) => {
        const state = (persistedState ?? {}) as Partial<PersistedAuthState>;
        const jwt = typeof state.jwt === 'string' ? state.jwt : null;
        return {
          jwt,
          isAuthenticated:
            typeof state.isAuthenticated === 'boolean'
              ? state.isAuthenticated
              : jwt !== null,
        };
      },
    },
  ),
);
