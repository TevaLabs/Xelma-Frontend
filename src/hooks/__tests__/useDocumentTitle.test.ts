import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  DEFAULT_DOCUMENT_TITLE,
  ROUTE_TITLES,
  formatDocumentTitle,
  useDocumentTitle,
} from '../useDocumentTitle';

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
});

describe('useDocumentTitle', () => {
  let originalTitle: string;

  beforeEach(() => {
    originalTitle = document.title;
    document.title = 'Initial Title';
  });

  afterEach(() => {
    document.title = originalTitle;
  });

  it('sets document.title on mount and restores the previous title on unmount', () => {
    const { unmount } = renderHook(() => useDocumentTitle(ROUTE_TITLES.dashboard));
    expect(document.title).toBe('Dashboard — Xelma');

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
});
