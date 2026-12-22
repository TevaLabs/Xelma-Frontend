import { io, Socket } from "socket.io-client";
import { useAuthStore } from "../store/useAuthStore";
import { getSocketUrl } from './apiConfig';
import type {
  ServerToClientEvents,
  ClientToServerEvents,
  PriceUpdatePayload,
  LiveStatsPayload,
  RoundStartedPayload,
  RoundResolvedPayload,
  PredictionCreatedPayload,
  ChatMessagePayload,
  ChatSendPayload,
  NotificationEventPayload,
} from './socket-events';

export type {
  ServerToClientEvents,
  ClientToServerEvents,
  PriceUpdatePayload,
  LiveStatsPayload,
  RoundStartedPayload,
  RoundResolvedPayload,
  PredictionCreatedPayload,
  ChatMessagePayload,
  ChatSendPayload,
  NotificationEventPayload,
};

/** Strips a trailing /api segment so Socket.IO connects to the server root, not the REST prefix. */
export function normalizeSocketUrl(url: string): string {
  return url.replace(/\/api\/?$/i, '');
}

const SOCKET_URL = getSocketUrl();

// Connection status types
export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting';

export interface ConnectionState {
  status: ConnectionStatus;
  error: string | null;
  lastConnected: Date | null;
  reconnectAttempts: number;
}

// Connection status store
class ConnectionStatusStore {
  private listeners = new Set<(state: ConnectionState) => void>();
  private state: ConnectionState = {
    status: 'disconnected',
    error: null,
    lastConnected: null,
    reconnectAttempts: 0,
  };

  getState(): ConnectionState {
    return { ...this.state };
  }

  setState(updates: Partial<ConnectionState>) {
    this.state = { ...this.state, ...updates };
    this.listeners.forEach(listener => listener(this.state));
  }

  subscribe(listener: (state: ConnectionState) => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}

const connectionStore = new ConnectionStatusStore();

// Enhanced socket with connection management and typed event maps
export const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(SOCKET_URL, {
  autoConnect: false,
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  reconnectionAttempts: 5,
  timeout: 20000,
  auth: (cb: (data: { token: string | null }) => void) => {
    const { jwt } = useAuthStore.getState();
    cb({ token: jwt });
  },
});

// Socket event listeners for connection status
socket.on('connect', () => {
  connectionStore.setState({
    status: 'connected',
    error: null,
    lastConnected: new Date(),
    reconnectAttempts: 0,
  });
});

socket.on('disconnect', (reason) => {
  connectionStore.setState({
    status: 'disconnected',
    error: reason === 'io server disconnect' ? 'Server disconnected' : null,
  });
});

socket.on('connect_error', (error) => {
  connectionStore.setState({
    status: 'disconnected',
    error: error.message || 'Connection failed',
  });
});

socket.on('reconnect_attempt', (attemptNumber) => {
  connectionStore.setState({
    status: 'reconnecting',
    reconnectAttempts: attemptNumber,
  });
});

socket.on('reconnect', (attemptNumber) => {
  connectionStore.setState({
    status: 'connected',
    error: null,
    lastConnected: new Date(),
    reconnectAttempts: attemptNumber,
  });
});

socket.on('reconnect_failed', () => {
  connectionStore.setState({
    status: 'disconnected',
    error: 'Failed to reconnect after maximum attempts',
  });
});

type ServerEventName = keyof ServerToClientEvents & string;
type ClientEventName = keyof ClientToServerEvents & string;
type LeaveEventName = Extract<ClientEventName, `leave:${string}`>;
type LeaveChannelInput = LeaveEventName extends `leave:${infer Name}`
  ? Name | `join:${Name}`
  : never;

const LEAVE_EVENTS = {
  chat: 'leave:chat',
  'join:chat': 'leave:chat',
} as const satisfies Record<LeaveChannelInput, LeaveEventName>;

/**
 * Adapts a `ServerToClientEvents[K]` listener to socket.io-client's
 * `ReservedOrUserListener` parameter type. TypeScript cannot resolve the
 * library's conditional `ReservedOrUserListener` type for an uninstantiated
 * generic key `K`, so this single internal boundary bridges `socket.on`/`off`.
 */
function toSocketListener<K extends ServerEventName>(
  listener: ServerToClientEvents[K]
): Parameters<typeof socket.on<K>>[1] {
  return listener as Parameters<typeof socket.on<K>>[1];
}

// Subscription tracking to prevent duplicates
class SubscriptionManager {
  private subscriptions = new Map<
    ServerEventName,
    Map<ServerToClientEvents[ServerEventName], () => void>
  >();

  addSubscription<K extends ServerEventName>(
    event: K,
    callback: ServerToClientEvents[K]
  ): () => void {
    let eventSubscriptions = this.subscriptions.get(event);
    if (!eventSubscriptions) {
      eventSubscriptions = new Map();
      this.subscriptions.set(event, eventSubscriptions);
    }

    // Prevent duplicate subscriptions
    if (eventSubscriptions.has(callback)) {
      return () => {}; // Return no-op if already subscribed
    }

    const listener = toSocketListener(callback);
    const detach = () => {
      socket.off(event, listener);
    };

    eventSubscriptions.set(callback, detach);
    socket.on(event, listener);

    return () => {
      eventSubscriptions.delete(callback);
      detach();

      // Clean up empty maps
      if (eventSubscriptions.size === 0) {
        this.subscriptions.delete(event);
      }
    };
  }

