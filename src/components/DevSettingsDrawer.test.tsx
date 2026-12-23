import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import DevSettingsDrawer from './DevSettingsDrawer';

vi.mock('lucide-react', () => ({
  Check: () => <svg data-testid="icon-check" />,
  Code: () => <svg data-testid="icon-code" />,
  Copy: () => <svg data-testid="icon-copy" />,
  X: () => <svg data-testid="icon-close" />,
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('../lib/stellarConfig', () => ({
  SOROBAN_RPC_URL: 'https://rpc.example.test',
  NETWORK_PASSPHRASE: 'Test Network',
  XELMA_CONTRACT_ID: 'C123456789',
}));

import { toast } from 'sonner';

describe('<DevSettingsDrawer />', () => {
  const writeText = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
  });

  afterEach(() => {
    cleanup();
  });

  it('copies the selected configuration value and shows a success toast', async () => {
    writeText.mockResolvedValue(undefined);
    render(<DevSettingsDrawer isOpen onClose={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: 'Copy Soroban RPC URL' }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('https://rpc.example.test');
      expect(toast.success).toHaveBeenCalledWith('Soroban RPC URL copied');
    });
  });

  it('shows an error toast when clipboard access is rejected', async () => {
    writeText.mockRejectedValue(new Error('Clipboard permission denied'));
    render(<DevSettingsDrawer isOpen onClose={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: 'Copy Network passphrase' }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('Test Network');
      expect(toast.error).toHaveBeenCalledWith(
        'Copy failed',
        expect.objectContaining({
          description: 'Your browser may be blocking clipboard access.',
        }),
      );
    });
  });

  it('closes the drawer when Escape is pressed', () => {
    const onClose = vi.fn();
    render(<DevSettingsDrawer isOpen onClose={onClose} />);

    expect(screen.getByRole('dialog', { name: 'Developer settings' })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not render the drawer while closed', () => {
    render(<DevSettingsDrawer isOpen={false} onClose={vi.fn()} />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
