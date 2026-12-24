import '@testing-library/jest-dom';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { toast } from 'sonner';
import PublicProfile from './PublicProfile';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('PublicProfile page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(navigator, 'share', {
      value: undefined,
      configurable: true,
      writable: true,
    });
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });
  });

  function renderWithHandle(handle: string) {
    return render(
      <MemoryRouter initialEntries={[`/u/${handle}`]}>
        <Routes>
          <Route path="/u/:handle" element={<PublicProfile />} />
        </Routes>
      </MemoryRouter>,
    );
  }

  it('renders public profile card with handle and display name', () => {
    renderWithHandle('stellar_trader');

    expect(screen.getByTestId('public-profile-card')).toBeInTheDocument();
    expect(screen.getByTestId('profile-handle')).toHaveTextContent('@stellar_trader');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Stellar_trader');
    expect(screen.getByText(/Public Trader Card/i)).toBeInTheDocument();
  });

  it('strips leading @ symbol if present in handle param', () => {
    renderWithHandle('@cryptoking');

    expect(screen.getByTestId('profile-handle')).toHaveTextContent('@cryptoking');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Cryptoking');
  });

  it('copies URL to clipboard with toast when navigator.share is unavailable', async () => {
    renderWithHandle('stellar_trader');

    const copyBtn = screen.getByTestId('copy-profile-url');
    expect(copyBtn).toHaveAttribute('aria-label', 'Copy profile URL');
    expect(copyBtn).toHaveTextContent('Copy Profile Link');

    fireEvent.click(copyBtn);

    await waitFor(() => {
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(window.location.href);
      expect(toast.success).toHaveBeenCalledWith('Profile URL copied to clipboard');
      expect(screen.getByTestId('copy-profile-url')).toHaveTextContent('URL Copied!');
    });
  });

  it('invokes navigator.share with title and url when available', async () => {
    const shareMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', {
      value: shareMock,
      configurable: true,
      writable: true,
    });

    renderWithHandle('stellar_trader');

    const shareBtn = screen.getByTestId('copy-profile-url');
    expect(shareBtn).toHaveAttribute('aria-label', 'Copy profile URL');

    fireEvent.click(shareBtn);

    await waitFor(() => {
      expect(shareMock).toHaveBeenCalledWith({
        title: 'Stellar_trader (@stellar_trader) — Xelma',
        url: window.location.href,
      });
    });

    expect(navigator.clipboard.writeText).not.toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalled();
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('does not fall back to clipboard when user cancels navigator.share', async () => {
    const abortError = new DOMException('Share canceled', 'AbortError');
    const shareMock = vi.fn().mockRejectedValue(abortError);
    Object.defineProperty(navigator, 'share', {
      value: shareMock,
      configurable: true,
      writable: true,
    });

    renderWithHandle('stellar_trader');

    fireEvent.click(screen.getByTestId('copy-profile-url'));

    await waitFor(() => {
      expect(shareMock).toHaveBeenCalledTimes(1);
    });

    expect(navigator.clipboard.writeText).not.toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalled();
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('falls back to clipboard copy if navigator.share fails with a non-abort error', async () => {
    const shareMock = vi.fn().mockRejectedValue(new Error('Share failed'));
    Object.defineProperty(navigator, 'share', {
      value: shareMock,
      configurable: true,
      writable: true,
    });

    renderWithHandle('stellar_trader');

    fireEvent.click(screen.getByTestId('copy-profile-url'));

    await waitFor(() => {
      expect(shareMock).toHaveBeenCalledTimes(1);
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(window.location.href);
      expect(toast.success).toHaveBeenCalledWith('Profile URL copied to clipboard');
      expect(screen.getByTestId('copy-profile-url')).toHaveTextContent('URL Copied!');
    });
  });

  it('provides navigation link back to the prediction terminal', () => {
    renderWithHandle('stellar_trader');

    const tradeLink = screen.getByRole('link', { name: /trade on xelma terminal/i });
    expect(tradeLink).toHaveAttribute('href', '/dashboard');
  });

  it('sets document.title with the trader handle', () => {
    renderWithHandle('@stellar_trader');

    expect(document.title).toBe('@stellar_trader — Xelma');
  });
});
