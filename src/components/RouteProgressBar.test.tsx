import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup, act, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route, Link } from 'react-router-dom';
import RouteProgressBar from './RouteProgressBar';

const mockUseReducedMotion = vi.fn();

vi.mock('../hooks/useReducedMotion', () => ({
  useReducedMotion: () => mockUseReducedMotion(),
}));

function Page({ label }: { label: string }) {
  return (
    <div>
      {label}
      <Link to={label === 'A' ? '/b' : '/a'}>go</Link>
    </div>
  );
}

function renderAt(initialPath: string) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <RouteProgressBar />
      <Routes>
        <Route path="/a" element={<Page label="A" />} />
        <Route path="/b" element={<Page label="B" />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('RouteProgressBar', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mockUseReducedMotion.mockReset();
  });

  afterEach(() => {
    cleanup();
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  it('shows a progressbar on route mount when motion is allowed (#1142)', () => {
    mockUseReducedMotion.mockReturnValue({ reduced: false, systemPreference: false, override: 'no-preference' });

    renderAt('/a');

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('never shows a progressbar when reduced motion is preferred (#1142)', () => {
    mockUseReducedMotion.mockReturnValue({ reduced: true, systemPreference: true, override: 'reduce' });

    renderAt('/a');

    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('fades the progressbar out again once it completes, without leaving timers running (#1142)', () => {
    mockUseReducedMotion.mockReturnValue({ reduced: false, systemPreference: false, override: 'no-preference' });

    renderAt('/a');
    expect(screen.getByRole('progressbar')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');

    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('does not throw on unmount while trickle/fade timers are still pending (#1142)', () => {
    mockUseReducedMotion.mockReturnValue({ reduced: false, systemPreference: false, override: 'no-preference' });

    const { unmount } = renderAt('/a');
    expect(screen.getByRole('progressbar')).toBeInTheDocument();

    expect(() => {
      act(() => {
        unmount();
      });
    }).not.toThrow();
  });

  it('shows progress again on a real client-side route change, when motion is allowed (#1142)', () => {
    mockUseReducedMotion.mockReturnValue({ reduced: false, systemPreference: false, override: 'no-preference' });

    renderAt('/a');
    expect(screen.getByRole('progressbar')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();

    act(() => {
      fireEvent.click(screen.getByText('go'));
    });

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('does not show progress on a route change once reduced motion is on (#1142)', () => {
    mockUseReducedMotion.mockReturnValue({ reduced: true, systemPreference: true, override: 'reduce' });

    renderAt('/a');
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();

    act(() => {
      fireEvent.click(screen.getByText('go'));
    });

    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });
});
