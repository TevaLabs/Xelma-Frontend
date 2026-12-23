import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import NewsRibbon from './NewsRibbon';
import * as useReducedMotionModule from '../hooks/useReducedMotion';

vi.mock('../hooks/useReducedMotion');

describe('NewsRibbon', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useReducedMotionModule.useReducedMotion).mockReturnValue({
      reduced: false,
      systemPreference: false,
      override: 'system',
    });
  });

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

  it('animates the marquee track when motion is not reduced (#1180)', () => {
    render(<NewsRibbon />);

    const track = document.querySelector('.news-ribbon__scroll');
    expect(track).not.toBeNull();
    expect(track).not.toHaveClass('news-ribbon__scroll--paused');
  });

  it('pauses the marquee track when the user prefers reduced motion (#1180)', () => {
    vi.mocked(useReducedMotionModule.useReducedMotion).mockReturnValue({
      reduced: true,
      systemPreference: true,
      override: 'system',
    });

    render(<NewsRibbon />);

    const track = document.querySelector('.news-ribbon__scroll');
    expect(track).toHaveClass('news-ribbon__scroll--paused');
  });

  it('pauses the marquee when reduced motion comes from an in-app override, not just the OS setting (#1180)', () => {
    // The OS-level prefers-reduced-motion query is false, but the user has
    // explicitly turned on "reduce motion" in Settings; the CSS
    // `@media (prefers-reduced-motion: reduce)` rule alone would miss this.
    vi.mocked(useReducedMotionModule.useReducedMotion).mockReturnValue({
      reduced: true,
      systemPreference: false,
      override: 'reduce',
    });

    render(<NewsRibbon />);

    const track = document.querySelector('.news-ribbon__scroll');
    expect(track).toHaveClass('news-ribbon__scroll--paused');
  });

  it('does not break layout: region, items, and dismiss button still render when reduced', () => {
    vi.mocked(useReducedMotionModule.useReducedMotion).mockReturnValue({
      reduced: true,
      systemPreference: true,
      override: 'system',
    });

    render(<NewsRibbon newsItems={[{ id: '1', text: 'Test headline' }]} />);

    expect(screen.getByRole('region', { name: 'News updates' })).toBeInTheDocument();
    expect(screen.getAllByText('Test headline')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Close news updates' })).toBeInTheDocument();
  });

  it('still dismisses correctly when motion is reduced', () => {
    vi.mocked(useReducedMotionModule.useReducedMotion).mockReturnValue({
      reduced: true,
      systemPreference: true,
      override: 'system',
    });
    const onClose = vi.fn();

    render(<NewsRibbon onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: 'Close news updates' }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('region', { name: 'News updates' })).not.toBeInTheDocument();
  });
});
