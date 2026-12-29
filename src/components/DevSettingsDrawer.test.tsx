import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { toast } from 'sonner';
import DevSettingsDrawer from './DevSettingsDrawer';
import {
  NETWORK_PASSPHRASE,
  SOROBAN_RPC_URL,
  XELMA_CONTRACT_ID,
} from '../lib/stellarConfig';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const writeText = vi.fn<[string], Promise<void>>();

function installClipboard() {
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText },
  });
}

describe('DevSettingsDrawer (#1143)', () => {
  beforeEach(() => {
    writeText.mockReset();
    installClipboard();
    vi.mocked(toast.success).mockReset();
    vi.mocked(toast.error).mockReset();
  });

  it('renders nothing when closed', () => {
    render(<DevSettingsDrawer isOpen={false} onClose={vi.fn()} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('copies each value and shows a success toast', async () => {
    writeText.mockResolvedValue(undefined);
    render(<DevSettingsDrawer isOpen onClose={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: 'Copy Soroban RPC URL' }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(SOROBAN_RPC_URL);
      expect(toast.success).toHaveBeenCalledWith('Soroban RPC URL copied');
    });

    fireEvent.click(screen.getByRole('button', { name: 'Copy Network passphrase' }));
    await waitFor(() => {
      expect(writeText).toHaveBeenLastCalledWith(NETWORK_PASSPHRASE);
      expect(toast.success).toHaveBeenCalledWith('Network passphrase copied');
    });

    fireEvent.click(screen.getByRole('button', { name: 'Copy Xelma contract ID' }));
    await waitFor(() => {
      expect(writeText).toHaveBeenLastCalledWith(XELMA_CONTRACT_ID);
      expect(toast.success).toHaveBeenCalledWith('Xelma contract ID copied');
    });
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('shows an error toast when the clipboard rejects', async () => {
    writeText.mockRejectedValue(new Error('clipboard blocked'));
    render(<DevSettingsDrawer isOpen onClose={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: 'Copy Soroban RPC URL' }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Copy failed', {
        description: 'Your browser may be blocking clipboard access.',
      });
    });
    expect(toast.success).not.toHaveBeenCalled();
  });

  it('focuses the close button, closes on Escape, and closes on overlay click', async () => {
    const onClose = vi.fn();
    render(<DevSettingsDrawer isOpen onClose={onClose} />);

    const dialog = screen.getByRole('dialog', { name: 'Developer settings' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Close developer settings' })).toHaveFocus();
    });

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    const overlay = dialog.previousElementSibling as HTMLElement;
    fireEvent.click(overlay);
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
