import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { HudStatusRow } from './HudStatusRow';
import { useRoundStore } from '../../store/useRoundStore';
import { useWalletStore } from '../../store/useWalletStore';
import { useConnectionStatus } from '../../hooks/useConnectionStatus';

vi.mock('../../hooks/useConnectionStatus');

describe('HudStatusRow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useRoundStore.setState({
      isRoundActive: false,
      isLoading: false,
      error: null,
    });
    useWalletStore.setState({
      status: 'idle',
      publicKey: null,
    });
    vi.mocked(useConnectionStatus).mockReturnValue({
      status: 'disconnected',
      isConnected: false,
      isConnecting: false,
      isReconnecting: false,
      isDisconnected: true,
      reconnect: vi.fn(),
    });
  });

  describe('Round status chip', () => {
    it('shows error when round store has error', () => {
      useRoundStore.setState({ error: 'Failed to load' });

      render(<HudStatusRow />);

      const row = screen.getByRole('status', { name: 'Platform status' });
      expect(row).toHaveAttribute('data-round-active', 'false');
    });

    it('shows loading when round store is loading', () => {
      useRoundStore.setState({ isLoading: true });

      render(<HudStatusRow />);

      const row = screen.getByRole('status', { name: 'Platform status' });
      expect(row).toHaveAttribute('data-round-loading', 'true');
    });

    it('shows active when round is active', () => {
      useRoundStore.setState({ isRoundActive: true });

      render(<HudStatusRow />);

      const row = screen.getByRole('status', { name: 'Platform status' });
      expect(row).toHaveAttribute('data-round-active', 'true');
    });

    it('shows inactive when round is not active', () => {
      render(<HudStatusRow />);

      const row = screen.getByRole('status', { name: 'Platform status' });
      expect(row).toHaveAttribute('data-round-active', 'false');
    });
  });

  describe('Wallet status chip', () => {
    it('shows error when wallet status is error', () => {
      useWalletStore.setState({ status: 'error' });

      render(<HudStatusRow />);

      const row = screen.getByRole('status', { name: 'Platform status' });
      expect(row).toHaveAttribute('data-wallet-status', 'error');
    });

    it('shows loading when wallet is connecting', () => {
      useWalletStore.setState({ status: 'connecting' });

      render(<HudStatusRow />);

      const row = screen.getByRole('status', { name: 'Platform status' });
      expect(row).toHaveAttribute('data-wallet-status', 'connecting');
    });

    it('shows loading when wallet is checking', () => {
      useWalletStore.setState({ status: 'checking' });

      render(<HudStatusRow />);

      const row = screen.getByRole('status', { name: 'Platform status' });
      expect(row).toHaveAttribute('data-wallet-status', 'checking');
    });

    it('shows active when wallet is connected', () => {
      useWalletStore.setState({ status: 'connected', publicKey: 'GTEST' });

      render(<HudStatusRow />);

      const row = screen.getByRole('status', { name: 'Platform status' });
      expect(row).toHaveAttribute('data-wallet-connected', 'true');
    });

    it('shows inactive when wallet is not connected', () => {
      render(<HudStatusRow />);

      const row = screen.getByRole('status', { name: 'Platform status' });
      expect(row).toHaveAttribute('data-wallet-connected', 'false');
    });
  });

  describe('Stream status chip', () => {
    it('shows active when socket is connected', () => {
      vi.mocked(useConnectionStatus).mockReturnValue({
        status: 'connected',
        isConnected: true,
        isConnecting: false,
        isReconnecting: false,
        isDisconnected: false,
        reconnect: vi.fn(),
      });

      render(<HudStatusRow />);

      const row = screen.getByRole('status', { name: 'Platform status' });
      expect(row).toHaveAttribute('data-stream-status', 'connected');
    });

    it('shows loading when socket is connecting', () => {
      vi.mocked(useConnectionStatus).mockReturnValue({
        status: 'connecting',
        isConnected: false,
        isConnecting: true,
        isReconnecting: false,
        isDisconnected: false,
        reconnect: vi.fn(),
      });

      render(<HudStatusRow />);

      const row = screen.getByRole('status', { name: 'Platform status' });
      expect(row).toHaveAttribute('data-stream-status', 'connecting');
    });

    it('shows loading when socket is reconnecting', () => {
      vi.mocked(useConnectionStatus).mockReturnValue({
        status: 'reconnecting',
        isConnected: false,
        isConnecting: false,
        isReconnecting: true,
        isDisconnected: false,
        reconnect: vi.fn(),
      });

      render(<HudStatusRow />);

      const row = screen.getByRole('status', { name: 'Platform status' });
      expect(row).toHaveAttribute('data-stream-status', 'reconnecting');
    });

    it('shows inactive when socket is disconnected', () => {
      render(<HudStatusRow />);

      const row = screen.getByRole('status', { name: 'Platform status' });
      expect(row).toHaveAttribute('data-stream-status', 'disconnected');
    });
  });

  describe('Playing count chip', () => {
    it('shows active with player count when players exist', () => {
      render(<HudStatusRow playerCount={42} />);

      const row = screen.getByRole('status', { name: 'Platform status' });
      expect(row).toHaveAttribute('data-player-count', '42');
      expect(screen.getByText('42')).toBeInTheDocument();
    });

    it('shows inactive when player count is zero', () => {
      render(<HudStatusRow playerCount={0} />);

      const row = screen.getByRole('status', { name: 'Platform status' });
      expect(row).toHaveAttribute('data-player-count', '0');
    });

    it('shows inactive when player count is undefined', () => {
      render(<HudStatusRow />);

      const row = screen.getByRole('status', { name: 'Platform status' });
      expect(row).toHaveAttribute('data-player-count', '');
    });
  });

  describe('all chips rendered', () => {
    it('renders all four status chips', () => {
      render(<HudStatusRow />);

      expect(screen.getByText('Round')).toBeInTheDocument();
      expect(screen.getByText('Wallet')).toBeInTheDocument();
      expect(screen.getByText('Stream')).toBeInTheDocument();
      expect(screen.getByText('Playing')).toBeInTheDocument();
    });
  });

  describe('custom className', () => {
    it('applies custom className to container', () => {
      render(<HudStatusRow className="custom-class" />);

      const row = screen.getByRole('status', { name: 'Platform status' });
      expect(row).toHaveClass('custom-class');
    });
  });
});
