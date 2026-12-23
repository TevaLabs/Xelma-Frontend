import '@testing-library/jest-dom';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import PublicProfile from './PublicProfile';

describe('PublicProfile page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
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

  it('sets profile-specific document and social metadata and restores defaults on unmount', () => {
    document.title = 'Xelma — Stellar Prediction Market';
    const description = document.head.querySelector('meta[name="description"]');
    const ogTitle = document.head.querySelector('meta[property="og:title"]');
    const ogDescription = document.head.querySelector('meta[property="og:description"]');
    const twitterTitle = document.head.querySelector('meta[name="twitter:title"]');
    const twitterDescription = document.head.querySelector('meta[name="twitter:description"]');
    const originalDescription = description?.getAttribute('content');
    const originalOgTitle = ogTitle?.getAttribute('content');
    const originalOgDescription = ogDescription?.getAttribute('content');
    const originalTwitterTitle = twitterTitle?.getAttribute('content');
    const originalTwitterDescription = twitterDescription?.getAttribute('content');

    const { unmount } = renderWithHandle('demo');

    expect(document.title).toBe('@demo | Demo on Xelma');
    expect(description).toHaveAttribute('content', "View @demo's public trader profile on Xelma, the Stellar prediction market.");
    expect(ogTitle).toHaveAttribute('content', '@demo | Demo on Xelma');
    expect(ogDescription).toHaveAttribute('content', "View @demo's public trader profile on Xelma, the Stellar prediction market.");
    expect(twitterTitle).toHaveAttribute('content', '@demo | Demo on Xelma');
    expect(twitterDescription).toHaveAttribute('content', "View @demo's public trader profile on Xelma, the Stellar prediction market.");

    unmount();

    expect(document.title).toBe('Xelma — Stellar Prediction Market');
    expect(description?.getAttribute('content')).toBe(originalDescription);
    expect(ogTitle?.getAttribute('content')).toBe(originalOgTitle);
    expect(ogDescription?.getAttribute('content')).toBe(originalOgDescription);
    expect(twitterTitle?.getAttribute('content')).toBe(originalTwitterTitle);
    expect(twitterDescription?.getAttribute('content')).toBe(originalTwitterDescription);
  });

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

  it('copies URL to clipboard and updates button text when Copy URL is clicked', async () => {
    renderWithHandle('stellar_trader');

    const copyBtn = screen.getByTestId('copy-profile-url');
    expect(copyBtn).toHaveTextContent('Copy Profile Link');

    fireEvent.click(copyBtn);

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(window.location.href);

    await waitFor(() => {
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
