import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Ban,
  Check,
  CheckCheck,
  ChevronDown,
  CornerUpLeft,
  ImagePlus,
  Package,
  Search,
  Send,
  Smile,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { ChatAttachment, ChatMessage, ChatSender, Order } from '../../types';
import { formatPrice } from '../../data/products';
import {
  ADMIN_QUICK_REPLIES,
  QUICK_EMOJIS,
  REACTION_EMOJIS,
  USER_QUICK_REPLIES,
  compressChatImage,
  formatChatTime,
  formatDateSeparator,
  isSameDay,
} from '../../utils/chat';

interface ChatConversationViewProps {
  messages: ChatMessage[];
  actor: ChatSender;
  orders: Order[];
  otherDisplayName: string;
  isOtherTyping: boolean;
  draftOrderId?: string | null;
  onClearDraftOrder?: () => void;
  onSend: (payload: {
    text: string;
    orderId?: string;
    replyToId?: string;
    attachment?: ChatAttachment;
  }) => void;
  onReact: (messageId: string, emoji: string) => void;
  onDelete: (messageId: string) => void;
  onTypingChange: (isTyping: boolean) => void;
  onOpenOrder?: (orderId: string) => void;
  searchOpen?: boolean;
  onCloseSearch?: () => void;
  compact?: boolean;
  emptyTitle?: string;
  emptySubtitle?: string;
}

