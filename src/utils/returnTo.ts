/**
 * Internal routes safe to redirect back to after connecting a wallet.
 * `/u/:handle` is matched separately below since it's dynamic.
 */
const ALLOWED_RETURN_TO_PATHS = new Set([
  '/',
  '/dashboard',
  '/leaderboard',
  '/learn',
  '/pools',
  '/tournament',
  '/profile',
  '/settings',
]);

/**
 * Validate a `?returnTo=` value so Connect can redirect back to it after a
 * successful connect, without turning the query param into an open
 * redirect. Only a same-origin, allowlisted internal path (its own query
 * string/hash preserved) is accepted; anything else - an absolute URL, a
 * protocol-relative `//evil.com`, or a path outside the allowlist - is
 * rejected.
 */
export function sanitizeReturnTo(returnTo: string | null | undefined): string | null {
  if (!returnTo) return null;

  // Must be a single-leading-slash relative path: reject absolute URLs
  // (`https://...`), protocol-relative URLs (`//evil.com`), and anything
  // carrying a backslash (some browsers treat `/\evil.com` as `//evil.com`).
  if (!returnTo.startsWith('/') || returnTo.startsWith('//') || returnTo.includes('\\')) {
    return null;
  }

  const pathname = returnTo.split(/[?#]/)[0];
  const isAllowed = ALLOWED_RETURN_TO_PATHS.has(pathname) || /^\/u\/[^/]+$/.test(pathname);

  return isAllowed ? returnTo : null;
}
