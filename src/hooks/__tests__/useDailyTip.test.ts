import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';

vi.mock('../../lib/api-client', () => ({
  educationApi: { getTip: vi.fn() },
}));

import { educationApi } from '../../lib/api-client';
import type { Tip } from '../../types/education';
import { DAILY_TIP_CACHE_KEY, useDailyTip } from '../useDailyTip';

const getTip = vi.mocked(educationApi.getTip);

const cachedTip: Tip = {
  id: 'cached',
  content: 'Cached tip',
  createdAt: '2026-03-10T00:00:00.000Z',
};
const fetchedTip: Tip = {
  id: 'fetched',
  content: 'Fetched tip',
  createdAt: '2026-03-10T00:00:00.000Z',
};

const seedCache = (date: string) =>
  localStorage.setItem(DAILY_TIP_CACHE_KEY, JSON.stringify({ date, tip: cachedTip }));

const readCache = () => JSON.parse(localStorage.getItem(DAILY_TIP_CACHE_KEY) ?? 'null');

/** Renders the hook and lets the mocked fetch settle. */
async function renderSettled() {
  const view = renderHook(() => useDailyTip());
  await act(async () => {});
  return view;
}

describe('useDailyTip', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-03-10T12:00:00.000Z'));
    localStorage.clear();
    getTip.mockReset();
    getTip.mockResolvedValue(fetchedTip);
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('returns a fresh cached tip immediately without fetching', () => {
    seedCache('2026-03-10');

    const { result } = renderHook(() => useDailyTip());

    expect(result.current).toEqual({ tip: cachedTip, loading: false });
    expect(getTip).not.toHaveBeenCalled();
  });

  it('is loading until the tip is fetched, then caches it for today', async () => {
    const { result } = renderHook(() => useDailyTip());
    expect(result.current).toEqual({ tip: null, loading: true });

    await act(async () => {});

    expect(result.current).toEqual({ tip: fetchedTip, loading: false });
    expect(getTip).toHaveBeenCalledOnce();
    expect(readCache()).toEqual({ date: '2026-03-10', tip: fetchedTip });
  });

  it('ignores an expired cache and replaces it with the fetched tip', async () => {
    seedCache('2026-03-09');

    const { result } = renderHook(() => useDailyTip());
    expect(result.current).toEqual({ tip: null, loading: true });

    await act(async () => {});

    expect(result.current).toEqual({ tip: fetchedTip, loading: false });
    expect(readCache()).toEqual({ date: '2026-03-10', tip: fetchedTip });
  });

  it('expires the cache at UTC midnight', () => {
    seedCache('2026-03-10');

    vi.setSystemTime(new Date('2026-03-10T23:59:59.999Z'));
    const before = renderHook(() => useDailyTip());
    expect(before.result.current.tip).toEqual(cachedTip);
    before.unmount();
    expect(getTip).not.toHaveBeenCalled();

    getTip.mockReturnValue(new Promise(() => {}));
    vi.setSystemTime(new Date('2026-03-11T00:00:00.000Z'));
    const after = renderHook(() => useDailyTip());
    expect(after.result.current).toEqual({ tip: null, loading: true });
    expect(getTip).toHaveBeenCalledOnce();
  });

  it.each([
    ['invalid JSON', '{not json'],
    ['a JSON null', 'null'],
    ['an entry without a tip', '{"date":"2026-03-10"}'],
  ])('recovers from a corrupt cache containing %s', async (_label, value) => {
    localStorage.setItem(DAILY_TIP_CACHE_KEY, value);

    const { result } = await renderSettled();

    expect(result.current).toEqual({ tip: fetchedTip, loading: false });
    expect(readCache()).toEqual({ date: '2026-03-10', tip: fetchedTip });
  });

  it('falls back to no tip when the fetch fails', async () => {
    getTip.mockRejectedValue(new Error('network down'));

    const { result } = await renderSettled();

    expect(result.current).toEqual({ tip: null, loading: false });
    expect(localStorage.getItem(DAILY_TIP_CACHE_KEY)).toBeNull();
  });

  it('does not cache an empty response', async () => {
    getTip.mockResolvedValue(null);

    const { result } = await renderSettled();

    expect(result.current).toEqual({ tip: null, loading: false });
    expect(localStorage.getItem(DAILY_TIP_CACHE_KEY)).toBeNull();
  });
});
