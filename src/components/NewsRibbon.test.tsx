import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import NewsRibbon from './NewsRibbon';

describe('NewsRibbon', () => {
  afterEach(() => window.localStorage.clear());

  it('persists dismissal for the current day and renders no empty ribbon', () => {
    render(<NewsRibbon newsItems={[{ id: 'news-1', text: 'Market update' }]} />);
    fireEvent.click(screen.getByRole('button', { name: /close news updates/i }));

    expect(screen.queryByRole('region', { name: /news updates/i })).not.toBeInTheDocument();
    expect(window.localStorage.getItem('xelma-news-ribbon-dismissed')).toBe(
      new Date().toISOString().slice(0, 10),
    );

    render(<NewsRibbon newsItems={[{ id: 'news-1', text: 'Market update' }]} />);
    expect(screen.queryByRole('region', { name: /news updates/i })).not.toBeInTheDocument();

    render(<NewsRibbon newsItems={[]} />);
    expect(screen.queryByRole('region', { name: /news updates/i })).not.toBeInTheDocument();
  });
});
