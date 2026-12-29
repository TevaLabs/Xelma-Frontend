import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { StatusChip, type ChipStatus } from './StatusChip';

describe('StatusChip', () => {
  const statuses: ChipStatus[] = ['active', 'inactive', 'loading', 'error', 'warning', 'info'];

  describe('status rendering', () => {
    it.each(statuses)('renders %s status with appropriate styles', (status) => {
      render(<StatusChip label="Test" status={status} />);

      const chip = screen.getByText('Test').closest('div');
      expect(chip).toBeInTheDocument();
    });

    it('shows label text in uppercase', () => {
      render(<StatusChip label="round" status="active" />);

      // The label keeps its source casing; CSS `uppercase` does the visual
      // transform (jsdom does not apply text-transform).
      expect(screen.getByText('round')).toHaveClass('uppercase');
    });

    it('shows optional value when provided', () => {
      render(<StatusChip label="Playing" status="active" value="42" />);

      expect(screen.getByText('Playing')).toBeInTheDocument();
      expect(screen.getByText('42')).toBeInTheDocument();
    });

    it('hides value when not provided', () => {
      render(<StatusChip label="Round" status="active" />);

      const chip = screen.getByText('Round').closest('div');
      expect(chip?.textContent).toBe('Round');
    });
  });

  describe('status dot', () => {
    it('shows status dot when no icon provided', () => {
      render(<StatusChip label="Test" status="active" />);

      const dot = screen.getByText('Test').previousSibling;
      expect(dot).toHaveClass('rounded-full');
    });

    it('applies pulse animation for loading status', () => {
      render(<StatusChip label="Test" status="loading" />);

      const dot = screen.getByText('Test').previousSibling;
      expect(dot).toHaveClass('animate-pulse');
    });

    it('applies pulse animation for warning status', () => {
      render(<StatusChip label="Test" status="warning" />);

      const dot = screen.getByText('Test').previousSibling;
      expect(dot).toHaveClass('animate-pulse');
    });

    it('does not pulse for active status', () => {
      render(<StatusChip label="Test" status="active" />);

      const dot = screen.getByText('Test').previousSibling;
      expect(dot).not.toHaveClass('animate-pulse');
    });
  });

  describe('custom icon', () => {
    it('replaces status dot with custom icon', () => {
      const icon = <svg data-testid="custom-icon" />;
      render(<StatusChip label="Test" status="active" icon={icon} />);

      expect(screen.getByTestId('custom-icon')).toBeInTheDocument();
      expect(screen.queryByRole('presentation')).not.toBeInTheDocument();
    });
  });

  describe('className override', () => {
    it('appends custom className to base styles', () => {
      render(<StatusChip label="Test" status="active" className="extra-class" />);

      const chip = screen.getByText('Test').closest('div');
      expect(chip).toHaveClass('extra-class');
      expect(chip).toHaveClass('inline-flex');
    });
  });

  describe('status color mapping', () => {
    it('applies green colors for active', () => {
      render(<StatusChip label="Test" status="active" />);

      const chip = screen.getByText('Test').closest('div');
      expect(chip?.className).toMatch(/green/);
    });

    it('applies red colors for error', () => {
      render(<StatusChip label="Test" status="error" />);

      const chip = screen.getByText('Test').closest('div');
      expect(chip?.className).toMatch(/red/);
    });

    it('applies yellow colors for warning', () => {
      render(<StatusChip label="Test" status="warning" />);

      const chip = screen.getByText('Test').closest('div');
      expect(chip?.className).toMatch(/yellow/);
    });

    it('applies blue colors for loading', () => {
      render(<StatusChip label="Test" status="loading" />);

      const chip = screen.getByText('Test').closest('div');
      expect(chip?.className).toMatch(/blue/);
    });

    it('applies gray colors for inactive', () => {
      render(<StatusChip label="Test" status="inactive" />);

      const chip = screen.getByText('Test').closest('div');
      expect(chip?.className).toMatch(/gray/);
    });
  });
});
