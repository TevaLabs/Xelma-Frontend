import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

/**
 * User-selected override for `prefers-reduced-motion`.
 *
 * - `system`: respect the OS / browser media-query (default).
 * - `reduce`: force-reduce motion regardless of OS pref.
 * - `no-preference`: force-disable the reduce-motion path (override OS pref).
 */
export type MotionPreference = 'system' | 'reduce' | 'no-preference';

/**
 * Dashboard trading mode. `practice` uses virtual XLM with no on-chain risk;
 * `on-chain` places real predictions. Mirrors `DashboardMode` in `ModeToggle`.
 */
export type DashboardModePreference = 'practice' | 'on-chain';

/**
 * Pre-store localStorage key the Dashboard used to write the mode to directly.
 * Read once on hydration, migrated into the store, then removed.
 */
export const LEGACY_DASHBOARD_MODE_KEY = 'xelma_mode';

function isDashboardModePreference(value: unknown): value is DashboardModePreference {
  return value === 'practice' || value === 'on-chain';
}

/**
 * Read the legacy `xelma_mode` value and delete the key so the migration
 * only ever runs once. Returns `null` when the key is absent or invalid.
 */
function takeLegacyDashboardMode(): DashboardModePreference | null {
  try {
    const raw = localStorage.getItem(LEGACY_DASHBOARD_MODE_KEY);
    if (raw === null) return null;
    localStorage.removeItem(LEGACY_DASHBOARD_MODE_KEY);
    return isDashboardModePreference(raw) ? raw : null;
  } catch {
    // Storage unavailable (private mode, SSR): nothing to migrate.
    return null;
  }
}

export interface SettingsState {
  /** Whether to render the "Testnet / Mainnet" badge in the global navbar. */
  showNetworkBadge: boolean;
  /**
   * Master UI sound toggle — single source of truth for every UI sound cue
   * (the Settings "Test sound" tone and the dashboard round-resolution cue).
   * Read via `audioController`'s `bindSoundPreference` binding so both cues
   * stay in sync without each caller re-reading the store directly.
   */
  soundEnabled: boolean;
  /**
   * Local UI mirror of `streamerMode` so the navbar / settings reflect it
   * instantly, without waiting on a profile save. `MaskedBalance` treats this
   * as an OR with the persisted `useProfileStore` flag — either one being
   * true hides balances; see the precedence note on `MaskedBalance`.
   */
  streamerMode: boolean;
  /** Override for `prefers-reduced-motion`. See {@link MotionPreference}. */
  motionPreference: MotionPreference;
  /**
   * Dashboard density. `true` tightens padding and gaps on narrow screens.
   * Shared by the Dashboard and Settings toggles so they stay in sync.
   */
  compactMode: boolean;
  /** Dashboard trading mode, shared with reset-to-defaults. */
  dashboardMode: DashboardModePreference;
  setShowNetworkBadge: (value: boolean) => void;
  setSoundEnabled: (value: boolean) => void;
  setStreamerMode: (value: boolean) => void;
  setMotionPreference: (value: MotionPreference) => void;
  setCompactMode: (value: boolean) => void;
  setDashboardMode: (value: DashboardModePreference) => void;
  resetToDefaults: () => void;
}

export const SETTINGS_STORAGE_KEY = 'xelma-settings-v1';

export const DEFAULT_SETTINGS: Omit<
  SettingsState,
  | 'setShowNetworkBadge'
  | 'setSoundEnabled'
  | 'setStreamerMode'
  | 'setMotionPreference'
  | 'setCompactMode'
  | 'setDashboardMode'
  | 'resetToDefaults'
> = {
  showNetworkBadge: true,
  soundEnabled: false,
  streamerMode: false,
  motionPreference: 'system',
  compactMode: false,
  dashboardMode: 'practice',
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      setShowNetworkBadge: (value) => set({ showNetworkBadge: value }),
      setSoundEnabled: (value) => set({ soundEnabled: value }),
      setStreamerMode: (value) => set({ streamerMode: value }),
      setMotionPreference: (value) => set({ motionPreference: value }),
      setCompactMode: (value) => set({ compactMode: value }),
      setDashboardMode: (value) => set({ dashboardMode: value }),
      resetToDefaults: () => set({ ...DEFAULT_SETTINGS }),
    }),
    {
      name: SETTINGS_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      version: 1,
      // Keep the API surface (setters) out of localStorage.
      partialize: (state) => ({
        showNetworkBadge: state.showNetworkBadge,
        soundEnabled: state.soundEnabled,
        streamerMode: state.streamerMode,
        motionPreference: state.motionPreference,
        compactMode: state.compactMode,
        dashboardMode: state.dashboardMode,
      }),
      // One-time migration of the legacy `xelma_mode` key. A mode already
      // saved in the store wins; the legacy key is removed either way.
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<SettingsState>;
        const merged: SettingsState = { ...current, ...saved };
        const legacy = takeLegacyDashboardMode();
        if (!isDashboardModePreference(saved.dashboardMode)) {
          merged.dashboardMode = legacy ?? current.dashboardMode;
        }
        return merged;
      },
    },
  ),
);

/**
 * Selector helpers — keeps components from creating unstable selector closures.
 */
export const selectShowNetworkBadge = (s: SettingsState) => s.showNetworkBadge;
export const selectSoundEnabled = (s: SettingsState) => s.soundEnabled;
export const selectStreamerMode = (s: SettingsState) => s.streamerMode;
export const selectMotionPreference = (s: SettingsState) => s.motionPreference;
export const selectCompactMode = (s: SettingsState) => s.compactMode;
export const selectDashboardMode = (s: SettingsState) => s.dashboardMode;
