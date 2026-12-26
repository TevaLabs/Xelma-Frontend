export const PROFILE_DRAFT_KEY = 'profile_settings_draft_v1';

/** Remove the persisted profile draft so it does not leak across sessions. */
export function clearProfileDraft() {
  try {
    localStorage.removeItem(PROFILE_DRAFT_KEY);
  } catch {
    // ignore storage errors
  }
}