  hasSubscriptions(): boolean {
    return this.subscriptions.size > 0;
  }

  getSubscriptionCount<K extends ServerEventName>(event?: K): number {
    if (event) {
      return this.subscriptions.get(event)?.size || 0;
    }
    return Array.from(this.subscriptions.values())
      .reduce((total, callbacks) => total + callbacks.size, 0);
  }

  clear() {
    for (const callbacks of this.subscriptions.values()) {
      for (const detach of callbacks.values()) {
        detach();
      }
    }
    this.subscriptions.clear();
  }
}

const subscriptionManager = new SubscriptionManager();

export const socketService = {
  // Connection management
  connect() {
    if (socket.connected) return;
    
    connectionStore.setState({ status: 'connecting' });
    socket.connect();
  },

  disconnect() {
    subscriptionManager.clear();
    socket.disconnect();
  },

  forceReconnect() {
    socket.disconnect();
    setTimeout(() => this.connect(), 100);
  },

  // Connection status
  getConnectionState(): ConnectionState {
    return connectionStore.getState();
  },

  onConnectionChange(callback: (state: ConnectionState) => void) {
    return connectionStore.subscribe(callback);
  },

  isConnected(): boolean {
    return socket.connected;
  },

  // Enhanced event handlers with duplicate prevention
  onPriceUpdate(callback: ServerToClientEvents['price:update']) {
    return subscriptionManager.addSubscription("price:update", callback);
  },

  onChatMessage(callback: ServerToClientEvents['chat:message']) {
    return subscriptionManager.addSubscription("chat:message", callback);
  },

  onRoundStarted(callback: ServerToClientEvents['round:started']) {
    return subscriptionManager.addSubscription("round:started", callback);
  },

  onRoundResolved(callback: ServerToClientEvents['round:resolved']) {
    return subscriptionManager.addSubscription("round:resolved", callback);
  },

  onNotification(callback: ServerToClientEvents['notification']) {
    return subscriptionManager.addSubscription("notification", callback);
  },

  onLiveGameStats(callback: ServerToClientEvents['game:stats']) {
    const unsubscribers = [
      subscriptionManager.addSubscription("game:stats", callback),
      subscriptionManager.addSubscription("game:stats:update", callback),
      subscriptionManager.addSubscription("stats:update", callback),
      subscriptionManager.addSubscription("round:stats", callback),
    ];

    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  },

  onPredictionCreated(callback: ServerToClientEvents['prediction:created']) {
    const unsubscribers = [
      subscriptionManager.addSubscription("prediction:created", callback),
      subscriptionManager.addSubscription("prediction:submitted", callback),
    ];

    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  },

  // Emits with connection check
  joinRound(...[roundId]: Parameters<ClientToServerEvents['join:round']>) {
    if (!socket.connected) {
      console.warn('Socket not connected, cannot join round');
      return;
    }
    socket.emit("join:round", roundId);
  },

  joinChat(...[channelId]: Parameters<ClientToServerEvents['join:chat']>) {
    if (!socket.connected) {
      console.warn('Socket not connected, cannot join chat');
      return;
    }
    socket.emit("join:chat", channelId);
  },

  leaveChat(...[channelId]: Parameters<ClientToServerEvents['leave:chat']>) {
    if (!socket.connected) {
      console.warn('Socket not connected, cannot leave chat');
      return;
    }
    socket.emit("leave:chat", channelId);
  },

  sendChat(...[payload]: Parameters<ClientToServerEvents['chat:send']>) {
    if (!socket.connected) {
      console.warn('Socket not connected, cannot send chat message');
      return;
    }
    socket.emit("chat:send", payload);
  },

  joinNotifications(...[userId]: Parameters<ClientToServerEvents['join:notifications']>) {
    if (!socket.connected) {
      console.warn('Socket not connected, cannot join notifications');
      return;
    }
    socket.emit("join:notifications", userId);
  },

  // Utility methods
  getSubscriptionCount<K extends ServerEventName>(event?: K): number {
    return subscriptionManager.getSubscriptionCount(event);
  },

  hasActiveSubscriptions(): boolean {
    return subscriptionManager.hasSubscriptions();
  },
};

// Backward-compatible API used by NotificationsBell/tests.
export const appSocket = {
  joinChannel<K extends ClientEventName>(
    channel: K,
    ...args: Parameters<ClientToServerEvents[K]>
  ) {
    socketService.connect();
    socket.emit(channel, ...args);
  },
  leaveChannel<C extends LeaveChannelInput>(
    channel: C,
    ...args: Parameters<ClientToServerEvents[(typeof LEAVE_EVENTS)[C]]>
  ) {
    const leaveEvent = LEAVE_EVENTS[channel];
    socket.emit(leaveEvent, ...args);
  },
  on<K extends ServerEventName>(
    _channel: string,
    event: K,
    callback: ServerToClientEvents[K]
  ): () => void {
    // Use the enhanced subscription manager for backward compatibility
    return subscriptionManager.addSubscription(event, callback);
  },
};

// Export connection status store for components
export { connectionStore };



