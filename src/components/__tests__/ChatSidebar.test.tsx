import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ChatSidebar } from '../ChatSidebar';
import { socketService } from '../../lib/socket';
import { useConnectionStatus } from '../../hooks/useConnectionStatus';
import { useRoundStore } from '../../store/useRoundStore';
import type { Round } from '../../lib/api-client';

vi.mock('../../lib/socket', () => ({
  socketService: {
    connect: vi.fn(),
    disconnect: vi.fn(),
    joinChat: vi.fn(),
    leaveChat: vi.fn(),
    onChatMessage: vi.fn(() => () => {}),
    sendChat: vi.fn(),
    isConnected: vi.fn(() => true),
  },
}));

vi.mock('../../hooks/useConnectionStatus', () => ({
  useConnectionStatus: vi.fn(() => ({
    status: 'connected',
    isConnected: true,
    isConnecting: false,
    isReconnecting: false,
    isDisconnected: false,
  })),
}));

// jsdom has no layout metrics, so the real useVirtualizer would render zero
// rows. Stub only the surface ChatSidebar uses, driven by the count it passes,
// so virtualisation can be asserted deterministically (issue #1146).
const scrollToIndex = vi.fn();

const { useVirtualizerMock } = vi.hoisted(() => ({
  useVirtualizerMock: vi.fn(),
}));

vi.mock('@tanstack/react-virtual', () => ({
  useVirtualizer: useVirtualizerMock,
}));

/** Renders every row of the requested count (content assertions). */
function mockVirtualizerAllRows() {
  useVirtualizerMock.mockImplementation((opts: { count: number }) => {
    const { count } = opts;
    return {
      getVirtualItems: () =>
        Array.from({ length: count }, (_, index) => ({
          index,
          start: index * 76,
          size: 76,
          key: `virtual-${index}`,
        })),
      getTotalSize: () => count * 76,
      scrollToIndex,
      measureElement: vi.fn(),
    };
  });
}

/** Renders only the trailing window of rows, mimicking a real virtualizer. */
function mockVirtualizerWindow(size = 12) {
  useVirtualizerMock.mockImplementation((opts: { count: number }) => {
    const { count } = opts;
    const startIndex = Math.max(0, count - size);
    return {
      getVirtualItems: () =>
        Array.from({ length: Math.min(count, size) }, (_, i) => {
          const index = startIndex + i;
          return { index, start: index * 76, size: 76, key: `virtual-${index}` };
        }),
      getTotalSize: () => count * 76,
      scrollToIndex,
      measureElement: vi.fn(),
    };
  });
}

// Install a working default so suites that render messages behave predictably.
mockVirtualizerAllRows();

/** Seeds the REST history endpoint with `count` messages. */
function seedHistory(count: number) {
  const data = Array.from({ length: count }, (_, i) => ({
    id: `m-${i}`,
    username: `user${i}`,
    content: `Message number ${i}`,
    createdAt: new Date(Date.UTC(2024, 0, 1, 0, 0, i)).toISOString(),
  }));
  (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
    ok: true,
    json: async () => data,
  });
  return data;
}

// Drive a Zustand state change through React's commit + effect flush using
// the async form of `act` so React 19 does not log "An update to ChatSidebar
// inside a test was not wrapped in act(...)" warnings.
async function setActiveRound(round: Round | null) {
  await act(async () => {
    useRoundStore.setState({ activeRound: round });
  });
}

describe('ChatSidebar — round-scoped chat channel (#185)', () => {
  const initialActiveRound = useRoundStore.getState().activeRound;

  beforeEach(() => {
    vi.clearAllMocks();
    (socketService.onChatMessage as ReturnType<typeof vi.fn>).mockReturnValue(() => {});
    useRoundStore.setState({ activeRound: null });
  });

  afterEach(() => {
    useRoundStore.setState({ activeRound: initialActiveRound });
  });

  it('joins the fallback "general" channel when there is no active round', () => {
    render(<ChatSidebar />);

    expect(socketService.connect).toHaveBeenCalled();
    expect(socketService.joinChat).toHaveBeenCalledWith('general');
    expect(socketService.leaveChat).not.toHaveBeenCalled();
  });

  it('joins "round:<id>" when an active round with a numeric id is set', async () => {
    await setActiveRound({ id: 42 } as Round);

    render(<ChatSidebar />);

    expect(socketService.joinChat).toHaveBeenCalledWith('round:42');
  });

  it('joins "round:<id>" when an active round with a string id is set', async () => {
    await setActiveRound({ id: 'round-abc' } as Round);

    render(<ChatSidebar />);

    expect(socketService.joinChat).toHaveBeenCalledWith('round:round-abc');
  });

  it('leaves the previous channel and rejoins when active round changes', async () => {
    await setActiveRound({ id: 'r1' } as Round);
    render(<ChatSidebar />);
    expect(socketService.joinChat).toHaveBeenCalledWith('round:r1');

    await setActiveRound({ id: 'r2' } as Round);

    expect(socketService.leaveChat).toHaveBeenCalledWith('round:r1');
    expect(socketService.joinChat).toHaveBeenCalledWith('round:r2');
  });

  it('falls back to "general" when the active round is cleared', async () => {
    await setActiveRound({ id: 'r1' } as Round);
    render(<ChatSidebar />);
    expect(socketService.joinChat).toHaveBeenCalledWith('round:r1');

    await setActiveRound(null);

    expect(socketService.leaveChat).toHaveBeenCalledWith('round:r1');
    expect(socketService.joinChat).toHaveBeenCalledWith('general');
  });

  it('leaves the current channel on unmount', async () => {
    await setActiveRound({ id: 'gone' } as Round);
    const { unmount } = render(<ChatSidebar />);
    expect(socketService.joinChat).toHaveBeenCalledWith('round:gone');

    unmount();

    expect(socketService.leaveChat).toHaveBeenCalledWith('round:gone');
  });

  it('still renders the chat input UI while the channel subscription effect runs', () => {
    render(<ChatSidebar />);

    // Sanity check that the UI is fully mounted — the message input is what
    // we primarily care about because it depends on the same effect chain we
    // are testing.
    expect(screen.getByLabelText('Message input')).toBeInTheDocument();
  });
});

