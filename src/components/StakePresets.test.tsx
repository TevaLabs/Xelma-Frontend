import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { StakePresets } from './StakePresets';

function renderPresets(overrides: Partial<Parameters<typeof StakePresets>[0]> = {}) {
  const onSelect = vi.fn();
  const { unmount } = render(
    <StakePresets
      balance={100}
      connected
      onSelect={onSelect}
      {...overrides}
    />,
  );
  return { onSelect, unmount };
}

describe('StakePresets (#1131)', () => {
  it('disables every preset when the wallet is disconnected', () => {
    renderPresets({ connected: false, balance: '100' });

    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(4);
    for (const button of buttons) {
      expect(button).toBeDisabled();
      expect(button).toHaveAttribute('title', 'Connect your wallet to use quick stake');
    }
  });

  it('disables every preset while the balance is unknown or fully reserved', () => {
    const first = renderPresets({ balance: null });
    for (const button of screen.getAllByRole('button')) {
      expect(button).toBeDisabled();
    }
    first.unmount();

    // A reserve that consumes the whole balance leaves nothing to stake.
    renderPresets({ balance: '10', reserve: '10' });
    for (const button of screen.getAllByRole('button')) {
      expect(button).toBeDisabled();
    }
  });

  it('clamps fixed presets to spendable balance and exposes the limit in title and aria-label', () => {
    const { onSelect } = renderPresets({ balance: '30', reserve: '5' });

    const ten = screen.getByRole('button', { name: 'Stake 10' });
    const fifty = screen.getByRole('button', { name: 'Stake 50 (limited to balance)' });
    const hundred = screen.getByRole('button', { name: 'Stake 100 (limited to balance)' });
    const max = screen.getByRole('button', { name: 'Stake maximum amount' });

    expect(ten).toBeEnabled();
    expect(ten).not.toHaveAttribute('title');
    expect(fifty).toHaveAttribute('title', 'Limited to your available balance (25)');
    expect(hundred).toHaveAttribute('title', 'Limited to your available balance (25)');
    expect(max).not.toHaveAttribute('title');
    expect(max).toHaveTextContent('MAX');

    fireEvent.click(ten);
    fireEvent.click(fifty);
    fireEvent.click(hundred);
    fireEvent.click(max);

    expect(onSelect.mock.calls.map(([amount]) => amount)).toEqual(['10', '25', '25', '25']);
  });

  it('passes unclamped fixed presets and the full spendable MAX balance to onSelect', () => {
    const { onSelect } = renderPresets({ balance: '100', reserve: '0' });

    const ten = screen.getByRole('button', { name: 'Stake 10' });
    const fifty = screen.getByRole('button', { name: 'Stake 50' });
    const hundred = screen.getByRole('button', { name: 'Stake 100' });
    const max = screen.getByRole('button', { name: 'Stake maximum amount' });

    for (const button of [ten, fifty, hundred, max]) {
      expect(button).toBeEnabled();
      expect(button).not.toHaveAttribute('title');
    }

    fireEvent.click(ten);
    fireEvent.click(fifty);
    fireEvent.click(hundred);
    fireEvent.click(max);

    expect(onSelect.mock.calls.map(([amount]) => amount)).toEqual(['10', '50', '100', '100']);
  });

  it('forwards the custom className on the group wrapper', () => {
    renderPresets({ className: 'extra-class' });
    expect(screen.getByRole('group', { name: 'Quick stake amounts' })).toHaveClass('extra-class');
  });
});
