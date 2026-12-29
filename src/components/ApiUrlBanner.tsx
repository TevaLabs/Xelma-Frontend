/* eslint-disable react-refresh/only-export-components -- shared module (component + logging helper) */
import { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { API_URL_VALIDATION } from '../lib/config';

/**
 * Dev-only banner for a misconfigured VITE_API_BASE_URL (#1172). Bad or
 * missing values otherwise surface only as cryptic network/CORS errors once
 * the app tries to call the backend, costing contributors time guessing at
 * the real cause.
 *
 * Production builds never render this: a misconfigured URL there should not
 * crash or alarm end users, so we only log once to the console (see
 * `logApiUrlMisconfigOnce` below) and let the normal network error path
 * handle it. A correctly configured URL renders nothing either way.
 */
export function ApiUrlBanner() {
  const [dismissed, setDismissed] = useState(false);

  if (!import.meta.env.DEV || API_URL_VALIDATION.valid || dismissed) return null;

  return (
    <div
      className="fixed inset-x-4 top-4 z-50 mx-auto flex max-w-3xl items-start gap-3 overflow-hidden rounded-lg border border-amber-400/25 bg-[#0A0F1A]/95 px-4 py-3 text-white shadow-2xl shadow-black/30 backdrop-blur-xl"
      role="alert"
      aria-live="assertive"
    >
      <div className="h-10 w-1 shrink-0 rounded-full bg-amber-400" aria-hidden="true" />
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-amber-200">
          Invalid VITE_API_BASE_URL
        </p>
        <p className="mt-1 text-sm text-slate-300">{API_URL_VALIDATION.reason}</p>
        <p className="mt-1 text-xs text-slate-400">
          Fix it in your <code className="rounded bg-white/10 px-1 py-0.5">.env</code> file — see{' '}
          <code className="rounded bg-white/10 px-1 py-0.5">.env.example</code>.
        </p>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="shrink-0 rounded-md p-2 text-slate-400 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-white/50"
        aria-label="Dismiss API URL warning"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

let loggedOnce = false;

/**
 * Logs a misconfigured API URL exactly once per page load, in every build
 * mode (not just DEV) — per the issue's "don't crash prod silently, log
 * once" requirement. Call this from app bootstrap, alongside mounting
 * `<ApiUrlBanner />`.
 */
export function logApiUrlMisconfigOnce(): void {
  if (loggedOnce || API_URL_VALIDATION.valid) return;
  loggedOnce = true;
  console.error(`[config] ${API_URL_VALIDATION.reason}`);
}
