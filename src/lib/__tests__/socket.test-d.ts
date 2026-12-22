import { describe, expectTypeOf, test } from 'vitest';
import type { Socket } from 'socket.io-client';
import {
  appSocket,
  socket,
  socketService,
  type ChatMessagePayload,
  type ClientToServerEvents,
  type LiveStatsPayload,
  type NotificationEventPayload,
  type PredictionCreatedPayload,
  type PriceUpdatePayload,
  type RoundResolvedPayload,
  type RoundStartedPayload,
  type ServerToClientEvents,
} from '../socket';

describe('Socket event-map type safety', () => {
  test('socket instance is typed with event maps', () => {
    expectTypeOf(socket).toEqualTypeOf<Socket<ServerToClientEvents, ClientToServerEvents>>();
  });

  test('valid subscription callbacks infer exact payload types', () => {
    const check = () => {
      const unsubPrice = socketService.onPriceUpdate((data) => {
        expectTypeOf(data).toEqualTypeOf<PriceUpdatePayload | PriceUpdatePayload[]>();
      });
      expectTypeOf(unsubPrice).toEqualTypeOf<() => void>();

      socketService.onChatMessage((data) => {
        expectTypeOf(data).toEqualTypeOf<ChatMessagePayload>();
      });

      socketService.onRoundStarted((data) => {
        expectTypeOf(data).toEqualTypeOf<RoundStartedPayload>();
      });

      socketService.onRoundResolved((data) => {
        expectTypeOf(data).toEqualTypeOf<RoundResolvedPayload>();
      });

      socketService.onNotification((data) => {
        expectTypeOf(data).toEqualTypeOf<NotificationEventPayload>();
      });

      socketService.onLiveGameStats((data) => {
        expectTypeOf(data).toEqualTypeOf<LiveStatsPayload>();
      });

      socketService.onPredictionCreated((data) => {
        expectTypeOf(data).toEqualTypeOf<PredictionCreatedPayload>();
      });

      const unsubApp = appSocket.on('chat', 'chat:message', (data) => {
        expectTypeOf(data).toEqualTypeOf<ChatMessagePayload>();
      });
      expectTypeOf(unsubApp).toEqualTypeOf<() => void>();

      expectTypeOf(socketService.getSubscriptionCount('price:update')).toEqualTypeOf<number>();
      expectTypeOf(socketService.getSubscriptionCount()).toEqualTypeOf<number>();
    };

    void check;
  });

  test('valid emit and join/leave helpers accept matching payloads', () => {
    const check = () => {
      socketService.joinRound('round-1');
      socketService.joinChat('general');
      socketService.leaveChat('general');
      socketService.sendChat({ content: 'Hello' });
      socketService.joinNotifications('user-1');

      appSocket.joinChannel('join:round', 'round-1');
      appSocket.joinChannel('join:chat', 'general');
      appSocket.joinChannel('chat:send', { content: 'Hello', channelId: 'general' });
      appSocket.leaveChannel('chat', 'general');
      appSocket.leaveChannel('join:chat', 'general');
    };

    void check;
  });

  test('rejects unknown event names', () => {
    const check = () => {
      // @ts-expect-error: unknown server event name must not compile
      appSocket.on('chat', 'unknown:event', () => {});

      // @ts-expect-error: unknown event name in getSubscriptionCount must not compile
      socketService.getSubscriptionCount('unknown:event');

      // @ts-expect-error: unknown client event name must not compile
      appSocket.joinChannel('unknown:channel', 'general');

      // @ts-expect-error: unknown leave channel must not compile
      appSocket.leaveChannel('unknown', 'general');
    };

    void check;
  });

  test('rejects mismatched callback payload types', () => {
    const check = () => {
      // @ts-expect-error: wrong payload type for chat:message
      socketService.onChatMessage((data: { wrongField: number }) => {
        void data;
      });

      // @ts-expect-error: wrong payload type for round:started
      socketService.onRoundStarted((data: { wrongField: boolean }) => {
        void data;
      });

      // @ts-expect-error: wrong payload type for appSocket.on('price:update')
      appSocket.on('price', 'price:update', (data: string) => {
        void data;
      });

      // @ts-expect-error: wrong payload type for appSocket.on('chat:message')
      appSocket.on('chat', 'chat:message', (data: { wrongField: number }) => {
        void data;
      });
    };

    void check;
  });

  test('rejects mismatched emit and join/leave payloads', () => {
    const check = () => {
      // @ts-expect-error: joinRound expects string roundId
      socketService.joinRound(123);

      // @ts-expect-error: sendChat expects ChatSendPayload with content
      socketService.sendChat({ wrong: 'payload' });

      // @ts-expect-error: joinChannel('join:round') expects string
      appSocket.joinChannel('join:round', 123);

      // @ts-expect-error: joinChannel('chat:send') expects ChatSendPayload
      appSocket.joinChannel('chat:send', { wrong: 'payload' });

      // @ts-expect-error: missing required channel argument
      appSocket.joinChannel('join:chat');

      // @ts-expect-error: leaveChannel('chat') expects string channelId
      appSocket.leaveChannel('chat', 123);
    };

    void check;
  });
});
