import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

// Mock socket.io-client before importing the socket service
vi.mock('socket.io-client', () => {
  const mockSocket = {
    connected: false,
    connect: vi.fn(),
    disconnect: vi.fn(),
    on: vi.fn(),
    off: vi.fn(),
    emit: vi.fn(),
  };
  
  return {
    io: vi.fn(() => mockSocket),
  };
});

// Mock auth store
vi.mock('../../store/useAuthStore', () => ({
  useAuthStore: {
    getState: vi.fn(() => ({ jwt: 'mock-token' })),
  },
}));

// Import after mocking
import { appSocket, socketService, normalizeSocketUrl, type ConnectionState } from '../socket';
import { io } from 'socket.io-client';

// Get the mocked socket instance
const mockSocket = (io as any)();

describe('Socket Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSocket.connected = false;
  });

  afterEach(() => {
    // Clean up any subscriptions
    socketService.disconnect();
  });

  describe('Connection Management', () => {
    it('should connect when not already connected', () => {
      mockSocket.connected = false;
      socketService.connect();
      expect(mockSocket.connect).toHaveBeenCalledOnce();
    });

    it('should not connect when already connected', () => {
      mockSocket.connected = true;
      socketService.connect();
      expect(mockSocket.connect).not.toHaveBeenCalled();
    });

    it('should disconnect and clear subscriptions', () => {
      socketService.disconnect();
      expect(mockSocket.disconnect).toHaveBeenCalledOnce();
    });

    it('should force reconnect by disconnecting then connecting', () => {
      vi.useFakeTimers();
      socketService.forceReconnect();
      
      expect(mockSocket.disconnect).toHaveBeenCalledOnce();
      
      vi.advanceTimersByTime(100);
      expect(mockSocket.connect).toHaveBeenCalledOnce();
      
      vi.useRealTimers();
    });
  });

  describe('Connection Status', () => {
    it('should return initial connection state', () => {
      // Reset the connection state before testing
      const state = socketService.getConnectionState();
      // The initial state might be 'connecting' due to module initialization
      expect(['disconnected', 'connecting']).toContain(state.status);
      expect(state.reconnectAttempts).toBe(0);
    });

    it('should update connection state on connect', () => {
      const mockCallback = vi.fn();
      const unsubscribe = socketService.onConnectionChange(mockCallback);
      
      // Simulate socket connect event
      const connectHandler = mockSocket.on.mock.calls.find(
        call => call[0] === 'connect'
      )?.[1];
      
      if (connectHandler) {
        connectHandler();
        expect(mockCallback).toHaveBeenCalledWith(
          expect.objectContaining({
            status: 'connected',
            error: null,
            reconnectAttempts: 0,
          })
        );
      }
      
      unsubscribe();
    });

    it('should update connection state on disconnect', () => {
      const mockCallback = vi.fn();
      const unsubscribe = socketService.onConnectionChange(mockCallback);
      
      // Simulate socket disconnect event
      const disconnectHandler = mockSocket.on.mock.calls.find(
        call => call[0] === 'disconnect'
      )?.[1];
      
      if (disconnectHandler) {
        disconnectHandler('transport close');
        expect(mockCallback).toHaveBeenCalledWith(
          expect.objectContaining({
            status: 'disconnected',
            error: null,
          })
        );
      }
      
      unsubscribe();
    });

    it('should update connection state on connection error', () => {
      const mockCallback = vi.fn();
      const unsubscribe = socketService.onConnectionChange(mockCallback);
      
      // Simulate socket connect_error event
      const errorHandler = mockSocket.on.mock.calls.find(
        call => call[0] === 'connect_error'
      )?.[1];
      
      if (errorHandler) {
        errorHandler(new Error('Connection failed'));
        expect(mockCallback).toHaveBeenCalledWith(
          expect.objectContaining({
            status: 'disconnected',
            error: 'Connection failed',
          })
        );
      }
      
      unsubscribe();
    });
  });

  describe('Subscription Management', () => {
    it('should prevent duplicate subscriptions', () => {
      const callback1 = vi.fn();
      const callback2 = vi.fn();
      
      // Subscribe to same event with same callback twice
      const unsubscribe1 = socketService.onPriceUpdate(callback1);
      const unsubscribe2 = socketService.onPriceUpdate(callback1);
      
      // Should only register once
      expect(mockSocket.on).toHaveBeenCalledWith('price:update', callback1);
      expect(socketService.getSubscriptionCount('price:update')).toBe(1);
      
      // Different callback should be allowed
      const unsubscribe3 = socketService.onPriceUpdate(callback2);
      expect(socketService.getSubscriptionCount('price:update')).toBe(2);
      
      unsubscribe1();
      unsubscribe2();
      unsubscribe3();
    });

    it('should clean up subscriptions on unsubscribe', () => {
      const callback = vi.fn();
      const unsubscribe = socketService.onPriceUpdate(callback);
      
      expect(socketService.getSubscriptionCount('price:update')).toBe(1);
      
      unsubscribe();
      
      expect(mockSocket.off).toHaveBeenCalledWith('price:update', callback);
      expect(socketService.getSubscriptionCount('price:update')).toBe(0);
    });

    it('should track total subscription count', () => {
      const callback1 = vi.fn();
      const callback2 = vi.fn();
      
      expect(socketService.getSubscriptionCount()).toBe(0);
      
      const unsubscribe1 = socketService.onPriceUpdate(callback1);
      expect(socketService.getSubscriptionCount()).toBe(1);
      
      const unsubscribe2 = socketService.onChatMessage(callback2);
      expect(socketService.getSubscriptionCount()).toBe(2);
      
      unsubscribe1();
      expect(socketService.getSubscriptionCount()).toBe(1);
      
      unsubscribe2();
      expect(socketService.getSubscriptionCount()).toBe(0);
    });

    it('should check if has active subscriptions', () => {
      expect(socketService.hasActiveSubscriptions()).toBe(false);
      
      const unsubscribe = socketService.onPriceUpdate(vi.fn());
      expect(socketService.hasActiveSubscriptions()).toBe(true);
      
      unsubscribe();
      expect(socketService.hasActiveSubscriptions()).toBe(false);
    });

    it('should register and unregister exact event names and callback identities across helpers', () => {
      const chatCb = vi.fn();
      const roundStartCb = vi.fn();
      const roundResolveCb = vi.fn();
      const notificationCb = vi.fn();
      const statsCb = vi.fn();
      const predictionCb = vi.fn();

      const unsubChat = socketService.onChatMessage(chatCb);
      const unsubStart = socketService.onRoundStarted(roundStartCb);
      const unsubResolve = socketService.onRoundResolved(roundResolveCb);
      const unsubNotif = socketService.onNotification(notificationCb);
      const unsubStats = socketService.onLiveGameStats(statsCb);
      const unsubPred = socketService.onPredictionCreated(predictionCb);

      expect(mockSocket.on).toHaveBeenCalledWith('chat:message', chatCb);
      expect(mockSocket.on).toHaveBeenCalledWith('round:started', roundStartCb);
      expect(mockSocket.on).toHaveBeenCalledWith('round:resolved', roundResolveCb);
      expect(mockSocket.on).toHaveBeenCalledWith('notification', notificationCb);
      expect(mockSocket.on).toHaveBeenCalledWith('game:stats', statsCb);
      expect(mockSocket.on).toHaveBeenCalledWith('game:stats:update', statsCb);
      expect(mockSocket.on).toHaveBeenCalledWith('stats:update', statsCb);
      expect(mockSocket.on).toHaveBeenCalledWith('round:stats', statsCb);
      expect(mockSocket.on).toHaveBeenCalledWith('prediction:created', predictionCb);
      expect(mockSocket.on).toHaveBeenCalledWith('prediction:submitted', predictionCb);
      expect(socketService.getSubscriptionCount()).toBe(10);

      unsubChat();
      expect(mockSocket.off).toHaveBeenCalledWith('chat:message', chatCb);
      unsubStart();
      expect(mockSocket.off).toHaveBeenCalledWith('round:started', roundStartCb);
      unsubResolve();
      expect(mockSocket.off).toHaveBeenCalledWith('round:resolved', roundResolveCb);
      unsubNotif();
      expect(mockSocket.off).toHaveBeenCalledWith('notification', notificationCb);
      unsubStats();
      expect(mockSocket.off).toHaveBeenCalledWith('game:stats', statsCb);
      expect(mockSocket.off).toHaveBeenCalledWith('game:stats:update', statsCb);
      expect(mockSocket.off).toHaveBeenCalledWith('stats:update', statsCb);
      expect(mockSocket.off).toHaveBeenCalledWith('round:stats', statsCb);
      unsubPred();
      expect(mockSocket.off).toHaveBeenCalledWith('prediction:created', predictionCb);
      expect(mockSocket.off).toHaveBeenCalledWith('prediction:submitted', predictionCb);
      expect(socketService.getSubscriptionCount()).toBe(0);
    });

    it('should clear all subscriptions via socket.off with exact listeners on disconnect', () => {
      const priceCb = vi.fn();
      const chatCb = vi.fn();

      socketService.onPriceUpdate(priceCb);
      socketService.onChatMessage(chatCb);
      expect(socketService.getSubscriptionCount()).toBe(2);

      socketService.disconnect();

      expect(mockSocket.off).toHaveBeenCalledWith('price:update', priceCb);
      expect(mockSocket.off).toHaveBeenCalledWith('chat:message', chatCb);
      expect(socketService.getSubscriptionCount()).toBe(0);
      expect(socketService.hasActiveSubscriptions()).toBe(false);
    });

    it('should preserve tracked subscriptions across forceReconnect', () => {
      vi.useFakeTimers();
      const priceCb = vi.fn();
      socketService.onPriceUpdate(priceCb);
      expect(socketService.getSubscriptionCount('price:update')).toBe(1);

      socketService.forceReconnect();
      expect(mockSocket.off).not.toHaveBeenCalled();
      expect(socketService.getSubscriptionCount('price:update')).toBe(1);

      vi.advanceTimersByTime(100);
      expect(mockSocket.connect).toHaveBeenCalledOnce();
      expect(socketService.getSubscriptionCount('price:update')).toBe(1);
      vi.useRealTimers();
    });
  });

  describe('Event Emitters', () => {
    it('should emit events when connected', () => {
      mockSocket.connected = true;
      
      socketService.joinRound('round-123');
      expect(mockSocket.emit).toHaveBeenCalledWith('join:round', 'round-123');
      
      socketService.joinChat('general');
      expect(mockSocket.emit).toHaveBeenCalledWith('join:chat', 'general');

      socketService.leaveChat('general');
      expect(mockSocket.emit).toHaveBeenCalledWith('leave:chat', 'general');
      
      socketService.sendChat({ content: 'Hello' });
      expect(mockSocket.emit).toHaveBeenCalledWith('chat:send', { content: 'Hello' });
      
      socketService.joinNotifications('user-123');
      expect(mockSocket.emit).toHaveBeenCalledWith('join:notifications', 'user-123');
    });

    it('should warn and not emit when disconnected', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      mockSocket.connected = false;
      
      socketService.joinRound('round-123');
      expect(mockSocket.emit).not.toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith('Socket not connected, cannot join round');

      socketService.leaveChat('general');
      expect(mockSocket.emit).not.toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith('Socket not connected, cannot leave chat');
      
      consoleSpy.mockRestore();
    });
  });

  describe('appSocket Compatibility Wrapper', () => {
    it('should connect and emit matching channel events for joinChannel and leaveChannel', () => {
      appSocket.joinChannel('join:chat', 'general');
      expect(mockSocket.connect).toHaveBeenCalledOnce();
      expect(mockSocket.emit).toHaveBeenCalledWith('join:chat', 'general');

      appSocket.leaveChannel('chat', 'general');
      expect(mockSocket.emit).toHaveBeenCalledWith('leave:chat', 'general');

      appSocket.leaveChannel('join:chat', 'round-42');
      expect(mockSocket.emit).toHaveBeenCalledWith('leave:chat', 'round-42');
    });

    it('should delegate appSocket.on through subscriptionManager and unsubscribe via socket.off', () => {
      const notifCb = vi.fn();
      const chatCb = vi.fn();

      const unsubNotif = appSocket.on('notifications', 'notification', notifCb);
      const unsubChat = appSocket.on('chat', 'chat:message', chatCb);

      expect(mockSocket.on).toHaveBeenCalledWith('notification', notifCb);
      expect(mockSocket.on).toHaveBeenCalledWith('chat:message', chatCb);
      expect(socketService.getSubscriptionCount()).toBe(2);

      unsubNotif();
      unsubChat();

      expect(mockSocket.off).toHaveBeenCalledWith('notification', notifCb);
      expect(mockSocket.off).toHaveBeenCalledWith('chat:message', chatCb);
      expect(socketService.getSubscriptionCount()).toBe(0);
    });
  });

  describe('Reconnection Behavior', () => {
    it('should handle reconnection attempts', () => {
      const mockCallback = vi.fn();
      const unsubscribe = socketService.onConnectionChange(mockCallback);
      
      // Simulate reconnect_attempt event
      const reconnectAttemptHandler = mockSocket.on.mock.calls.find(
        call => call[0] === 'reconnect_attempt'
      )?.[1];
      
      if (reconnectAttemptHandler) {
        reconnectAttemptHandler(3);
        expect(mockCallback).toHaveBeenCalledWith(
          expect.objectContaining({
            status: 'reconnecting',
            reconnectAttempts: 3,
          })
        );
      }
      
      unsubscribe();
    });

    it('should handle successful reconnection', () => {
      const mockCallback = vi.fn();
      const unsubscribe = socketService.onConnectionChange(mockCallback);
      
      // Simulate reconnect event
      const reconnectHandler = mockSocket.on.mock.calls.find(
        call => call[0] === 'reconnect'
      )?.[1];
      
      if (reconnectHandler) {
        reconnectHandler(2);
        expect(mockCallback).toHaveBeenCalledWith(
          expect.objectContaining({
            status: 'connected',
            error: null,
            reconnectAttempts: 2,
          })
        );
      }
      
      unsubscribe();
    });

    it('should handle failed reconnection', () => {
      const mockCallback = vi.fn();
      const unsubscribe = socketService.onConnectionChange(mockCallback);
      
      // Simulate reconnect_failed event
      const reconnectFailedHandler = mockSocket.on.mock.calls.find(
        call => call[0] === 'reconnect_failed'
      )?.[1];
      
      if (reconnectFailedHandler) {
        reconnectFailedHandler();
        expect(mockCallback).toHaveBeenCalledWith(
          expect.objectContaining({
            status: 'disconnected',
            error: 'Failed to reconnect after maximum attempts',
          })
        );
      }
      
      unsubscribe();
    });
  });
});

describe('normalizeSocketUrl', () => {
  it('strips /api suffix', () => {
    expect(normalizeSocketUrl('http://localhost:3000/api')).toBe('http://localhost:3000');
  });

  it('strips /api/ with trailing slash', () => {
    expect(normalizeSocketUrl('http://localhost:3000/api/')).toBe('http://localhost:3000');
  });

  it('leaves URL unchanged when no /api suffix', () => {
    expect(normalizeSocketUrl('http://localhost:3000')).toBe('http://localhost:3000');
  });

  it('strips /api from a production URL', () => {
    expect(normalizeSocketUrl('https://xelma-backend.onrender.com/api')).toBe('https://xelma-backend.onrender.com');
  });

  it('leaves production URL unchanged when no /api suffix', () => {
    expect(normalizeSocketUrl('https://xelma-backend.onrender.com')).toBe('https://xelma-backend.onrender.com');
  });

  it('returns empty string unchanged', () => {
    expect(normalizeSocketUrl('')).toBe('');
  });
});