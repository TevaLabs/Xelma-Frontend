import { useEffect } from 'react';

export const DEFAULT_DOCUMENT_TITLE = 'Xelma — Stellar Prediction Market';

export const ROUTE_TITLES = {
  landing: null,
  dashboard: 'Dashboard',
  learn: 'Learn',
  settings: 'Settings',
  connect: 'Connect Wallet',
  leaderboard: 'Leaderboard',
  pools: 'Pools',
  tournament: 'Tournament',
  profile: 'Profile',
  notFound: 'Page Not Found',
} as const;

export function formatDocumentTitle(pageTitle?: string | null): string {
  const trimmed = pageTitle?.trim();
  if (!trimmed) return DEFAULT_DOCUMENT_TITLE;
  return `${trimmed} — Xelma`;
}

/**
 * Updates `document.title` for the active route and restores the previous
 * title when the component unmounts. Passing no title (or null/empty) sets
 * the default brand title.
 */
export function useDocumentTitle(pageTitle?: string | null): void {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = formatDocumentTitle(pageTitle);

    return () => {
      document.title = previousTitle;
    };
  }, [pageTitle]);
}
