import { beforeEach, describe, expect, it, vi } from 'vitest';

const evaluated = vi.hoisted(() => ({ count: 0 }));

vi.mock('../pages/Dashboard', () => {
  evaluated.count += 1;
  return { default: () => null };
});

describe('routePrefetch', () => {
  beforeEach(() => {
    vi.resetModules();
    evaluated.count = 0;
  });

  it('imports the Dashboard chunk once however often it is prefetched', async () => {
    const { prefetchDashboard, loadDashboardPage } = await import('./routePrefetch');
    prefetchDashboard();
    prefetchDashboard();
    await loadDashboardPage();
    await loadDashboardPage();
    expect(evaluated.count).toBe(1);
  });

  it('gives the lazy route the same module the prefetch loaded', async () => {
    const { prefetchDashboard, loadDashboardPage } = await import('./routePrefetch');
    prefetchDashboard();
    const first = await loadDashboardPage();
    const second = await loadDashboardPage();
    expect(second).toBe(first);
  });

  it('swallows a failed prefetch and still reports the failure to the lazy load', async () => {
    vi.doMock('../pages/Dashboard', () => {
      throw new Error('chunk failed');
    });
    const { prefetchDashboard, loadDashboardPage } = await import('./routePrefetch');
    expect(() => prefetchDashboard()).not.toThrow();
    // Vitest wraps errors thrown inside a mock factory, so the original chunk
    // error is kept on `cause`.
    await expect(loadDashboardPage()).rejects.toMatchObject({
      cause: expect.objectContaining({ message: 'chunk failed' }),
    });
  });
});
