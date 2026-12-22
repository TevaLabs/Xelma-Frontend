import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { usePredictionPulse, usePredictionPulseMock } from './usePredictionPulse';
import { socketService } from '../lib/socket';
import * as useConnectionStatusModule from './useConnectionStatus';

vi.mock('../lib/socket', () => ({
  socketService: {
    onPredictionCreated: vi.fn(() => vi.fn()),
  },
}));

vi.mock('./useConnectionStatus', () => ({
  useConnectionStatus: vi.fn(() => ({ isConnected: true })),
}));

describe('usePredictionPulse', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts with count 0 and no flash', () => {
    const { result } = renderHook(() => usePredictionPulse());
    expect(result.current.count).toBe(0);
    expect(result.current.flashing).toBe(false);
    expect(result.current.isLive).toBe(true);
  });

  it('increments count and flashes when prediction arrives', () => {
    let callback: (() => void) | null = null;
    vi.mocked(socketService.onPredictionCreated).mockImplementation((cb) => {
      callback = cb;
      return vi.fn();
    });

    const { result } = renderHook(() => usePredictionPulse());

    expect(result.current.count).toBe(0);
    expect(result.current.flashing).toBe(false);

    act(() => {
      callback?.();
    });

    expect(result.current.count).toBe(1);
    expect(result.current.flashing).toBe(true);
  });

  it('clears flash after timeout', () => {
    let callback: (() => void) | null = null;
    vi.mocked(socketService.onPredictionCreated).mockImplementation((cb) => {
      callback = cb;
      return vi.fn();
    });

    const { result } = renderHook(() => usePredictionPulse());

    act(() => {
      callback?.();
    });

    expect(result.current.flashing).toBe(true);

    act(() => {
      vi.advanceTimersByTime(600);
    });

    expect(result.current.flashing).toBe(false);
    expect(result.current.count).toBe(1);
  });

  it('reflects connection status from useConnectionStatus', () => {
    vi.mocked(useConnectionStatusModule.useConnectionStatus).mockReturnValue({
      isConnected: false,
    });

    const { result } = renderHook(() => usePredictionPulse());

    expect(result.current.isLive).toBe(false);
  });

  it('unsubscribes from socket on unmount', () => {
    const unsubscribe = vi.fn();
    vi.mocked(socketService.onPredictionCreated).mockReturnValue(unsubscribe);

    const { unmount } = renderHook(() => usePredictionPulse());

    expect(unsubscribe).not.toHaveBeenCalled();

    unmount();

    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  it('cancels flash timer on unmount', () => {
    let callback: (() => void) | null = null;
    vi.mocked(socketService.onPredictionCreated).mockImplementation((cb) => {
      callback = cb;
      return vi.fn();
    });

    const { result, unmount } = renderHook(() => usePredictionPulse());

    act(() => {
      callback?.();
    });

    expect(result.current.flashing).toBe(true);

    unmount();

    expect(() => {
      act(() => {
        vi.advanceTimersByTime(600);
      });
    }).not.toThrow();
  });
});

describe('usePredictionPulseMock', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts with count 0 and isLive true', () => {
    const { result } = renderHook(() => usePredictionPulseMock());
    expect(result.current.count).toBe(0);
    expect(result.current.flashing).toBe(false);
    expect(result.current.isLive).toBe(true);
  });

  it('increments count on mock interval', () => {
    const { result } = renderHook(() => usePredictionPulseMock());

    expect(result.current.count).toBe(0);

    act(() => {
      vi.advanceTimersByTime(4500);
    });

    expect(result.current.count).toBe(1);
    expect(result.current.flashing).toBe(true);
  });

  it('clears interval on unmount', () => {
    const { result, unmount } = renderHook(() => usePredictionPulseMock());

    act(() => {
      vi.advanceTimersByTime(4500);
    });

    expect(result.current.count).toBe(1);

    unmount();

    expect(() => {
      act(() => {
        vi.advanceTimersByTime(4500);
      });
    }).not.toThrow();
  });
});