describe('ChatSidebar — offline guard and character limit', () => {
  afterEach(() => {
    vi.mocked(useConnectionStatus).mockReturnValue({
      status: 'connected',
      isConnected: true,
      isConnecting: false,
      isReconnecting: false,
      isDisconnected: false,
    });
  });

  it('shows a clear offline indicator and disables input/send when disconnected', () => {
    vi.mocked(useConnectionStatus).mockReturnValue({
      status: 'disconnected',
      isConnected: false,
      isConnecting: false,
      isReconnecting: false,
      isDisconnected: true,
    });

    render(<ChatSidebar />);

    expect(screen.getByText(/chat is offline/i)).toBeInTheDocument();
    expect(screen.getByLabelText('Message input')).toBeDisabled();
    expect(screen.getByLabelText('Send message')).toBeDisabled();
  });

  it('does not show the offline indicator while connected', () => {
    render(<ChatSidebar />);
    expect(screen.queryByText(/chat is offline/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText('Message input')).not.toBeDisabled();
  });

  it('disables send and shows a warning once the message exceeds the character limit', () => {
    render(<ChatSidebar />);

    const textarea = screen.getByLabelText('Message input');
    const tooLong = 'a'.repeat(501);
    fireEvent.change(textarea, { target: { value: tooLong } });

    expect(screen.getByText(/message too long/i)).toBeInTheDocument();
    expect(screen.getByLabelText('Send message')).toBeDisabled();
  });

  it('keeps send enabled at exactly the character limit', () => {
    render(<ChatSidebar />);

    const textarea = screen.getByLabelText('Message input');
    fireEvent.change(textarea, { target: { value: 'a'.repeat(500) } });

    expect(screen.queryByText(/message too long/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText('Send message')).not.toBeDisabled();
  });
});

describe('ChatSidebar — mobile sheet focus order', () => {
  it('moves focus into the sheet when opened on mobile', async () => {
    render(<ChatSidebar />);

    const toggle = screen.getByLabelText('Toggle chat sidebar');
    fireEvent.click(toggle);

    await waitFor(() => {
      expect(document.activeElement).toBe(screen.getByLabelText('Message input'));
    });
  });

  it('restores focus to the toggle button when closed via Escape', async () => {
    render(<ChatSidebar />);

    const toggle = screen.getByLabelText('Toggle chat sidebar');
    fireEvent.click(toggle);

    await waitFor(() => {
      expect(document.activeElement).toBe(screen.getByLabelText('Message input'));
    });

    fireEvent.keyDown(document, { key: 'Escape' });

    await waitFor(() => {
      expect(document.activeElement).toBe(toggle);
    });
  });

  it('restores focus to the toggle button when closed via overlay click', async () => {
    const { container } = render(<ChatSidebar />);

    const toggle = screen.getByLabelText('Toggle chat sidebar');
    fireEvent.click(toggle);

    await waitFor(() => {
      expect(document.activeElement).toBe(screen.getByLabelText('Message input'));
    });

    // Mobile overlay has aria-hidden="true"
    const overlay = container.querySelector('.fixed.inset-0.bg-black\\/60');
    expect(overlay).toBeInTheDocument();
    fireEvent.click(overlay!);

    await waitFor(() => {
      expect(document.activeElement).toBe(toggle);
    });
  });

  it('marks the sheet as a modal dialog only while open on mobile', () => {
    render(<ChatSidebar />);

    const toggle = screen.getByLabelText('Toggle chat sidebar');
    expect(screen.getByLabelText('Live chat')).not.toHaveAttribute('aria-modal', 'true');

    fireEvent.click(toggle);

    expect(screen.getByLabelText('Live chat')).toHaveAttribute('aria-modal', 'true');
  });
});

describe('ChatSidebar — empty-state illustration (#446)', () => {
  afterEach(() => {
    vi.mocked(useConnectionStatus).mockReturnValue({
      status: 'connected',
      isConnected: true,
      isConnecting: false,
      isReconnecting: false,
      isDisconnected: false,
    });
  });

  it('shows a non-emoji SVG illustration (not just the plain message icon) when offline with no messages', () => {
    vi.mocked(useConnectionStatus).mockReturnValue({
      status: 'disconnected',
      isConnected: false,
      isConnecting: false,
      isReconnecting: false,
      isDisconnected: true,
    });

    render(<ChatSidebar />);

    const messagesRegion = screen.getByLabelText('Message input').closest('aside')!;
    const svgs = messagesRegion.querySelectorAll('svg[aria-hidden="true"]');
    // At least one aria-hidden decorative SVG illustration is present (not text/emoji).
    expect(svgs.length).toBeGreaterThan(0);
    expect(screen.getByText(/no connection/i)).toBeInTheDocument();
    expect(screen.getByText(/reconnect to see and send messages/i)).toBeInTheDocument();
  });

  it('shows the plain empty-state copy (not the offline illustration) when connected with no messages', () => {
    render(<ChatSidebar />);

    expect(screen.getByText(/no messages yet/i)).toBeInTheDocument();
    expect(screen.queryByText(/no connection/i)).not.toBeInTheDocument();
  });

  it('never renders an emoji character as the empty-state icon', () => {
    vi.mocked(useConnectionStatus).mockReturnValue({
      status: 'disconnected',
      isConnected: false,
      isConnecting: false,
      isReconnecting: false,
      isDisconnected: true,
    });

    render(<ChatSidebar />);

    const emptyStateTitle = screen.getByText(/no connection/i);
    const emojiPattern = /\p{Extended_Pictographic}/u;
    expect(emojiPattern.test(emptyStateTitle.parentElement?.textContent ?? '')).toBe(false);
  });
});

describe('ChatSidebar — virtualized message history (#1146)', () => {
  const connectedStatus = {
    status: 'connected' as const,
    isConnected: true,
    isConnecting: false,
    isReconnecting: false,
    isDisconnected: false,
  };

  let chatListener:
    | ((msg: { id: string; username: string; content: string; createdAt: string }) => void)
    | undefined;

  beforeEach(() => {
    chatListener = undefined;
    useVirtualizerMock.mockReset();
    mockVirtualizerAllRows();
    scrollToIndex.mockClear();
    vi.mocked(useConnectionStatus).mockReturnValue(connectedStatus);
    (
      socketService.onChatMessage as ReturnType<typeof vi.fn>
    ).mockImplementation((cb: typeof chatListener) => {
      chatListener = cb;
      return () => {};
    });
  });

  afterEach(() => {
    vi.mocked(useConnectionStatus).mockReturnValue(connectedStatus);
  });

  it('hands the full history to the virtualizer while mounting only a window of rows', async () => {
    seedHistory(1000);
    mockVirtualizerWindow(12);

    render(<ChatSidebar />);

    await waitFor(() => expect(screen.getAllByTestId('chat-message')).toHaveLength(12));

    // The whole history is virtualised...
    const counts = useVirtualizerMock.mock.calls.map(
      (call) => (call[0] as { count: number }).count,
    );
    expect(counts).toContain(1000);

    // ...but the DOM only holds the trailing window, not all 1000 rows.
    expect(screen.getAllByTestId('chat-message').length).toBeLessThan(1000);
  });

  it('sticks to the bottom when sending a message (new send scrolls into view)', async () => {
    seedHistory(3);

    render(<ChatSidebar />);
    await waitFor(() => expect(screen.getAllByTestId('chat-message')).toHaveLength(3));

    scrollToIndex.mockClear();

    const textarea = screen.getByLabelText('Message input') as HTMLTextAreaElement;
    fireEvent.change(textarea, { target: { value: 'hello world' } });
    fireEvent.click(screen.getByLabelText('Send message'));

    expect(socketService.sendChat).toHaveBeenCalledWith({ content: 'hello world' });
    expect(textarea.value).toBe('');

    // The server echoes the sent message back over the socket.
    await act(async () => {
      chatListener?.({
        id: 'm-new',
        username: 'me',
        content: 'hello world',
        createdAt: new Date().toISOString(),
      });
    });

    await waitFor(() => expect(screen.getAllByTestId('chat-message')).toHaveLength(4));

    // The newest message (index 3 of 4) is scrolled into view.
    expect(scrollToIndex).toHaveBeenCalledWith(3, { align: 'end' });
  });

  it('keeps the virtualized history visible while offline and blocks sending', async () => {
    seedHistory(3);
    vi.mocked(useConnectionStatus).mockReturnValue({
      status: 'disconnected',
      isConnected: false,
      isConnecting: false,
      isReconnecting: false,
      isDisconnected: true,
    });

    render(<ChatSidebar />);

    await waitFor(() => expect(screen.getAllByTestId('chat-message')).toHaveLength(3));

    expect(screen.getByText(/chat is offline/i)).toBeInTheDocument();
    expect(screen.getByLabelText('Message input')).toBeDisabled();

    fireEvent.click(screen.getByLabelText('Send message'));

    expect(socketService.sendChat).not.toHaveBeenCalled();
  });
});
