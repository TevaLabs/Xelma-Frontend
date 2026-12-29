import type React from 'react';
import { useLayoutEffect, useState } from 'react';
import HudStatusRow from '../components/hud/HudStatusRow';
import { useRoundStore } from '../store/useRoundStore';
import { useWalletStore } from '../store/useWalletStore';
import { connectionStore, type ConnectionStatus } from '../lib/socket';

/**
 * HudStatusRow reads from three sources: the round store, the wallet store and
 * the socket connection store. Each story seeds those sources with a fixed
 * matrix so every chip combination can be reviewed without a backend.
 */
interface HudMatrix {
  round: { isRoundActive: boolean; isLoading: boolean; error: string | null };
  wallet: {
    status: 'idle' | 'checking' | 'connecting' | 'connected' | 'error';
    publicKey: string | null;
  };
  socket: ConnectionStatus;
  playerCount?: number;
}

const DEMO_KEY = 'GDEMOKEYXELMAHUDSTATUSROWSTORYAAAAAAAAAAAAAAAAAAAAAAAAAA';

const withHudState = (matrix: HudMatrix) => {
  const HudStateDecorator = (Story: React.FC) => {
    const [ready, setReady] = useState(false);

    useLayoutEffect(() => {
      const prevRound = useRoundStore.getState();
      const prevWallet = useWalletStore.getState();
      const prevSocket = connectionStore.getState();

      useRoundStore.setState(matrix.round);
      useWalletStore.setState({
        ...matrix.wallet,
        errorMessage: matrix.wallet.status === 'error' ? 'Freighter request rejected' : null,
      });
      connectionStore.setState({
        status: matrix.socket,
        error: matrix.socket === 'disconnected' ? 'Socket offline' : null,
        reconnectAttempts: matrix.socket === 'reconnecting' ? 2 : 0,
      });
      setReady(true);

      return () => {
        useRoundStore.setState({
          isRoundActive: prevRound.isRoundActive,
          isLoading: prevRound.isLoading,
          error: prevRound.error,
        });
        useWalletStore.setState({
          status: prevWallet.status,
          publicKey: prevWallet.publicKey,
          errorMessage: prevWallet.errorMessage,
        });
        connectionStore.setState(prevSocket);
      };
    }, []);

    return ready ? <Story /> : null;
  };
  return HudStateDecorator;
};

export default {
  title: 'HUD/HudStatusRow',
  decorators: [
    (Story: React.FC) => (
      <div style={{ background: '#0A0F1A', padding: '24px', minHeight: '120px' }}>
        <Story />
      </div>
    ),
  ],
};

type HudStory = (() => React.JSX.Element) & { decorators?: Array<(Story: React.FC) => React.JSX.Element | null> };

const story = (matrix: HudMatrix): HudStory => {
  const Component: HudStory = () => <HudStatusRow playerCount={matrix.playerCount} />;
  Component.decorators = [withHudState(matrix)];
  return Component;
};

/** Everything healthy: round live, wallet connected, socket connected, players online. */
export const Connected = story({
  round: { isRoundActive: true, isLoading: false, error: null },
  wallet: { status: 'connected', publicKey: DEMO_KEY },
  socket: 'connected',
  playerCount: 128,
});

/** Socket dropped and is retrying; round data still loading. */
export const Reconnecting = story({
  round: { isRoundActive: false, isLoading: true, error: null },
  wallet: { status: 'connected', publicKey: DEMO_KEY },
  socket: 'reconnecting',
  playerCount: 42,
});

/** Freighter rejected the connection; everything else is healthy. */
export const WalletError = story({
  round: { isRoundActive: true, isLoading: false, error: null },
  wallet: { status: 'error', publicKey: null },
  socket: 'connected',
  playerCount: 17,
});

/** No active round, nobody playing, wallet not connected. */
export const InactiveRound = story({
  round: { isRoundActive: false, isLoading: false, error: null },
  wallet: { status: 'idle', publicKey: null },
  socket: 'connected',
  playerCount: 0,
});

/** Wallet handshake and socket connection both in progress. */
export const Loading = story({
  round: { isRoundActive: false, isLoading: true, error: null },
  wallet: { status: 'connecting', publicKey: null },
  socket: 'connecting',
});

/** Fully offline: round fetch failed and socket disconnected. */
export const Offline = story({
  round: { isRoundActive: false, isLoading: false, error: 'Failed to fetch active round' },
  wallet: { status: 'idle', publicKey: null },
  socket: 'disconnected',
});
