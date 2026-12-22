import { apiFetch } from './api';

export interface WaitlistPayload {
  email: string;
  source: string;
}

export interface WaitlistResponse {
  success: boolean;
  message: string;
}

/**
 * Lightweight RFC-5321 surface check — matches the same shape as the
 * browser's built-in `type="email"` validation.
 */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * POST /waitlist — submit an email to the launch waitlist.
 *
 * NOTE: This endpoint is not yet live. The call is stubbed behind
 * VITE_WAITLIST_ENABLED (defaults to false) so the UI degrades
 * gracefully until the backend is ready.
 */
export async function submitWaitlist(payload: WaitlistPayload): Promise<WaitlistResponse> {
  const enabled = import.meta.env.VITE_WAITLIST_ENABLED === 'true';
  if (!enabled) {
    // Simulate success when the endpoint is not wired.
    return { success: true, message: "You're on the list!" };
  }
  return apiFetch<WaitlistResponse>('/waitlist', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}
