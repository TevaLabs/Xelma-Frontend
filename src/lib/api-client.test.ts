import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from './api';
import {
  ApiTimeoutError,
  DEFAULT_REQUEST_TIMEOUT_MS,
  educationApi,
  notificationsApi,
  predictionsApi,
} from './api-client';

vi.mock('../store/useAuthStore', () => ({
  useAuthStore: {
    getState: () => ({
      jwt: null,
      clearAuth: vi.fn(),
    }),
  },
}));

vi.mock('../store/useWalletStore', () => ({
  useWalletStore: {
    getState: () => ({
      reset: vi.fn(),
    }),
  },
}));

vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
  },
}));

vi.mock('./rate-limit-toast', () => ({
  notifyRateLimited: vi.fn(),
}));

function createHangingFetch() {
  return vi.fn((_url: string, init?: RequestInit) => {
    return new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => {
        reject(new DOMException('Aborted', 'AbortError'));
      });
    });
  });
}

function jsonResponse(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('api-client request timeout', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('rejects a hung request with ApiTimeoutError after the default timeout', async () => {
    const fetchFn = createHangingFetch();
    vi.stubGlobal('fetch', fetchFn);

    const promise = educationApi.getGuides().catch((error) => error);

    await vi.advanceTimersByTimeAsync(DEFAULT_REQUEST_TIMEOUT_MS - 1);
    expect(fetchFn).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(1);
    const error = await promise;

    expect(error).toBeInstanceOf(ApiTimeoutError);
    expect(error).toMatchObject({
      name: 'ApiTimeoutError',
      code: 'TIMEOUT',
      timeoutMs: DEFAULT_REQUEST_TIMEOUT_MS,
      endpoint: '/api/education/guides',
    });
  });

  it('uses a per-call timeout override', async () => {
    const fetchFn = createHangingFetch();
    vi.stubGlobal('fetch', fetchFn);

    const promise = notificationsApi.getUnreadCount({ timeoutMs: 250 });
    const rejection = expect(promise).rejects.toMatchObject({
      name: 'ApiTimeoutError',
      timeoutMs: 250,
      endpoint: '/api/notifications/unread-count',
    });

    await vi.advanceTimersByTimeAsync(250);
    await rejection;
  });

  it('rejects POST requests on timeout too', async () => {
    const fetchFn = createHangingFetch();
    vi.stubGlobal('fetch', fetchFn);

    const promise = predictionsApi.submit(
      { direction: 'UP', stake: '10', isLegend: false },
      { timeoutMs: 500 }
    );
    const rejection = expect(promise).rejects.toBeInstanceOf(ApiTimeoutError);

    await vi.advanceTimersByTimeAsync(500);
    await rejection;
  });

  it('keeps timeouts distinguishable from HTTP errors', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(jsonResponse({ message: 'Server exploded' }, 500))
    );

    const httpError = await educationApi.getTip({ timeoutMs: 100 }).catch((error) => error);

    expect(httpError).toBeInstanceOf(ApiError);
    expect(httpError).not.toBeInstanceOf(ApiTimeoutError);
    expect(httpError).toMatchObject({ status: 500, message: 'Server exploded' });

    vi.stubGlobal('fetch', createHangingFetch());
    const timeoutPromise = educationApi.getTip({ timeoutMs: 100 });
    const rejection = expect(timeoutPromise).rejects.toBeInstanceOf(ApiTimeoutError);
    await vi.advanceTimersByTimeAsync(100);
    const timeoutError = await rejection;

    expect(timeoutError).not.toBeInstanceOf(ApiError);
  });

  it('resolves normally when the request finishes before the timeout', async () => {
    const guides = [{ id: 'g1', title: 'Guide' }];
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(guides)));

    const result = await educationApi.getGuides({ timeoutMs: 1000 });
    expect(result).toEqual(guides);

    await vi.advanceTimersByTimeAsync(5000);
    expect(vi.getTimerCount()).toBe(0);
  });
});
