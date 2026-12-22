import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import LiveGameStatsPanel from './LiveGameStatsPanel';
import { useRoundStore } from '../store/useRoundStore';
import { useConnectionStatus } from '../hooks/useConnectionStatus';
import { socketService } from '../lib/socket';

vi.mock('../hooks/useConnectionStatus');
vi.mock('../lib/socket', () => ({
  socketService: {
    connect: vi.fn(),
    isConnected: vi.fn(),
    onLiveGameStats: vi.fn(() => vi.fn()),
    onPredictionCreated: vi.fn(() => vi.fn()),
  },
}));

describe('LiveGameStatsPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useRoundStore.setState({
      activeRound: null,
      isRoundActive: false,
      isLoading: false,
      error: null,
      sseConnection: { status: 'disconnected' },
      reconnectSSE: vi.fn(),
    });
    vi.mocked(useConnectionStatus).mockReturnValue({
      status: 'disconnected',
      isConnected: false,
      isConnecting: false,
      isReconnecting: false,
      isDisconnected: true,
      reconnect: vi.fn(),
    });
    vi.mocked(socketService.isConnected).mockReturnValue(false);
  });

  describe('feed health states', () => {
    it('shows live when socket is connected', () => {
      vi.mocked(useConnectionStatus).mockReturnValue({
        status: 'connected',
        isConnected: true,
        isConnecting: false,
        isReconnecting: false,
        isDisconnected: false,
        reconnect: vi.fn(),
      });
      vi.mocked(socketService.isConnected).mockReturnValue(true);

      render(<LiveGameStatsPanel />);

      const badge = screen.getByTestId('live-stats-connection-badge');
      expect(badge).toHaveTextContent('Live');
      expect(badge.closest('section')).toHaveAttribute('data-feed-health', 'live');
    });

    it('shows live when SSE is connected', () => {
      useRoundStore.setState({ sseConnection: { status: 'connected' } });

      render(<LiveGameStatsPanel />);

      const badge = screen.getByTestId('live-stats-connection-badge');
      expect(badge).toHaveTextContent('Live');
      expect(badge.closest('section')).toHaveAttribute('data-feed-health', 'live');
    });

    it('shows syncing when SSE is connecting', () => {
      useRoundStore.setState({ sseConnection: { status: 'connecting' } });

      render(<LiveGameStatsPanel />);

      const badge = screen.getByTestId('live-stats-connection-badge');
      expect(badge).toHaveTextContent('Syncing');
      expect(badge.closest('section')).toHaveAttribute('data-feed-health', 'syncing');
    });

    it('shows syncing when SSE is reconnecting', () => {
      useRoundStore.setState({ sseConnection: { status: 'reconnecting' } });

      render(<LiveGameStatsPanel />);

      const badge = screen.getByTestId('live-stats-connection-badge');
      expect(badge).toHaveTextContent('Syncing');
      expect(badge.closest('section')).toHaveAttribute('data-feed-health', 'syncing');
    });

    it('shows offline when both socket and SSE are disconnected', () => {
      render(<LiveGameStatsPanel />);

      const badge = screen.getByTestId('live-stats-connection-badge');
      expect(badge).toHaveTextContent('Offline');
      expect(badge.closest('section')).toHaveAttribute('data-feed-health', 'offline');
    });
  });

  describe('live stats integration', () => {
    it('updates active players when socket emits live_game_stats', async () => {
      let statsHandler: ((payload: unknown) => void) | undefined;
      vi.mocked(socketService.onLiveGameStats).mockImplementation((handler) => {
        statsHandler = handler;
        return vi.fn();
      });

      render(<LiveGameStatsPanel />);

      expect(screen.getAllByText('—').length).toBeGreaterThan(0);

      statsHandler?.({ activePlayers: 42 });

      await waitFor(() => {
        expect(screen.getByText('42')).toBeInTheDocument();
      });
    });

    it('increments predictions when socket emits prediction_created', async () => {
      let predictionHandler: (() => void) | undefined;
      vi.mocked(socketService.onPredictionCreated).mockImplementation((handler) => {
        predictionHandler = handler;
        return vi.fn();
      });

      render(<LiveGameStatsPanel />);

      predictionHandler?.();

      await waitFor(() => {
        expect(screen.getByText('1')).toBeInTheDocument();
      });
    });

    it('normalizes nested stats payloads', async () => {
      let statsHandler: ((payload: unknown) => void) | undefined;
      vi.mocked(socketService.onLiveGameStats).mockImplementation((handler) => {
        statsHandler = handler;
        return vi.fn();
      });

      render(<LiveGameStatsPanel />);

      statsHandler?.({ stats: { activePlayers: 10, recentPredictions: 5 } });

      await waitFor(() => {
        expect(screen.getByText('10')).toBeInTheDocument();
        expect(screen.getByText('5')).toBeInTheDocument();
      });
    });
  });

  describe('round state', () => {
    it('shows syncing round status when round store is loading', () => {
      useRoundStore.setState({ isLoading: true });

      render(<LiveGameStatsPanel />);

      expect(screen.getByText('Syncing')).toBeInTheDocument();
    });

    it('shows active round status when round is active', () => {
      useRoundStore.setState({
        isRoundActive: true,
        activeRound: { id: '123', status: 'Open' },
      });

      render(<LiveGameStatsPanel />);

      expect(screen.getByText('Open')).toBeInTheDocument();
      expect(screen.getByText('Round #123')).toBeInTheDocument();
    });

    it('shows idle when no round is active', () => {
      render(<LiveGameStatsPanel />);

      expect(screen.getByText('Idle')).toBeInTheDocument();
      expect(screen.getByText('No active round')).toBeInTheDocument();
    });
  });

  describe('reconnect UI', () => {
    it('shows reconnect banner when feed is syncing', () => {
      useRoundStore.setState({ sseConnection: { status: 'reconnecting' } });

      render(<LiveGameStatsPanel />);

      expect(screen.getByText(/reconnecting to the live feed/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /reconnect/i })).toBeInTheDocument();
    });

    it('shows reconnect banner when feed is offline', () => {
      render(<LiveGameStatsPanel />);

      expect(screen.getByText(/live feed offline/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /reconnect/i })).toBeInTheDocument();
    });

    it('hides reconnect banner when feed is live', () => {
      vi.mocked(useConnectionStatus).mockReturnValue({
        status: 'connected',
        isConnected: true,
        isConnecting: false,
        isReconnecting: false,
        isDisconnected: false,
        reconnect: vi.fn(),
      });
      vi.mocked(socketService.isConnected).mockReturnValue(true);

      render(<LiveGameStatsPanel />);

      expect(screen.queryByRole('button', { name: /reconnect/i })).not.toBeInTheDocument();
    });
  });

  describe('data attributes', () => {
    it('exposes round and connection state via data attributes', () => {
      useRoundStore.setState({
        isLoading: true,
        isRoundActive: false,
        activeRound: { id: '999' },
        sseConnection: { status: 'connecting' },
      });
      vi.mocked(useConnectionStatus).mockReturnValue({
        status: 'connected',
        isConnected: true,
        isConnecting: false,
        isReconnecting: false,
        isDisconnected: false,
        reconnect: vi.fn(),
      });

      render(<LiveGameStatsPanel />);

      const section = screen.getByRole('region', { name: 'Live game stats' });
      expect(section).toHaveAttribute('data-loading', 'true');
      expect(section).toHaveAttribute('data-round-active', 'false');
      expect(section).toHaveAttribute('data-socket-connected', 'true');
      expect(section).toHaveAttribute('data-sse-status', 'connecting');
      expect(section).toHaveAttribute('data-active-round-id', '999');
    });
  });
});
