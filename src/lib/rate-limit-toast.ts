import { toast } from 'sonner';

/** Stable id so concurrent 429s update a single toast instead of stacking. */
const RATE_LIMIT_TOAST_ID = 'api-rate-limit';

/**
 * Minimum gap between rate-limit toasts. A burst of 429s firing within this
 * window only surfaces a single toast so we never spam the user.
 */
const RATE_LIMIT_TOAST_COOLDOWN_MS = 5_000;

let lastShownAt = Number.NEGATIVE_INFINITY;
let countdownIntervalId: ReturnType<typeof setInterval> | null = null;

function formatRetryAfter(seconds: number): string {
  if (seconds >= 60) {
    const minutes = Math.ceil(seconds / 60);
    return `${minutes} minute${minutes === 1 ? '' : 's'}`;
  }
  return `${seconds} second${seconds === 1 ? '' : 's'}`;
}

function clearCountdown(): void {
  if (countdownIntervalId !== null) {
    clearInterval(countdownIntervalId);
    countdownIntervalId = null;
  }
}

/**
 * Start a live, ticking countdown on the rate-limit toast so the displayed
 * wait time actually counts down to zero instead of staying frozen at the
 * value read from `Retry-After`. Only meaningful for a known, positive
 * `retryAfterSeconds` - an unknown retry window has nothing to count down.
 */
function startCountdown(retryAfterSeconds: number): void {
  clearCountdown();
  let remaining = retryAfterSeconds;

  countdownIntervalId = setInterval(() => {
    remaining -= 1;

    if (remaining <= 0) {
      clearCountdown();
      toast.error('Too many requests', {
        id: RATE_LIMIT_TOAST_ID,
        description: 'You can try again now.',
      });
      return;
    }

    toast.error('Too many requests', {
      id: RATE_LIMIT_TOAST_ID,
      description: `Please wait ${formatRetryAfter(remaining)} before trying again.`,
    });
  }, 1_000);
}

/**
 * Surface a user-facing toast when the backend rate-limits a request (HTTP 429).
 *
 * Repeated calls within {@link RATE_LIMIT_TOAST_COOLDOWN_MS} are suppressed to
 * avoid flooding the user during a burst of throttled requests. When a
 * `Retry-After` value is known, the toast's wait-time message counts down
 * live, once per second, until it reaches zero.
 *
 * @param retryAfterSeconds Parsed `Retry-After` value, or `null` when unknown.
 * @param now Injectable clock for deterministic tests.
 * @returns `true` when a toast was shown, `false` when suppressed by the cooldown.
 */
export function notifyRateLimited(
  retryAfterSeconds: number | null = null,
  now: number = Date.now(),
): boolean {
  if (now - lastShownAt < RATE_LIMIT_TOAST_COOLDOWN_MS) {
    return false;
  }
  lastShownAt = now;
  clearCountdown();

  const description =
    retryAfterSeconds && retryAfterSeconds > 0
      ? `Please wait ${formatRetryAfter(retryAfterSeconds)} before trying again.`
      : 'Please slow down and try again in a moment.';

  toast.error('Too many requests', {
    id: RATE_LIMIT_TOAST_ID,
    description,
  });

  if (retryAfterSeconds && retryAfterSeconds > 0) {
    startCountdown(retryAfterSeconds);
  }

  return true;
}

/** Test-only helper to reset the dedupe window and any in-flight countdown between cases. */
export function __resetRateLimitToast(): void {
  lastShownAt = Number.NEGATIVE_INFINITY;
  clearCountdown();
}
