import '@testing-library/jest-dom';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Footer from './Footer';

function renderFooter(props: React.ComponentProps<typeof Footer> = {}) {
  return render(
    <MemoryRouter>
      <Footer {...props} />
    </MemoryRouter>
  );
}

describe('Footer', () => {
  it('renders a contentinfo landmark with an accessible label', () => {
    renderFooter();
    const footer = screen.getByRole('contentinfo', { name: /site footer/i });
    expect(footer).toBeInTheDocument();
    expect(footer.tagName).toBe('FOOTER');
  });

  it('renders internal links with the correct href', () => {
    renderFooter();

    expect(screen.getByRole('link', { name: /xelma home/i })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: /learn & docs/i })).toHaveAttribute('href', '/learn');
    expect(screen.getByRole('link', { name: /leaderboard/i })).toHaveAttribute('href', '/leaderboard');
  });

  it('renders external links with target blank and safe rel attributes', () => {
    renderFooter();

    const externalLinks = [
      {
        name: /github/i,
        href: 'https://github.com/TevaLabs/Xelma-Frontend',
      },
      {
        name: /documentation/i,
        href: 'https://github.com/TevaLabs/Xelma-Frontend/blob/main/README.md',
      },
      {
        name: /powered by stellar/i,
        href: 'https://www.stellar.org/',
      },
      {
        name: /view license/i,
        href: 'https://github.com/TevaLabs/Xelma-Frontend/blob/main/LICENSE',
      },
    ];

    for (const { name, href } of externalLinks) {
      const link = screen.getByRole('link', { name });
      expect(link).toHaveAttribute('href', href);
      expect(link).toHaveAttribute('target', '_blank');
      const rel = link.getAttribute('rel') ?? '';
      expect(rel.split(/\s+/)).toEqual(expect.arrayContaining(['noopener', 'noreferrer']));
    }
  });

  it('shows the Stellar Testnet pill by default', () => {
    renderFooter();
    expect(screen.getByText('Stellar Testnet')).toBeInTheDocument();
    expect(screen.getByText(/sandbox network/i)).toBeInTheDocument();
  });

  it('shows the Stellar Mainnet pill when configured for PUBLIC', () => {
    renderFooter({ network: 'PUBLIC' });
    expect(screen.getByText('Stellar Mainnet')).toBeInTheDocument();
    expect(screen.queryByText('Stellar Testnet')).not.toBeInTheDocument();
    expect(screen.getByText(/public stellar network/i)).toBeInTheDocument();
  });

  it('groups related links inside a labeled nav region', () => {
    renderFooter();
    const region = screen.getByRole('navigation', { name: /footer resources/i });
    const { getByRole } = within(region);
    expect(getByRole('link', { name: /learn & docs/i })).toBeInTheDocument();
    expect(getByRole('link', { name: /github/i })).toBeInTheDocument();
    expect(getByRole('link', { name: /documentation/i })).toBeInTheDocument();
  });

  it('is keyboard accessible — every link renders a visible focus ring', () => {
    renderFooter();
    const focusableLinks = screen.getAllByRole('link');
    expect(focusableLinks.length).toBeGreaterThan(0);
    for (const link of focusableLinks) {
      const className = link.getAttribute('class') ?? '';
      expect(className).toMatch(/focus-visible:ring/);
    }
  });

  it('renders the compact variant without the multi-column grid', () => {
    const { container } = renderFooter({ variant: 'compact' });
    // Compact variant should omit the grid of section columns.
    expect(container.querySelector('footer .grid')).not.toBeInTheDocument();
    // But still renders the bottom legal row links.
    expect(screen.getByRole('link', { name: /powered by stellar/i })).toBeInTheDocument();
  });
});