export const ChatConversationView: React.FC<ChatConversationViewProps> = ({
  messages,
  actor,
  orders,
  otherDisplayName,
  isOtherTyping,
  draftOrderId,
  onClearDraftOrder,
  onSend,
  onReact,
  onDelete,
  onTypingChange,
  onOpenOrder,
  searchOpen = false,
  onCloseSearch,
  compact = false,
  emptyTitle = 'Start a conversation',
  emptySubtitle = 'Send a message, share a reference photo, or tag an order to chat directly.',
}) => {
  const [text, setText] = useState('');
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [attachedOrderId, setAttachedOrderId] = useState<string | null>(null);
  const [attachedImage, setAttachedImage] = useState<ChatAttachment | null>(null);
  const [attachError, setAttachError] = useState<string | null>(null);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [orderPickerOpen, setOrderPickerOpen] = useState(false);
  const [quickRepliesOpen, setQuickRepliesOpen] = useState(false);
  const [reactionPickerId, setReactionPickerId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = useState<ChatAttachment | null>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [activeMsgId, setActiveMsgId] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimerRef = useRef<number | null>(null);

  const messageMap = useMemo(
    () => new Map(messages.map((m) => [m.id, m])),
    [messages]
  );

  const orderMap = useMemo(
    () => new Map(orders.map((o) => [o.id, o])),
    [orders]
  );

  // Sync incoming draft order link
  useEffect(() => {
    if (draftOrderId) {
      setAttachedOrderId(draftOrderId);
      onClearDraftOrder?.();
      window.setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [draftOrderId, onClearDraftOrder]);

  // Clear search query when search bar closes
  useEffect(() => {
    if (!searchOpen) setSearchQuery('');
  }, [searchOpen]);

  // Auto-scroll to bottom on new message or typing indicator
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distanceFromBottom < 200 || messages.length <= 1) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, [messages.length, isOtherTyping]);

  // Ensure initial scroll lands at bottom when switching conversations
  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [otherDisplayName]);

  // Cleanup typing debounce timer
  useEffect(() => {
    return () => {
      if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
      onTypingChange(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBottom(dist > 140);
  };

  const scrollToBottom = () => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  };

  const jumpToMessage = (id: string) => {
    const node = scrollRef.current?.querySelector(`[data-msg-id="${id}"]`);
    if (node instanceof HTMLElement) {
      node.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightedId(id);
      window.setTimeout(() => {
        setHighlightedId((curr) => (curr === id ? null : curr));
      }, 1500);
    }
  };

  const handleTextChange = (value: string) => {
    setText(value);
    if (value.trim().length > 0) {
      onTypingChange(true);
      if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
      typingTimerRef.current = window.setTimeout(() => {
        onTypingChange(false);
      }, 2600);
    } else {
      onTypingChange(false);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!text.trim() && !attachedImage && !attachedOrderId) return;

    onSend({
      text: text.trim(),
      orderId: attachedOrderId ?? undefined,
      replyToId: replyTo?.id ?? undefined,
      attachment: attachedImage ?? undefined,
    });

    setText('');
    setReplyTo(null);
    setAttachedOrderId(null);
    setAttachedImage(null);
    setAttachError(null);
    setEmojiOpen(false);
    setOrderPickerOpen(false);
    setQuickRepliesOpen(false);
    onTypingChange(false);
    if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);

    window.setTimeout(scrollToBottom, 40);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setAttachError('Please select an image file (JPG, PNG, or WebP).');
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setAttachError('Please pick an image smaller than 6 MB.');
      return;
    }
    try {
      const compressed = await compressChatImage(file);
      setAttachedImage(compressed);
      setAttachError(null);
      inputRef.current?.focus();
    } catch {
      setAttachError('Could not process that image. Please try another photo.');
    }
  };

  const displayedMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter(
      (m) =>
        !m.deleted &&
        (m.text.toLowerCase().includes(q) ||
          (m.orderId?.toLowerCase().includes(q) ?? false))
    );
  }, [messages, searchQuery]);

  const attachedOrder = attachedOrderId ? orderMap.get(attachedOrderId) : undefined;
  const quickReplies = actor === 'admin' ? ADMIN_QUICK_REPLIES : USER_QUICK_REPLIES;

  const renderHighlighted = (content: string) => {
    const q = searchQuery.trim();
    if (!q) return content;
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const parts = content.split(new RegExp(`(${escaped})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === q.toLowerCase() ? (
        <mark key={i} className="rounded bg-[#f4cf6a] px-0.5 text-[#3d1218]">
          {part}
        </mark>
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      )
    );
  };

  return (
    <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      {/* Optional in-chat search bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-[#c7b7a3] bg-[#f3e8d8]"
          >
            <div className="flex items-center gap-2 px-3 py-2">
              <Search className="h-3.5 w-3.5 shrink-0 text-[#6d2932]" />
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search messages or order IDs..."
                className="flex-1 bg-transparent text-xs text-[#561c24] outline-none placeholder:text-[#6d2932]/55"
              />
              {searchQuery && (
                <span className="font-mono text-[10px] text-[#6d2932]">
                  {displayedMessages.length} found
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  onCloseSearch?.();
                }}
                aria-label="Close message search"
                className="rounded-full p-1 text-[#6d2932] hover:bg-[#c7b7a3]/40"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scrollable Message Thread */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        onClick={() => {
          setReactionPickerId(null);
          setActiveMsgId(null);
        }}
        className={`chat-wallpaper chat-scroll relative flex-1 overflow-y-auto overflow-x-hidden ${
          compact ? 'px-3 py-3' : 'px-3.5 py-3.5 sm:px-6 sm:py-4'
        }`}
      >
        {displayedMessages.length === 0 ? (
          <div className="flex h-full min-h-[220px] flex-col items-center justify-center px-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#c7b7a3] bg-[#f3e8d8] text-[#6d2932] shadow-sm">
              <Sparkles className="h-6 w-6" />
            </div>
            <p className="mt-3 font-display text-2xl font-semibold text-[#561c24]">
              {searchQuery ? 'No matching messages' : emptyTitle}
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#6d2932]">
              {searchQuery
                ? `No messages matched “${searchQuery}”.`
                : emptySubtitle}
            </p>
            {!searchQuery && (
              <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                {quickReplies.slice(0, compact ? 2 : 3).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => {
                      setText(q);
                      inputRef.current?.focus();
                    }}
                    className="rounded-full border border-[#c7b7a3] bg-[#f3e8d8]/95 px-3 py-1.5 text-[11px] font-medium text-[#561c24] shadow-xs transition hover:border-[#561c24] hover:bg-white"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-1">
            {displayedMessages.map((msg, idx) => {
              const prev = displayedMessages[idx - 1];
              const showDate = !prev || !isSameDay(prev.createdAt, msg.createdAt);
              const isMine = msg.sender === actor;
              const isFirstInGroup =
                showDate || !prev || prev.sender !== msg.sender;
              const quoted = msg.replyToId ? messageMap.get(msg.replyToId) : undefined;
              const linkedOrder = msg.orderId ? orderMap.get(msg.orderId) : undefined;
              const isHighlighted = highlightedId === msg.id;

              return (
                <React.Fragment key={msg.id}>
                  {showDate && (
                    <div className="my-3 flex justify-center">
                      <span className="rounded-full border border-[#c7b7a3]/80 bg-[#f3e8d8]/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6d2932] shadow-xs">
                        {formatDateSeparator(msg.createdAt)}
                      </span>
                    </div>
                  )}

                  <div
                    data-msg-id={msg.id}
                    className={`group flex ${isMine ? 'justify-end' : 'justify-start'} ${
                      isFirstInGroup ? 'mt-2.5' : 'mt-0.5'
                    }`}
                  >
                    <div
                      className={`relative flex max-w-[88%] sm:max-w-[74%] flex-col ${
                        isMine ? 'items-end' : 'items-start'
                      }`}
                    >
                      {/* Hover/Tap action bar (Reply / React / Delete) */}
                      {!msg.deleted && (
                        <div
                          className={`absolute -top-8 sm:top-1 z-20 items-center gap-0.5 rounded-full border border-[#c7b7a3] bg-[#f3e8d8] px-1 py-0.5 shadow-md ${
                            activeMsgId === msg.id ? 'flex' : 'hidden sm:group-hover:flex'
                          } ${
                            isMine
                              ? 'right-0 sm:right-auto sm:-left-1 sm:-translate-x-full'
                              : 'left-0 sm:left-auto sm:-right-1 sm:translate-x-full'
                          }`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setReactionPickerId((curr) =>
                                curr === msg.id ? null : msg.id
                              )
                            }
                            title="React"
                            aria-label="React to message"
                            className="rounded-full p-1 text-[#6d2932] transition hover:bg-[#E8d8c4] hover:text-[#561c24]"
                          >
                            <Smile className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setReplyTo(msg);
                              inputRef.current?.focus();
                            }}
                            title="Reply"
                            aria-label="Reply to message"
                            className="rounded-full p-1 text-[#6d2932] transition hover:bg-[#E8d8c4] hover:text-[#561c24]"
                          >
                            <CornerUpLeft className="h-3.5 w-3.5" />
                          </button>
                          {isMine && (
                            <button
                              type="button"
                              onClick={() => onDelete(msg.id)}
                              title="Delete message"
                              aria-label="Delete message"
                              className="rounded-full p-1 text-[#6d2932] transition hover:bg-[#3d1218]/10 hover:text-[#3d1218]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      )}

                      {/* Quick Emoji Reaction Popover */}
                      <AnimatePresence>
                        {reactionPickerId === msg.id && (
                          <motion.div
                            initial={{ scale: 0.85, opacity: 0, y: 4 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.85, opacity: 0, y: 4 }}
                            onClick={(e) => e.stopPropagation()}
                            className={`absolute -top-9 z-30 flex items-center gap-1 rounded-full border border-[#c7b7a3] bg-[#f3e8d8] px-2 py-1 shadow-lg ${
                              isMine ? 'right-0' : 'left-0'
                            }`}
                          >
                            {REACTION_EMOJIS.map((emoji) => (
                              <button
                                key={emoji}
                                type="button"
                                onClick={() => {
                                  onReact(msg.id, emoji);
                                  setReactionPickerId(null);
                                }}
                                className="flex h-6 w-6 items-center justify-center rounded-full text-sm transition hover:scale-125 hover:bg-[#E8d8c4]"
                              >
                                {emoji}
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Speech Bubble */}
                      <div
                        onClick={(e) => {
                          if (msg.deleted) return;
                          e.stopPropagation();
                          setActiveMsgId((curr) => (curr === msg.id ? null : msg.id));
                        }}
                        className={`relative rounded-2xl px-3 py-2 shadow-xs transition-all duration-300 ${
                          isMine
                            ? `bg-[#561c24] text-[#E8d8c4] ${
                                isFirstInGroup ? 'rounded-tr-sm' : ''
                              }`
                            : `border border-[#c7b7a3]/80 bg-[#f8f1e6] text-[#561c24] ${
                                isFirstInGroup ? 'rounded-tl-sm' : ''
                              }`
                        } ${isHighlighted ? 'ring-2 ring-[#d4a84f] ring-offset-2 ring-offset-[#ebe0d1]' : ''}`}
                      >
                        {/* Classic WhatsApp bubble corner tail on first message in group */}
                        {isFirstInGroup && (
                          <span
                            aria-hidden="true"
                            className={`absolute top-0 h-3 w-3 ${
                              isMine
                                ? '-right-1.5 bg-[#561c24] [clip-path:polygon(0_0,100%_0,0_100%)]'
                                : '-left-1.5 border-t border-l border-[#c7b7a3]/80 bg-[#f8f1e6] [clip-path:polygon(0_0,100%_0,100%_100%)]'
                            }`}
                          />
                        )}

                        {msg.deleted ? (
                          <div className="flex items-center gap-1.5 pr-12 text-xs italic opacity-70">
                            <Ban className="h-3.5 w-3.5 shrink-0" />
                            <span>This message was deleted</span>
                          </div>
                        ) : (
                          <>
                            {/* Quoted reply preview */}
                            {quoted && (
                              <button
                                type="button"
                                onClick={() => jumpToMessage(quoted.id)}
                                className={`mb-1.5 flex w-full flex-col rounded-lg border-l-[3px] px-2.5 py-1.5 text-left transition ${
                                  isMine
                                    ? 'border-[#e6c17a] bg-[#3d1218]/55 hover:bg-[#3d1218]/75'
                                    : 'border-[#6d2932] bg-[#E8d8c4]/75 hover:bg-[#E8d8c4]'
                                }`}
                              >
                                <span
                                  className={`text-[10px] font-bold ${
                                    isMine ? 'text-[#e6c17a]' : 'text-[#6d2932]'
                                  }`}
                                >
                                  {quoted.sender === actor ? 'You' : otherDisplayName}
                                </span>
                                <span className="line-clamp-2 text-[11px] opacity-85">
                                  {quoted.deleted
                                    ? 'Deleted message'
                                    : quoted.text || (quoted.attachment ? '📷 Photo' : quoted.orderId ? `Order ${quoted.orderId}` : '')}
                                </span>
                              </button>
                            )}

                            {/* Attached Order Context Card */}
                            {msg.orderId && (
                              <button
                                type="button"
                                onClick={() => onOpenOrder?.(msg.orderId!)}
                                className={`mb-1.5 flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition ${
                                  isMine
                                    ? 'border-[#c7b7a3]/30 bg-[#6d2932]/75 text-[#E8d8c4] hover:bg-[#6d2932]'
                                    : 'border-[#c7b7a3] bg-[#E8d8c4]/70 text-[#561c24] hover:bg-[#E8d8c4]'
                                }`}
                              >
                                <div
                                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                                    isMine
                                      ? 'bg-[#E8d8c4] text-[#561c24]'
                                      : 'bg-[#561c24] text-[#E8d8c4]'
                                  }`}
                                >
                                  <Package className="h-4 w-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-mono text-[11px] font-bold">
                                      {msg.orderId}
                                    </span>
                                    {linkedOrder && (
                                      <span
                                        className={`rounded-full px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider ${
                                          isMine
                                            ? 'bg-[#E8d8c4]/20 text-[#E8d8c4]'
                                            : 'bg-[#561c24]/10 text-[#561c24]'
                                        }`}
                                      >
                                        {linkedOrder.status}
                                      </span>
                                    )}
                                  </div>
                                  <p className="truncate text-[10px] opacity-80">
                                    {linkedOrder
                                      ? `${linkedOrder.items
                                          .map((i) => `${i.name} ×${i.quantity}`)
                                          .join(', ')}${
                                          linkedOrder.quote
                                            ? ` • ${formatPrice(linkedOrder.quote.total)}`
                                            : ''
                                        }`
                                      : 'View order details'}
                                  </p>
                                </div>
                              </button>
                            )}

                            {/* Attached Image */}
                            {msg.attachment && (
                              <button
                                type="button"
                                onClick={() => setLightboxImage(msg.attachment!)}
                                className="mb-1.5 block overflow-hidden rounded-xl"
                              >
                                <img
                                  src={msg.attachment.dataUrl}
                                  alt={msg.attachment.name}
                                  className="max-h-56 w-full rounded-xl object-cover transition hover:opacity-95"
                                />
                              </button>
                            )}

                            {/* Message text */}
                            {msg.text && (
                              <p className="whitespace-pre-wrap break-words text-[13px] leading-relaxed">
                                {renderHighlighted(msg.text)}
                              </p>
                            )}
                          </>
                        )}

                        {/* Timestamp + WhatsApp ticks */}
                        <div
                          className={`mt-1 flex items-center justify-end gap-1 text-[10px] leading-none ${
                            isMine ? 'text-[#c7b7a3]' : 'text-[#6d2932]/75'
                          }`}
                        >
                          <span>{formatChatTime(msg.createdAt)}</span>
                          {isMine && !msg.deleted && (
                            <span
                              title={
                                msg.readAt
                                  ? 'Read'
                                  : msg.deliveredAt
                                  ? 'Delivered'
                                  : 'Sent'
                              }
                            >
                              {msg.readAt ? (
                                <CheckCheck className="h-3.5 w-3.5 text-[#67d4f5]" />
                              ) : msg.deliveredAt ? (
                                <CheckCheck className="h-3.5 w-3.5 text-[#c7b7a3]" />
                              ) : (
                                <Check className="h-3.5 w-3.5 text-[#c7b7a3]" />
                              )}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Reaction Pills */}
                      {msg.reactions && msg.reactions.length > 0 && (
                        <div
                          className={`-mt-2 z-10 flex items-center gap-0.5 rounded-full border border-[#c7b7a3] bg-[#f8f1e6] px-1.5 py-0.5 shadow-sm ${
                            isMine ? 'mr-2' : 'ml-2'
                          }`}
                        >
                          {Array.from(new Set(msg.reactions.map((r) => r.emoji))).map(
                            (emoji) => {
                              const count = msg.reactions!.filter(
                                (r) => r.emoji === emoji
                              ).length;
                              return (
                                <button
                                  key={emoji}
                                  type="button"
                                  onClick={() => onReact(msg.id, emoji)}
                                  className="inline-flex items-center gap-0.5 text-[11px] hover:scale-110 transition"
                                >
                                  <span>{emoji}</span>
                                  {count > 1 && (
                                    <span className="font-mono text-[9px] font-bold text-[#561c24]">
                                      {count}
                                    </span>
                                  )}
                                </button>
                              );
                            }
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </React.Fragment>
              );
            })}

            {/* Live Typing Bubble */}
            {isOtherTyping && (
              <div className="mt-2.5 flex justify-start">
                <div className="inline-flex items-center gap-1 rounded-2xl rounded-tl-sm border border-[#c7b7a3]/80 bg-[#f8f1e6] px-3.5 py-2.5 shadow-xs">
                  <span className="typing-dot h-1.5 w-1.5 rounded-full bg-[#6d2932]" />
                  <span className="typing-dot h-1.5 w-1.5 rounded-full bg-[#6d2932]" />
                  <span className="typing-dot h-1.5 w-1.5 rounded-full bg-[#6d2932]" />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Scroll-to-bottom FAB */}
        <AnimatePresence>
          {showScrollBottom && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              onClick={scrollToBottom}
              aria-label="Scroll to latest message"
              className="sticky bottom-2 left-[calc(100%-36px)] z-20 flex h-8 w-8 items-center justify-center rounded-full border border-[#c7b7a3] bg-[#f8f1e6] text-[#561c24] shadow-md transition hover:bg-[#561c24] hover:text-[#E8d8c4]"
            >
              <ChevronDown className="h-4 w-4" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Composer Dock */}
      <div className="relative border-t border-[#c7b7a3] bg-[#f3e8d8]">
        {/* Reply preview bar */}
        <AnimatePresence>
          {replyTo && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-b border-[#c7b7a3]/60 bg-[#E8d8c4]/70"
            >
              <div className="flex items-center justify-between gap-2 px-3 py-2">
                <div className="min-w-0 flex-1 border-l-[3px] border-[#561c24] pl-2.5">
                  <p className="text-[10px] font-bold text-[#561c24]">
                    Replying to {replyTo.sender === actor ? 'yourself' : otherDisplayName}
                  </p>
                  <p className="truncate text-[11px] text-[#6d2932]">
                    {replyTo.text || (replyTo.attachment ? '📷 Photo' : replyTo.orderId ? `Order ${replyTo.orderId}` : '')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReplyTo(null)}
                  aria-label="Cancel reply"
                  className="rounded-full p-1 text-[#6d2932] hover:bg-[#c7b7a3]/40"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Attached Order / Image Previews */}
        {(attachedOrder || attachedImage || attachError) && (
          <div className="flex flex-wrap items-center gap-2 border-b border-[#c7b7a3]/60 bg-[#E8d8c4]/55 px-3 py-2">
            {attachedOrder && (
              <div className="inline-flex items-center gap-2 rounded-xl border border-[#c7b7a3] bg-[#f8f1e6] px-2.5 py-1.5 text-[11px] text-[#561c24]">
                <Package className="h-3.5 w-3.5 text-[#6d2932]" />
                <span className="font-mono font-bold">{attachedOrder.id}</span>
                <span className="hidden sm:inline text-[#6d2932]">
                  {attachedOrder.status}
                </span>
                <button
                  type="button"
                  onClick={() => setAttachedOrderId(null)}
                  aria-label="Remove order tag"
                  className="ml-0.5 rounded-full p-0.5 text-[#6d2932] hover:bg-[#c7b7a3]/40"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}
            {attachedImage && (
              <div className="relative inline-flex items-center gap-2 rounded-xl border border-[#c7b7a3] bg-[#f8f1e6] p-1 pr-2.5 text-[11px] text-[#561c24]">
                <img
                  src={attachedImage.dataUrl}
                  alt={attachedImage.name}
                  className="h-9 w-9 rounded-lg object-cover"
                />
                <span className="max-w-[140px] truncate">{attachedImage.name}</span>
                <button
                  type="button"
                  onClick={() => setAttachedImage(null)}
                  aria-label="Remove attached photo"
                  className="rounded-full p-0.5 text-[#6d2932] hover:bg-[#c7b7a3]/40"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}
            {attachError && (
              <p className="text-[11px] font-medium text-[#8b1e2d]">{attachError}</p>
            )}
          </div>
        )}

        {/* Emoji Picker Popover */}
        <AnimatePresence>
          {emojiOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="absolute bottom-full left-2 right-2 sm:right-auto z-30 mb-2 sm:w-72 rounded-2xl border border-[#c7b7a3] bg-[#f8f1e6] p-3 shadow-xl"
            >
              <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6d2932]">
                <span>Pick an emoji</span>
                <button
                  type="button"
                  onClick={() => setEmojiOpen(false)}
                  className="rounded-full p-0.5 hover:bg-[#E8d8c4]"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
              <div className="grid grid-cols-8 gap-1">
                {QUICK_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => {
                      handleTextChange(`${text}${emoji}`);
                      inputRef.current?.focus();
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-lg transition hover:bg-[#E8d8c4]"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Order Picker Popover */}
        <AnimatePresence>
          {orderPickerOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="absolute bottom-full left-2 right-2 sm:right-auto z-30 mb-2 sm:w-80 max-h-60 overflow-y-auto rounded-2xl border border-[#c7b7a3] bg-[#f8f1e6] p-2.5 shadow-xl chat-scroll"
            >
              <div className="mb-2 flex items-center justify-between px-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6d2932]">
                <span>Tag an order</span>
                <button
                  type="button"
                  onClick={() => setOrderPickerOpen(false)}
                  className="rounded-full p-0.5 hover:bg-[#E8d8c4]"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
              {orders.length === 0 ? (
                <p className="px-2 py-3 text-center text-xs text-[#6d2932]">
                  No orders available to tag yet.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {orders.map((order) => (
                    <button
                      key={order.id}
                      type="button"
                      onClick={() => {
                        setAttachedOrderId(order.id);
                        setOrderPickerOpen(false);
                        inputRef.current?.focus();
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#c7b7a3]/80 bg-[#f3e8d8] px-3 py-2 text-left text-xs transition hover:border-[#561c24] hover:bg-white"
                    >
                      <div className="min-w-0">
                        <p className="font-mono font-bold text-[#561c24]">{order.id}</p>
                        <p className="truncate text-[10px] text-[#6d2932]">
                          {order.items.map((i) => i.name).join(', ')}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-[#561c24]/10 px-2 py-0.5 text-[9px] font-bold uppercase text-[#561c24]">
                        {order.status}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quick Replies Popover */}
        <AnimatePresence>
          {quickRepliesOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="absolute bottom-full left-2 right-2 sm:right-auto z-30 mb-2 sm:w-96 max-h-60 overflow-y-auto rounded-2xl border border-[#c7b7a3] bg-[#f8f1e6] p-2.5 shadow-xl chat-scroll"
            >
              <div className="mb-2 flex items-center justify-between px-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6d2932]">
                <span>Quick replies</span>
                <button
                  type="button"
                  onClick={() => setQuickRepliesOpen(false)}
                  className="rounded-full p-0.5 hover:bg-[#E8d8c4]"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
              <div className="space-y-1.5">
                {quickReplies.map((reply) => (
                  <button
                    key={reply}
                    type="button"
                    onClick={() => {
                      handleTextChange(reply);
                      setQuickRepliesOpen(false);
                      inputRef.current?.focus();
                    }}
                    className="w-full rounded-xl border border-[#c7b7a3]/70 bg-[#f3e8d8] px-3 py-2 text-left text-xs text-[#561c24] transition hover:border-[#561c24] hover:bg-white"
                  >
                    {reply}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Composer Form */}
        <form
          onSubmit={handleSubmit}
          className="flex items-end gap-1 sm:gap-1.5 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:p-2.5"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="flex shrink-0 items-center gap-0 sm:gap-0.5 pb-1">
            <button
              type="button"
              onClick={() => {
                setEmojiOpen((v) => !v);
                setOrderPickerOpen(false);
                setQuickRepliesOpen(false);
              }}
              title="Emoji"
              aria-label="Open emoji picker"
              className={`rounded-full p-1.5 transition ${
                emojiOpen
                  ? 'bg-[#561c24] text-[#E8d8c4]'
                  : 'text-[#6d2932] hover:bg-[#E8d8c4]'
              }`}
            >
              <Smile className="h-4.5 w-4.5" />
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Attach photo"
              aria-label="Attach photo"
              className="rounded-full p-1.5 text-[#6d2932] transition hover:bg-[#E8d8c4]"
            >
              <ImagePlus className="h-4.5 w-4.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setOrderPickerOpen((v) => !v);
                setEmojiOpen(false);
                setQuickRepliesOpen(false);
              }}
              title="Tag an order"
              aria-label="Tag an order"
              className={`rounded-full p-1.5 transition ${
                orderPickerOpen
                  ? 'bg-[#561c24] text-[#E8d8c4]'
                  : 'text-[#6d2932] hover:bg-[#E8d8c4]'
              }`}
            >
              <Package className="h-4.5 w-4.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setQuickRepliesOpen((v) => !v);
                setEmojiOpen(false);
                setOrderPickerOpen(false);
              }}
              title="Quick replies"
              aria-label="Quick replies"
              className={`rounded-full p-1.5 transition ${
                quickRepliesOpen
                  ? 'bg-[#561c24] text-[#E8d8c4]'
                  : 'text-[#6d2932] hover:bg-[#E8d8c4]'
              }`}
            >
              <Sparkles className="h-4 w-4" />
            </button>
          </div>

          <div className="flex min-w-0 flex-1 items-end rounded-2xl border border-[#c7b7a3] bg-[#f8f1e6] px-2.5 sm:px-3 py-1.5 focus-within:border-[#561c24] focus-within:bg-white">
            <textarea
              ref={inputRef}
              rows={1}
              value={text}
              onChange={(e) => handleTextChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message..."
              className="max-h-24 w-full resize-none bg-transparent py-0.5 text-[15px] sm:text-[13px] leading-snug text-[#561c24] outline-none placeholder:text-[#6d2932]/55"
            />
          </div>

          <button
            type="submit"
            disabled={!text.trim() && !attachedImage && !attachedOrderId}
            aria-label="Send message"
            className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full bg-[#561c24] text-[#E8d8c4] shadow-md transition hover:bg-[#6d2932] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>

      {/* Fullscreen Image Lightbox */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxImage(null)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#230b0f]/90 p-4 backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              aria-label="Close image preview"
              className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-[#c7b7a3]/40 bg-[#561c24] text-[#E8d8c4] hover:bg-[#6d2932]"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightboxImage.dataUrl}
              alt={lightboxImage.name}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[85vh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
