import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import RouteProgressBar from './RouteProgressBar';
import { useReducedMotion } from '../hooks/useReducedMotion';

vi.mock('../hooks/useReducedMotion', () => ({
  useReducedMotion: vi.fn(),
}));

const mockedUseReducedMotion = vi.mocked(useReducedMotion);

function NavigateButton() {
  const navigate = useNavigate();
  return (
    <button type="button" onClick={() => navigate('/other')}>
      Change route
    </button>
  );
}

function mockReduced(reduced: boolean) {
  mockedUseReducedMotion.mockReturnValue({
    reduced,
    systemPreference: reduced,
    override: reduced ? 'reduce' : 'no-preference',
  });
}

function renderBar(initialPath = '/dashboard') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <RouteProgressBar />
      <NavigateButton />
    </MemoryRouter>,
  );
}

describe('RouteProgressBar (#1142)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it('renders nothing when reduced motion is requested', () => {
    mockReduced(true);
    const { unmount } = renderBar();

    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();

    // Unmounting with timers pending must not throw.
    expect(() => unmount()).not.toThrow();
  });

  it('shows an accessible progressbar when motion is allowed and hides it after fading out', () => {
    mockReduced(false);
    renderBar();

    const bar = screen.getByRole('progressbar', { name: 'Page loading' });
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
    expect(bar).toHaveAttribute('aria-valuenow', '15');

    // The trickle interval advances the bar without exceeding the cap.
    act(() => {
      vi.advanceTimersByTime(150);
    });
    const ticked = Number(screen.getByRole('progressbar').getAttribute('aria-valuenow'));
    expect(ticked).toBeGreaterThanOrEqual(15);
    expect(ticked).toBeLessThanOrEqual(90);

    // Completion (200ms) + fade (200ms) removes the bar.
    act(() => {
      vi.advanceTimersByTime(450);
    });
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('restarts the bar when the pathname changes and cleans up timers on unmount', () => {
    mockReduced(false);
    const { unmount } = renderBar('/dashboard');

    act(() => {
      vi.advanceTimersByTime(450);
    });
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Change route' }));
    expect(screen.getByRole('progressbar')).toBeInTheDocument();

    // Unmount mid-run: cleanup must clear the interval/timeout without throwing.
    expect(() => unmount()).not.toThrow();
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('hides an in-flight bar immediately if reduced motion becomes enabled', () => {
    mockReduced(false);
    const { rerender } = renderBar();

    expect(screen.getByRole('progressbar')).toBeInTheDocument();

    mockReduced(true);
    rerender(
      <MemoryRouter initialEntries={['/dashboard']}>
        <RouteProgressBar />
        <NavigateButton />
      </MemoryRouter>,
    );

    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });
});
