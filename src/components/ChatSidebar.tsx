import { useState, useRef, useEffect } from "react";
import { MessageCircle, WifiOff } from "lucide-react";
import { measureElement as defaultMeasureElement, useVirtualizer } from "@tanstack/react-virtual";
import { socketService } from "../lib/socket";
import { useConnectionStatus } from "../hooks/useConnectionStatus";
import { useFocusTrap } from "../hooks/useFocusTrap";
import { useRoundStore, selectActiveChatChannelId } from "../store/useRoundStore";
import { formatRelativeTime } from "../lib/utils";
import EmptyState from "./EmptyState";
import { ChatOfflineIllustration } from "./icons/StellarIllustrations";
import { MODAL_OVERLAY, TRANSFORM_TRANSITION } from "../utils/motion";

const MAX_MESSAGE_LENGTH = 500;
// Virtualized list tuning (issue #1146). Heights are estimates until
// measureElement reports the real rendered card height.
const MESSAGE_ESTIMATE_HEIGHT = 84;
const CHAT_OVERSCAN = 6;
const CHAT_NEAR_BOTTOM_THRESHOLD = 100;
const CHAT_INITIAL_RECT = { width: 320, height: 480 };
const MESSAGE_GAP_PX = 12;

interface ApiMessageResponse {
  messages?: ApiMessage[];
}

interface Message {
  id: string;
  username: string;
  avatar?: string;
  content: string;
  timestamp: Date;
}

interface ApiMessage {
  id: string;
  username: string;
  avatar?: string;
  content: string;
  createdAt: string;
}

function mapApiMessage(msg: ApiMessage): Message {
  return {
    id: msg.id,
    username: msg.username,
    avatar: msg.avatar,
    content: msg.content,
    timestamp: new Date(msg.createdAt),
  };
}

function getInitials(username: string): string {
  return username.slice(0, 2).toUpperCase();
}

