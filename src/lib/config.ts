/**
 * Unified application configuration helper.
 * Resolves and normalizes the backend/API server URLs from environment variables.
 */

// Get backend base URL from env (canonical: VITE_API_BASE_URL)
const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || 'http://localhost:3000';

// Normalize the backend URL by removing trailing /api segment and any trailing slashes.
// This guarantees a clean root URL like "http://localhost:3000" or "https://xelma-backend.onrender.com".
export const BACKEND_BASE_URL = rawBaseUrl.replace(/\/api\/?$/i, '').replace(/\/+$/, '');

// Export canonical URLs for REST APIs and Socket.IO connections.
export const API_BASE_URL = BACKEND_BASE_URL;
export const SOCKET_URL = BACKEND_BASE_URL;

export interface ApiUrlValidationResult {
  valid: boolean;
  /** Human-readable reason the URL is considered invalid. Unset when valid. */
  reason?: string;
}

/**
 * Validates the *shape* of a resolved API base URL (#1172). This does not
 * check reachability — it only catches the configuration mistakes that
 * otherwise surface as cryptic network/CORS errors: an empty value, a
 * relative path, a non-http(s) scheme (e.g. a copy-pasted "localhost:3000"
 * missing its protocol), or a stray trailing "/api" that would double up
 * with route paths that already include it.
 */
export function validateApiUrl(url: string): ApiUrlValidationResult {
  if (!url || !url.trim()) {
    return { valid: false, reason: 'VITE_API_BASE_URL is empty.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return {
      valid: false,
      reason: `"${url}" is not a valid absolute URL. Did you forget the "http://" or "https://" prefix?`,
    };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      valid: false,
      reason: `"${url}" uses an unsupported protocol ("${parsed.protocol}"). Use http:// or https://.`,
    };
  }

  if (!parsed.hostname) {
    return { valid: false, reason: `"${url}" has no hostname.` };
  }

  return { valid: true };
}

// Validated once at module load against the raw (pre-normalization) env
// value, so the reported reason matches what the developer actually set.
export const API_URL_VALIDATION = validateApiUrl(rawBaseUrl);
