/**
 * Lightweight client logger with DEV-gated level suppression.
 *
 * In production builds (import.meta.env.DEV === false) only `error` calls go
 * through — debug, info, and warn are silent no-ops. In development all four
 * levels surface to the console.
 */
const isDev = import.meta.env.DEV;

export const logger = {
  debug: (...args: unknown[]) => { if (isDev) console.debug(...args); },
  info:  (...args: unknown[]) => { if (isDev) console.info(...args); },
  warn:  (...args: unknown[]) => { if (isDev) console.warn(...args); },
  error: (...args: unknown[]) => { console.error(...args); }, // always surfaces
};