// Chat Icon Component
function ChatIcon() {
  return (
    <svg
      className="w-8 h-8 text-[#2C4BFD]"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M28 16C28 22.6274 22.6274 28 16 28C14.1468 28 12.3951 27.5751 10.8325 26.8207L4 28L5.17929 21.1675C4.42487 19.6049 4 17.8532 4 16C4 9.37258 9.37258 4 16 4C22.6274 4 28 9.37258 28 16Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 14H22"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M10 18H18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

// Send Icon Component
function SendIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-[18px] h-[18px] text-white"
    >
      <path
        d="M22 2L11 13"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22 2L15 22L11 13L2 9L22 2Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface ChatSidebarProps {
  /** When true, sidebar starts below news ribbon; when false, below header only */
  showNewsRibbon?: boolean;
}

export function ChatSidebar({ showNewsRibbon = true }: ChatSidebarProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [onlineCount] = useState(16);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);
  // Stick-to-bottom state: starts pinned so the first history page opens at
  // the newest message, and stays pinned while the reader is near the bottom.
  const isNearBottomRef = useRef(true);
  const forceScrollRef = useRef(false);
  const { isConnected } = useConnectionStatus();
  // Round-scoped chat channel: derived from the active round so users in
  // round #42 only see round #42 messages. Falls back to CHAT_CHANNEL_FALLBACK
  // when there is no active round (issue #185).
  const channelId = useRoundStore(selectActiveChatChannelId);

  // Only the visible slice of messages is mounted, so long channels keep a
  // small DOM and smooth scrolling/focus behavior (issue #1146).
  // eslint-disable-next-line react-hooks/incompatible-library -- useVirtualizer intentionally returns functions; React Compiler memoization skip is expected
  const messageVirtualizer = useVirtualizer({
    count: messages.length,
    getScrollElement: () => messagesContainerRef.current,
    estimateSize: () => MESSAGE_ESTIMATE_HEIGHT,
    overscan: CHAT_OVERSCAN,
    getItemKey: (index) => messages[index]?.id ?? index,
    initialRect: CHAT_INITIAL_RECT,
    initialOffset: 0,
    // Fall back to the estimate when layout is unavailable (e.g. jsdom tests
    // before styles apply) so rows never collapse to zero height.
    measureElement: (element, entry, instance) => {
      const measured = defaultMeasureElement(element, entry, instance);
      return measured > 0 ? measured : MESSAGE_ESTIMATE_HEIGHT;
    },
  });

  useEffect(() => {
    if (messages.length === 0) return;
    const force = forceScrollRef.current;
    forceScrollRef.current = false;
    // Force on send / initial history load; otherwise keep the reader's place
    // unless they were already within 100px of the bottom.
    if (!force && !isNearBottomRef.current) return;
    messageVirtualizer.scrollToEnd({ behavior: force ? "smooth" : "auto" });
  }, [messages, messageVirtualizer]);

  const handleMessagesScroll = () => {
    const el = messagesContainerRef.current;
    if (!el) return;
    isNearBottomRef.current =
      el.scrollHeight - el.scrollTop - el.clientHeight < CHAT_NEAR_BOTTOM_THRESHOLD;
  };

  // Adjust textarea height automatically
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [inputValue]);

  // Handle body scroll lock for the mobile sheet. Escape and Tab handling
  // are delegated to useFocusTrap below, matching the Navbar drawer pattern.
  useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileOpen]);

  useFocusTrap(sidebarRef, {
    active: isMobileOpen,
    onEscape: () => setIsMobileOpen(false),
    initialFocusRef: textareaRef,
    restoreFocusRef: mobileToggleRef,
  });

  // Load chat history from REST on mount
  useEffect(() => {
    let cancelled = false;

    fetch(`/api/chat/history`)
      .then((res) => res.json())
      .then((data: ApiMessage[] | ApiMessageResponse) => {
        if (!cancelled) {
          const history = Array.isArray(data)
            ? data
            : Array.isArray(data?.messages)
              ? data.messages
              : [];
          setMessages(history.map(mapApiMessage));
        }
      })
      .catch((err: unknown) =>
        console.error("[ChatSidebar] Failed to load history:", err),
      );

    return () => {
      cancelled = true;
    };
  }, []);

  // Listen for incoming chat:message events via socket and stay subscribed
  // to the channel for the active round. When the active round changes, the
  // cleanup function leaves the previous channel and the next effect run
  // joins the new one (issue #185).
  useEffect(() => {
    // Ensure socket is connected
    socketService.connect();

    const unsubscribe = socketService.onChatMessage((data: ApiMessage) => {
      setMessages((prev) => {
        // De-duplicate: server echoes our own sends back through chat:message
        if (prev.some((m) => m.id === data.id)) return prev;
        return [...prev, mapApiMessage(data)];
      });
    });

    // Join this round's chat channel (or the fallback "general" channel
    // when no active round is available).
    socketService.joinChat(channelId);

    return () => {
      unsubscribe();
      socketService.leaveChat(channelId);
    };
  }, [channelId]);

  const handleSendMessage = () => {
    if (!inputValue.trim() || !isConnected || inputValue.length > MAX_MESSAGE_LENGTH) return;

    // Emit chat:send to the server instead of pushing to local state.
    // The server will broadcast chat:message back to all clients in the
    // channel (including the sender), which the listener above will handle.
    socketService.sendChat({ content: inputValue.trim() });

    setInputValue("");

    // Pin to the bottom immediately and again when the echoed message lands,
    // so the sender always sees their new message (issue #1146).
    isNearBottomRef.current = true;
    forceScrollRef.current = true;
    messageVirtualizer.scrollToEnd({ behavior: "smooth" });
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const toggleMobile = () => {
    setIsMobileOpen((prev) => !prev);
  };

  return (
    <>
      {/* Mobile Overlay */}
      <div
        className={`md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-50 ${MODAL_OVERLAY} ${isMobileOpen ? "opacity-100 block" : "opacity-0 hidden"}`}
        onClick={() => setIsMobileOpen(false)}
        aria-hidden="true"
      />

      {/* Mobile Toggle Button */}
      <button
        ref={mobileToggleRef}
        className={`md:hidden fixed right-4 bottom-24 w-14 h-14 btn-primary border-none rounded-full flex items-center justify-center cursor-pointer z-70 ${TRANSFORM_TRANSITION} hover:scale-105`}
        onClick={toggleMobile}
        aria-label="Toggle chat sidebar"
        aria-expanded={isMobileOpen}
      >
        <svg
          className="w-7 h-7 text-white"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M28 16C28 22.6274 22.6274 28 16 28C14.1468 28 12.3951 27.5751 10.8325 26.8207L4 28L5.17929 21.1675C4.42487 19.6049 4 17.8532 4 16C4 9.37258 9.37258 4 16 4C22.6274 4 28 9.37258 28 16Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M10 14H22"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M10 18H18"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {/* Sidebar / Bottom Sheet */}
      <aside
        ref={sidebarRef}
        role={isMobileOpen ? "dialog" : "complementary"}
        aria-modal={isMobileOpen ? "true" : undefined}
        aria-label="Live chat"
        className={`chat-sidebar fixed flex flex-col z-60 border-r ${TRANSFORM_TRANSITION}
        bg-[#0A0F1A] border-t border-b border-glass/20 rounded-none
        
        /* Desktop: Side Drawer */
        md:left-0 md:w-80 md:translate-x-0 md:transition-none
        ${showNewsRibbon ? "md:top-[128px] lg:md:top-[176px] md:h-[calc(100vh-128px)] lg:md:h-[calc(100vh-176px)]" : "md:top-[80px] lg:md:top-[112px] md:h-[calc(100vh-80px)] lg:md:h-[calc(100vh-112px)]"}
        
        /* Mobile: Bottom Sheet */
        left-0 bottom-0 w-full h-[80dvh] rounded-t-2xl shadow-2xl md:rounded-none md:shadow-none
        ${isMobileOpen ? "translate-y-0 ease-out" : "translate-y-full ease-in md:translate-y-0 md:translate-x-0"}`}
      >
        {/* Header */}
        <header className="flex items-center justify-between p-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <ChatIcon />
            <h2 className="font-['DM_Sans'] font-semibold text-xl text-white">
              Live Chat
            </h2>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-white">
            <span className="status-dot status-dot-live" />
            <span className="font-['DM_Sans'] font-semibold text-sm">
              {onlineCount}
            </span>
          </div>
        </header>

        {/* Messages */}
        <div
          ref={messagesContainerRef}
          onScroll={handleMessagesScroll}
          data-testid="chat-messages"
          className="flex-1 overflow-y-auto px-2.5 flex flex-col gap-3 glass-card mx-2.5 mt-2.5 p-3.5 rounded-xl border-glass overscroll-contain"
        >
          {messages.length === 0 && (
            <EmptyState
              icon={
                isConnected ? (
                  <MessageCircle className="h-10 w-10 text-xelma-blue" />
                ) : (
                  <ChatOfflineIllustration size={80} />
                )
              }
              title={isConnected ? "No messages yet" : "No connection"}
              description={
                isConnected
                  ? "Be the first to say something in the chat."
                  : "Reconnect to see and send messages."
              }
              className="min-h-[160px] border-none bg-transparent backdrop-blur-none"
            />
          )}
          {messages.length > 0 && (
            <div
              data-testid="chat-virtual-list"
              style={{
                height: `${messageVirtualizer.getTotalSize()}px`,
                width: "100%",
                position: "relative",
                flex: "none",
              }}
            >
              {messageVirtualizer.getVirtualItems().map((virtualRow) => {
                const message = messages[virtualRow.index];
                if (!message) return null;

                return (
                  <div
                    key={message.id}
                    data-index={virtualRow.index}
                    data-testid="chat-message"
                    ref={messageVirtualizer.measureElement}
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      width: "100%",
                      transform: `translateY(${virtualRow.start}px)`,
                      paddingBottom: `${MESSAGE_GAP_PX}px`,
                    }}
                  >
                    <div className="flex items-start gap-2.5 p-2.5 bg-white/5 border border-white/5 rounded-xl text-gray-200">
                      <div className="w-9 h-9 rounded-full bg-linear-to-br from-[#E0E7FF] to-[#2C4BFD] shrink-0 flex items-center justify-center text-white font-semibold text-sm">
                        {getInitials(message.username)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-['DM_Sans'] font-semibold text-sm text-white">
                            {message.username}
                          </span>
                          <span className="font-['DM_Sans'] font-normal text-xs text-gray-400">
                            {formatRelativeTime(message.timestamp)}
                          </span>
                        </div>
                        <p className="font-['DM_Sans'] font-normal text-sm text-gray-300 text-wrap wrap-break-word">
                          {message.content}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] glass-card border-t border-x-0 border-b-0 rounded-none shrink-0 border-glass">
          {!isConnected && (
            <div
              className="mb-2 flex items-center justify-center gap-1.5 text-xs text-red-400"
              role="status"
            >
              <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
              Chat is offline - messages cannot be sent
            </div>
          )}
          <div className="flex items-end gap-2 p-2 bg-white/5 border border-white/10 rounded-xl">
            <textarea
              ref={textareaRef}
              rows={1}
              maxLength={MAX_MESSAGE_LENGTH}
              className={`flex-1 border-none bg-transparent outline-none font-['DM_Sans'] text-sm text-white placeholder-gray-500 resize-none overflow-y-auto py-2 min-h-[36px] max-h-[120px] ${
                !isConnected ? 'opacity-50' : ''
              }`}
              placeholder={isConnected ? "Type a message..." : "Chat offline..."}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyPress}
              disabled={!isConnected}
              aria-label="Message input"
            />
            <button
              className={`btn-primary flex items-center justify-center min-w-[36px] w-9 h-9 p-0 rounded-lg shrink-0 ${
                !isConnected || inputValue.length > MAX_MESSAGE_LENGTH ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              disabled={!isConnected || inputValue.length > MAX_MESSAGE_LENGTH}
              onClick={handleSendMessage}
              aria-label="Send message"
            >
              <SendIcon />
            </button>
          </div>
          <div className="flex items-center justify-between mt-1.5 px-1">
            {inputValue.length > MAX_MESSAGE_LENGTH && (
              <span className="text-xs text-red-400">
                Message too long (max {MAX_MESSAGE_LENGTH} characters)
              </span>
            )}
            <span className={`text-xs ml-auto ${
              inputValue.length > MAX_MESSAGE_LENGTH ? 'text-red-400' : 'text-gray-400'
            }`}>
              {inputValue.length}/{MAX_MESSAGE_LENGTH}
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}