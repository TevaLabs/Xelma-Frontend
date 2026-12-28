import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_DOCUMENT_TITLE,
  ROUTE_TITLES,
  formatDocumentTitle,
  useDocumentTitle,
} from '../useDocumentTitle';

const BRAND_SUFFIX = ' — Xelma';

const namedRoutes = Object.entries(ROUTE_TITLES).filter(
  (entry): entry is [string, string] => typeof entry[1] === 'string',
);

describe('formatDocumentTitle', () => {
  it('returns the default brand title when no page title is provided', () => {
    expect(formatDocumentTitle()).toBe(DEFAULT_DOCUMENT_TITLE);
    expect(formatDocumentTitle(null)).toBe(DEFAULT_DOCUMENT_TITLE);
    expect(formatDocumentTitle('')).toBe(DEFAULT_DOCUMENT_TITLE);
    expect(formatDocumentTitle('   ')).toBe(DEFAULT_DOCUMENT_TITLE);
  });

  it('formats a non-empty page title with the Xelma suffix', () => {
    expect(formatDocumentTitle('Dashboard')).toBe('Dashboard — Xelma');
    expect(formatDocumentTitle('  Learn  ')).toBe('Learn — Xelma');
    expect(formatDocumentTitle(ROUTE_TITLES.settings)).toBe('Settings — Xelma');
  });

  it.each(namedRoutes)('appends the brand suffix to the %s route title', (_route, title) => {
    expect(formatDocumentTitle(title)).toBe(`${title}${BRAND_SUFFIX}`);
  });

  it('leaves the landing route on the default brand title', () => {
    expect(formatDocumentTitle(ROUTE_TITLES.landing)).toBe(DEFAULT_DOCUMENT_TITLE);
  });
});

describe('useDocumentTitle', () => {
  let originalTitle: string;

  beforeEach(() => {
    originalTitle = document.title;
    document.title = 'Initial Title';
  });

  afterEach(() => {
    document.title = originalTitle;
    vi.restoreAllMocks();
  });

  it('sets document.title on mount and restores the previous title on unmount', () => {
    const { unmount } = renderHook(() => useDocumentTitle(ROUTE_TITLES.dashboard));
    expect(document.title).toBe('Dashboard — Xelma');

    unmount();
    expect(document.title).toBe('Initial Title');
  });

  it.each(namedRoutes)('applies the suffixed title for the %s route', (_route, title) => {
    const { unmount } = renderHook(() => useDocumentTitle(title));
    expect(document.title).toBe(`${title}${BRAND_SUFFIX}`);

    unmount();
    expect(document.title).toBe('Initial Title');
  });

  it('uses DEFAULT_DOCUMENT_TITLE when passed null or undefined', () => {
    const { rerender } = renderHook(
      ({ title }: { title?: string | null }) => useDocumentTitle(title),
      { initialProps: { title: ROUTE_TITLES.landing as string | null } },
    );
    expect(document.title).toBe(DEFAULT_DOCUMENT_TITLE);

    rerender({ title: ROUTE_TITLES.pools });
    expect(document.title).toBe('Pools — Xelma');

    rerender({ title: undefined });
    expect(document.title).toBe(DEFAULT_DOCUMENT_TITLE);
  });

  it('uses DEFAULT_DOCUMENT_TITLE for an empty or whitespace title', () => {
    const { rerender } = renderHook(({ title }: { title: string }) => useDocumentTitle(title), {
      initialProps: { title: '' },
    });
    expect(document.title).toBe(DEFAULT_DOCUMENT_TITLE);

    rerender({ title: '   ' });
    expect(document.title).toBe(DEFAULT_DOCUMENT_TITLE);
  });

  it('restores the original title after several title changes', () => {
    const { rerender, unmount } = renderHook(
      ({ title }: { title: string }) => useDocumentTitle(title),
      { initialProps: { title: ROUTE_TITLES.learn as string } },
    );
    expect(document.title).toBe('Learn — Xelma');

    rerender({ title: ROUTE_TITLES.leaderboard });
    expect(document.title).toBe('Leaderboard — Xelma');

    rerender({ title: ROUTE_TITLES.profile });
    expect(document.title).toBe('Profile — Xelma');

    unmount();
    expect(document.title).toBe('Initial Title');
  });

  it('does not touch document.title when rerendered with the same title', () => {
    const { rerender } = renderHook(({ title }: { title: string }) => useDocumentTitle(title), {
      initialProps: { title: ROUTE_TITLES.tournament as string },
    });
    // An external change between renders survives a rerender with an unchanged title.
    document.title = 'Changed elsewhere';
    rerender({ title: ROUTE_TITLES.tournament });
    expect(document.title).toBe('Changed elsewhere');
  });

  it('hands the title back correctly when navigating from one page to the next', () => {
    const first = renderHook(() => useDocumentTitle(ROUTE_TITLES.connect));
    expect(document.title).toBe('Connect Wallet — Xelma');
    first.unmount();
    expect(document.title).toBe('Initial Title');

    const second = renderHook(() => useDocumentTitle(ROUTE_TITLES.notFound));
    expect(document.title).toBe('Page Not Found — Xelma');
    second.unmount();
    expect(document.title).toBe('Initial Title');
  });

  it('runs without any network access', () => {
    const fetchSpy = vi.fn(() => Promise.reject(new Error('network disabled')));
    vi.stubGlobal('fetch', fetchSpy);
    try {
      const { unmount } = renderHook(() => useDocumentTitle(ROUTE_TITLES.settings));
      expect(document.title).toBe('Settings — Xelma');
      unmount();
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
