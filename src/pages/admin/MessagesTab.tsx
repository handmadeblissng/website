import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BellOff,
  Check,
  CheckCheck,
  ClipboardList,
  MessageCircle,
  Pin,
  PinOff,
  Search,
  Sparkles,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ChatMessage, Order, User } from '../../types';
import { ChatConversationView } from '../../components/chat/ChatConversationView';
import {
  formatConversationTimestamp,
  playChatChime,
} from '../../utils/chat';

type ConversationFilter = 'all' | 'unread' | 'pinned';

interface MessagesTabProps {
  onJumpToOrder: (orderId: string) => void;
}

interface ConversationRow {
  user: User;
  messages: ChatMessage[];
  lastMessage?: ChatMessage;
  unreadCount: number;
  pinned: boolean;
  muted: boolean;
  orders: Order[];
}

export const MessagesTab: React.FC<MessagesTabProps> = ({ onJumpToOrder }) => {
  const {
    users,
    allOrders,
    chatMessages,
    chatMeta,
    chatTyping,
    adminUnreadChatCount,
    adminChatTarget,
    clearAdminChatTarget,
    sendChatMessage,
    toggleMessageReaction,
    deleteChatMessage,
    markConversationRead,
    setTypingStatus,
    togglePinConversation,
    toggleMuteConversation,
    loadDemoData,
    hasSampleData,
  } = useStore();

  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [draftOrderId, setDraftOrderId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<ConversationFilter>('all');
  const [inChatSearchOpen, setInChatSearchOpen] = useState(false);
  const [nowTs, setNowTs] = useState(() => Date.now());
  const prevUnreadRef = useRef(adminUnreadChatCount);

  // Live tick to expire stale typing indicators
  useEffect(() => {
    const id = window.setInterval(() => setNowTs(Date.now()), 1500);
    return () => window.clearInterval(id);
  }, []);

  // Subtle chime when a new customer message arrives
  useEffect(() => {
    if (adminUnreadChatCount > prevUnreadRef.current) {
      const selectedUnread = selectedUserId
        ? chatMessages.some(
            (m) =>
              m.userId === selectedUserId &&
              m.sender === 'user' &&
              !m.readAt &&
              !m.deleted
          )
        : false;
      const muted = selectedUserId ? Boolean(chatMeta[selectedUserId]?.muted) : false;
      if (!selectedUnread && !muted) {
        playChatChime();
      }
    }
    prevUnreadRef.current = adminUnreadChatCount;
  }, [adminUnreadChatCount, selectedUserId, chatMessages, chatMeta]);

  // Honor navigation targets from Customers/Orders tabs
  useEffect(() => {
    if (!adminChatTarget) return;
    setSelectedUserId(adminChatTarget.userId);
    if (adminChatTarget.orderId) setDraftOrderId(adminChatTarget.orderId);
    setInChatSearchOpen(false);
    clearAdminChatTarget();
  }, [adminChatTarget, clearAdminChatTarget]);

  // Build conversations list covering all users who have chatted + all registered customers
  const allRows = useMemo<ConversationRow[]>(() => {
    const userMap = new Map<string, User>(users.map((u) => [u.id, u]));

    // Ensure orphan userIds from chatMessages still appear gracefully
    const ids = new Set<string>(users.map((u) => u.id));
    chatMessages.forEach((m) => ids.add(m.userId));

    const rows: ConversationRow[] = [];
    ids.forEach((uid) => {
      const user: User =
        userMap.get(uid) ?? {
          id: uid,
          fullName: 'Customer',
          email: '',
          phone: '',
          passwordHash: '',
          createdAt: new Date().toISOString(),
        };
      const msgs = chatMessages.filter((m) => m.userId === uid);
      const orders = allOrders.filter(
        (o) =>
          o.userId === uid ||
          (user.email && o.contactEmail.toLowerCase() === user.email.toLowerCase())
      );
      const unreadCount = msgs.filter(
        (m) => m.sender === 'user' && !m.readAt && !m.deleted
      ).length;
      const meta = chatMeta[uid];
      rows.push({
        user,
        messages: msgs,
        lastMessage: msgs[msgs.length - 1],
        unreadCount,
        pinned: Boolean(meta?.pinned),
        muted: Boolean(meta?.muted),
        orders,
      });
    });

    return rows.sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      const aTime = a.lastMessage ? new Date(a.lastMessage.createdAt).getTime() : 0;
      const bTime = b.lastMessage ? new Date(b.lastMessage.createdAt).getTime() : 0;
      if (aTime !== bTime) return bTime - aTime;
      return a.user.fullName.localeCompare(b.user.fullName);
    });
  }, [users, allOrders, chatMessages, chatMeta]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allRows.filter((row) => {
      if (filter === 'unread' && row.unreadCount === 0) return false;
      if (filter === 'pinned' && !row.pinned) return false;
      if (!q) return true;
      return (
        row.user.fullName.toLowerCase().includes(q) ||
        row.user.email.toLowerCase().includes(q) ||
        row.user.phone.toLowerCase().includes(q) ||
        (row.lastMessage?.text.toLowerCase().includes(q) ?? false) ||
        row.orders.some((o) => o.id.toLowerCase().includes(q))
      );
    });
  }, [allRows, filter, search]);

  const activeChatsCount = useMemo(
    () => allRows.filter((r) => r.messages.length > 0).length,
    [allRows]
  );

  // Auto-mark selected conversation as read whenever opened or new user messages arrive
  useEffect(() => {
    if (!selectedUserId) return;
    const hasUnread = chatMessages.some(
      (m) => m.userId === selectedUserId && m.sender === 'user' && !m.readAt
    );
    if (hasUnread) {
      markConversationRead(selectedUserId, 'admin');
    }
  }, [selectedUserId, chatMessages, markConversationRead]);

  const selectedRow = useMemo(
    () => allRows.find((r) => r.user.id === selectedUserId) ?? null,
    [allRows, selectedUserId]
  );

  const isSelectedTyping = useMemo(() => {
    if (!selectedUserId) return false;
    const ts = chatTyping[selectedUserId]?.user;
    return typeof ts === 'number' && nowTs - ts < 5000;
  }, [chatTyping, selectedUserId, nowTs]);

  const getPreviewText = (row: ConversationRow) => {
    const ts = chatTyping[row.user.id]?.user;
    if (typeof ts === 'number' && nowTs - ts < 5000) {
      return <span className="italic font-semibold text-emerald-700">typing...</span>;
    }
    const last = row.lastMessage;
    if (!last) {
      return (
        <span className="italic opacity-70">
          {row.orders.length > 0
            ? `${row.orders.length} order${row.orders.length > 1 ? 's' : ''} • Tap to start chat`
            : 'No messages yet'}
        </span>
      );
    }
    if (last.deleted) {
      return <span className="italic opacity-70">Message deleted</span>;
    }
    return (
      <span className="inline-flex min-w-0 items-center gap-1">
        {last.sender === 'admin' &&
          (last.readAt ? (
            <CheckCheck className="h-3.5 w-3.5 shrink-0 text-sky-500" />
          ) : (
            <Check className="h-3.5 w-3.5 shrink-0 text-[#6d2932]/65" />
          ))}
        <span className="truncate">
          {last.text ||
            (last.attachment
              ? '📷 Photo'
              : last.orderId
              ? `Order ${last.orderId}`
              : '')}
        </span>
      </span>
    );
  };

  return (
    <div className="overflow-hidden rounded-2xl sm:rounded-3xl border border-[#c7b7a3] bg-[#f3e8d8] shadow-lg">
      <div className="flex h-[calc(100dvh-195px)] min-h-[460px] sm:h-[calc(100vh-220px)] sm:min-h-[540px] max-h-[760px]">
        {/* Left Pane: Conversation List */}
        <aside
          className={`flex w-full flex-col border-r border-[#c7b7a3] bg-[#f8f1e6] md:w-80 lg:w-96 shrink-0 ${
            selectedRow ? 'hidden md:flex' : 'flex'
          }`}
        >
          {/* List Header */}
          <div className="border-b border-[#c7b7a3]/80 bg-[#f3e8d8] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="font-display text-2xl font-semibold text-[#561c24] leading-none">
                Chats
              </p>
              <span className="rounded-full bg-[#561c24]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#561c24]">
                {activeChatsCount} active
                {adminUnreadChatCount > 0 ? ` · ${adminUnreadChatCount} unread` : ''}
              </span>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6d2932]/65" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer, order ID, text..."
                className="w-full rounded-full border border-[#c7b7a3] bg-[#E8d8c4]/55 py-2 pl-9 pr-8 text-base sm:text-xs text-[#561c24] outline-none transition focus:border-[#561c24] focus:bg-white"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear chat search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6d2932]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Filter Chips */}
            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'unread', label: `Unread (${allRows.filter((r) => r.unreadCount > 0).length})` },
                  { id: 'pinned', label: 'Pinned' },
                ] as const
              ).map((chip) => {
                const active = filter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setFilter(chip.id)}
                    className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] transition ${
                      active
                        ? 'bg-[#561c24] text-[#E8d8c4]'
                        : 'border border-[#c7b7a3] bg-[#f8f1e6] text-[#6d2932] hover:border-[#561c24]'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rows */}
          <div className="chat-scroll flex-1 overflow-y-auto divide-y divide-[#c7b7a3]/45">
            {filteredRows.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center px-6 py-12 text-center">
                <MessageCircle className="h-9 w-9 text-[#6d2932]/45" />
                <p className="mt-3 font-display text-xl font-semibold text-[#561c24]">
                  {allRows.length === 0 ? 'No customers yet' : 'No matching chats'}
                </p>
                <p className="mt-1 text-xs text-[#6d2932]">
                  {allRows.length === 0
                    ? 'When customers sign up or message you, conversations will appear here.'
                    : 'Try clearing your search or switching filters.'}
                </p>
                {!hasSampleData && allRows.length === 0 && (
                  <button
                    type="button"
                    onClick={loadDemoData}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#561c24] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E8d8c4] hover:bg-[#6d2932]"
                  >
                    <Sparkles className="h-3.5 w-3.5" /> Load Demo Chats
                  </button>
                )}
              </div>
            ) : (
              filteredRows.map((row) => {
                const isSelected = row.user.id === selectedUserId;
                return (
                  <button
                    key={row.user.id}
                    type="button"
                    onClick={() => {
                      setSelectedUserId(row.user.id);
                      setInChatSearchOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 px-4 py-3 text-left transition ${
                      isSelected
                        ? 'bg-[#E8d8c4] border-l-4 border-l-[#561c24]'
                        : 'hover:bg-[#f3e8d8]'
                    }`}
                  >
                    <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#561c24] font-display text-lg font-semibold text-[#E8d8c4]">
                      {row.user.fullName.charAt(0).toUpperCase()}
                      {row.messages.length > 0 && (
                        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#f8f1e6] bg-emerald-500" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-[#561c24]">
                          {row.user.fullName}
                        </p>
                        <span
                          className={`shrink-0 text-[10px] ${
                            row.unreadCount > 0
                              ? 'font-bold text-[#561c24]'
                              : 'text-[#6d2932]/75'
                          }`}
                        >
                          {row.lastMessage
                            ? formatConversationTimestamp(row.lastMessage.createdAt)
                            : ''}
                        </span>
                      </div>

                      <div className="mt-0.5 flex items-center justify-between gap-2">
                        <div className="min-w-0 truncate text-xs text-[#6d2932]">
                          {getPreviewText(row)}
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          {row.muted && (
                            <BellOff className="h-3 w-3 text-[#6d2932]/55" />
                          )}
                          {row.pinned && <Pin className="h-3 w-3 text-[#6d2932]" />}
                          {row.unreadCount > 0 && (
                            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#561c24] px-1.5 font-mono text-[10px] font-bold text-[#E8d8c4]">
                              {row.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Pane: Active WhatsApp Thread */}
        <section
          className={`flex min-w-0 flex-1 flex-col ${
            selectedRow ? 'flex' : 'hidden md:flex'
          }`}
        >
          {!selectedRow ? (
            <div className="chat-wallpaper flex flex-1 flex-col items-center justify-center p-8 text-center">
              <div className="max-w-sm rounded-3xl border border-[#c7b7a3] bg-[#f8f1e6]/95 p-8 shadow-md">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#561c24] text-[#E8d8c4] shadow-md">
                  <MessageCircle className="h-8 w-8" />
                </div>
                <h3 className="mt-4 font-display text-3xl font-semibold text-[#561c24]">
                  Studio WhatsApp Inbox
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#6d2932]">
                  Select a customer on the left to reply in real time, share quick
                  templates, tag custom orders, and send reference photos.
                </p>
                <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#c7b7a3] bg-[#f3e8d8] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6d2932]">
                  Live cross-tab sync enabled
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Active Chat Header */}
              <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#c7b7a3]/80 bg-[#561c24] px-4 py-3 text-[#E8d8c4] linen-texture linen-texture-dark">
                <div className="flex min-w-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedUserId(null)}
                    aria-label="Back to conversations"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#E8d8c4] hover:bg-[#6d2932] md:hidden"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#c7b7a3]/45 bg-[#6d2932] font-display text-lg font-semibold text-[#E8d8c4]">
                    {selectedRow.user.fullName.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-display text-xl font-semibold leading-tight">
                        {selectedRow.user.fullName}
                      </p>
                      {selectedRow.orders.length > 0 && (
                        <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[#E8d8c4]/18 px-2 py-0.5 text-[10px] font-medium text-[#E8d8c4]">
                          <ClipboardList className="h-2.5 w-2.5" />
                          {selectedRow.orders.length} order
                          {selectedRow.orders.length > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-[11px] text-[#c7b7a3]">
                      {isSelectedTyping ? (
                        <span className="font-semibold text-emerald-300">typing...</span>
                      ) : selectedRow.user.phone || selectedRow.user.email ? (
                        <span>
                          {selectedRow.user.phone}
                          {selectedRow.user.phone && selectedRow.user.email ? ' • ' : ''}
                          {selectedRow.user.email}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <UserIcon className="h-3 w-3" /> Registered customer
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {selectedRow.orders[0] && (
                    <button
                      type="button"
                      onClick={() => onJumpToOrder(selectedRow.orders[0].id)}
                      className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#c7b7a3]/40 bg-[#6d2932]/70 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#E8d8c4] transition hover:bg-[#6d2932]"
                    >
                      <ClipboardList className="h-3 w-3" /> Latest Order
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setInChatSearchOpen((v) => !v)}
                    title="Search messages"
                    aria-label="Search messages in conversation"
                    className={`rounded-full p-2 transition ${
                      inChatSearchOpen
                        ? 'bg-[#E8d8c4] text-[#561c24]'
                        : 'text-[#c7b7a3] hover:bg-[#6d2932] hover:text-[#E8d8c4]'
                    }`}
                  >
                    <Search className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => togglePinConversation(selectedRow.user.id)}
                    title={selectedRow.pinned ? 'Unpin chat' : 'Pin chat'}
                    aria-label={selectedRow.pinned ? 'Unpin chat' : 'Pin chat'}
                    className="rounded-full p-2 text-[#c7b7a3] transition hover:bg-[#6d2932] hover:text-[#E8d8c4]"
                  >
                    {selectedRow.pinned ? (
                      <PinOff className="h-4 w-4" />
                    ) : (
                      <Pin className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleMuteConversation(selectedRow.user.id)}
                    title={selectedRow.muted ? 'Unmute notifications' : 'Mute notifications'}
                    aria-label={selectedRow.muted ? 'Unmute chat' : 'Mute chat'}
                    className="rounded-full p-2 text-[#c7b7a3] transition hover:bg-[#6d2932] hover:text-[#E8d8c4]"
                  >
                    {selectedRow.muted ? (
                      <BellOff className="h-4 w-4" />
                    ) : (
                      <Bell className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </header>

              {/* Message Thread */}
              <ChatConversationView
                key={selectedRow.user.id}
                messages={selectedRow.messages}
                actor="admin"
                orders={selectedRow.orders}
                otherDisplayName={selectedRow.user.fullName.split(' ')[0]}
                isOtherTyping={isSelectedTyping}
                draftOrderId={draftOrderId}
                onClearDraftOrder={() => setDraftOrderId(null)}
                onSend={(payload) =>
                  sendChatMessage({
                    userId: selectedRow.user.id,
                    sender: 'admin',
                    ...payload,
                  })
                }
                onReact={(messageId, emoji) =>
                  toggleMessageReaction(messageId, emoji, 'admin')
                }
                onDelete={(messageId) => deleteChatMessage(messageId, 'admin')}
                onTypingChange={(isTyping) =>
                  setTypingStatus(selectedRow.user.id, 'admin', isTyping)
                }
                onOpenOrder={onJumpToOrder}
                searchOpen={inChatSearchOpen}
                onCloseSearch={() => setInChatSearchOpen(false)}
                emptyTitle={`Chat with ${selectedRow.user.fullName.split(' ')[0]}`}
                emptySubtitle="Send a greeting, answer custom quote questions, or attach an order card."
              />
            </>
          )}
        </section>
      </div>
    </div>
  );
};
