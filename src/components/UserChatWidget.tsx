import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Maximize2,
  MessageCircle,
  Minimize2,
  Search,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandMonogram } from './BrandLogo';
import { ChatConversationView } from './chat/ChatConversationView';
import { playChatChime } from '../utils/chat';

export const UserChatWidget: React.FC = () => {
  const {
    currentUser,
    isAdmin,
    route,
    settings,
    userOrders,
    chatMessages,
    chatTyping,
    userUnreadChatCount,
    userChatOpen,
    userChatDraftOrderId,
    openUserChat,
    closeUserChat,
    clearUserChatDraftOrderId,
    sendChatMessage,
    toggleMessageReaction,
    deleteChatMessage,
    markConversationRead,
    setTypingStatus,
    openAuthModal,
    navigate,
  } = useStore();

  const [expanded, setExpanded] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [nowTs, setNowTs] = useState(() => Date.now());
  const prevUnreadRef = useRef(userUnreadChatCount);

  const isAdminView = route.name === 'admin' && isAdmin;

  // Periodic tick to expire stale typing indicators (5s window)
  useEffect(() => {
    if (!userChatOpen) return;
    const id = window.setInterval(() => setNowTs(Date.now()), 1500);
    return () => window.clearInterval(id);
  }, [userChatOpen]);

  // Chime when a new admin message arrives while unread count increases
  useEffect(() => {
    if (
      soundEnabled &&
      userUnreadChatCount > prevUnreadRef.current &&
      !userChatOpen &&
      currentUser
    ) {
      playChatChime();
    }
    prevUnreadRef.current = userUnreadChatCount;
  }, [userUnreadChatCount, soundEnabled, userChatOpen, currentUser]);

  // Mark admin messages as read whenever the customer opens the chat
  useEffect(() => {
    if (userChatOpen && currentUser && userUnreadChatCount > 0) {
      markConversationRead(currentUser.id, 'user');
    }
  }, [userChatOpen, currentUser, userUnreadChatCount, markConversationRead]);

  const myMessages = useMemo(() => {
    if (!currentUser) return [];
    return chatMessages.filter((m) => m.userId === currentUser.id);
  }, [chatMessages, currentUser]);

  const isAdminTyping = useMemo(() => {
    if (!currentUser) return false;
    const ts = chatTyping[currentUser.id]?.admin;
    return typeof ts === 'number' && nowTs - ts < 5000;
  }, [chatTyping, currentUser, nowTs]);

  if (isAdminView) return null;

  const handleOpenOrder = (orderId: string) => {
    const target = userOrders.find((o) => o.id === orderId);
    const closedStatuses = ['Delivered', 'Completed', 'Rejected', 'Declined'];
    const tab =
      target && closedStatuses.includes(target.status) ? 'completed' : 'placed';
    closeUserChat();
    navigate({ name: 'profile', tab }, true);
  };

  return (
    <>
      {/* Floating WhatsApp-style Launcher Button */}
      <AnimatePresence>
        {!userChatOpen && (
          <motion.button
            type="button"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => openUserChat(null)}
            aria-label={
              userUnreadChatCount > 0
                ? `Chat with studio (${userUnreadChatCount} unread)`
                : 'Chat with studio'
            }
            className="fixed bottom-[max(0.875rem,env(safe-area-inset-bottom))] right-3.5 sm:bottom-5 sm:right-5 z-40 flex h-12 w-12 sm:h-14 sm:w-auto items-center justify-center gap-2.5 rounded-full border border-[#c7b7a3]/50 bg-[#561c24] sm:px-4 text-[#E8d8c4] shadow-2xl shadow-[#3d1218]/45 transition hover:bg-[#6d2932]"
          >
            <span className="relative flex h-7 w-7 items-center justify-center">
              <MessageCircle className="h-6 w-6" />
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#561c24] bg-emerald-400" />
            </span>
            <span className="hidden sm:inline text-xs font-semibold tracking-[0.12em] uppercase">
              Chat
            </span>
            {userUnreadChatCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 sm:static flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#f2cbd3] px-1.5 font-mono text-[10px] font-bold text-[#561c24]"
              >
                {userUnreadChatCount > 99 ? '99+' : userUnreadChatCount}
              </motion.span>
            )}
          </motion.button>
        )}
      </AnimatePresence>

      {/* Docked / Expanded WhatsApp-Style Chat Window */}
      <AnimatePresence>
        {userChatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={`fixed z-50 flex flex-col overflow-hidden border-[#c7b7a3] bg-[#f3e8d8] shadow-2xl shadow-[#3d1218]/40 ${
              expanded
                ? 'inset-0 h-[100dvh] rounded-none border-0 sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[min(86vh,760px)] sm:w-[min(92vw,520px)] sm:rounded-3xl sm:border'
                : 'inset-0 h-[100dvh] rounded-none border-0 sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[600px] sm:max-h-[82vh] sm:w-[400px] sm:rounded-3xl sm:border'
            }`}
          >
            {/* WhatsApp-style Studio Header */}
            <header className="flex shrink-0 items-center justify-between gap-2 bg-[#561c24] px-3.5 sm:px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 sm:py-3 text-[#E8d8c4] linen-texture linen-texture-dark">
              <div className="flex min-w-0 items-center gap-3">
                <div className="relative shrink-0">
                  <BrandMonogram className="h-10 w-10 border border-[#c7b7a3]/50" />
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#561c24] bg-emerald-400" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-display text-lg font-semibold leading-tight">
                    {settings.studioName} Studio
                  </p>
                  <p className="truncate text-[10px] tracking-[0.06em] text-[#c7b7a3]">
                    {isAdminTyping
                      ? 'typing...'
                      : settings.acceptingOrders
                      ? 'Online • Custom order support'
                      : 'Away • Replies soon'}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                {currentUser && (
                  <>
                    <button
                      type="button"
                      onClick={() => setSearchOpen((v) => !v)}
                      title="Search chat"
                      aria-label="Search messages"
                      className={`rounded-full p-1.5 transition ${
                        searchOpen
                          ? 'bg-[#E8d8c4] text-[#561c24]'
                          : 'text-[#c7b7a3] hover:bg-[#6d2932] hover:text-[#E8d8c4]'
                      }`}
                    >
                      <Search className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSoundEnabled((v) => !v)}
                      title={soundEnabled ? 'Mute sound' : 'Unmute sound'}
                      aria-label={soundEnabled ? 'Mute chat sound' : 'Unmute chat sound'}
                      className="rounded-full p-1.5 text-[#c7b7a3] transition hover:bg-[#6d2932] hover:text-[#E8d8c4]"
                    >
                      {soundEnabled ? (
                        <Volume2 className="h-4 w-4" />
                      ) : (
                        <VolumeX className="h-4 w-4" />
                      )}
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setExpanded((v) => !v)}
                  title={expanded ? 'Compact view' : 'Expand chat'}
                  aria-label={expanded ? 'Compact chat view' : 'Expand chat view'}
                  className="hidden sm:flex rounded-full p-1.5 text-[#c7b7a3] transition hover:bg-[#6d2932] hover:text-[#E8d8c4]"
                >
                  {expanded ? (
                    <Minimize2 className="h-4 w-4" />
                  ) : (
                    <Maximize2 className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    closeUserChat();
                  }}
                  title="Close chat"
                  aria-label="Close chat"
                  className="rounded-full p-1.5 text-[#c7b7a3] transition hover:bg-[#6d2932] hover:text-[#E8d8c4]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </header>

            {/* Body: Guest prompt or Live Chat */}
            {!currentUser ? (
              <div className="chat-wallpaper flex flex-1 flex-col items-center justify-center px-8 text-center">
                <div className="rounded-3xl border border-[#c7b7a3] bg-[#f8f1e6]/95 p-7 shadow-lg">
                  <BrandMonogram className="mx-auto h-14 w-14 border border-[#c7b7a3]" />
                  <h3 className="mt-4 font-display text-2xl font-semibold text-[#561c24]">
                    Chat with our Studio
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#6d2932]">
                    Sign in or create a free account to message our artisans directly,
                    share reference photos, and discuss custom quotes in real time.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      closeUserChat();
                      openAuthModal(
                        'login',
                        'Sign in to start chatting with the Handmade Bliss studio.'
                      );
                    }}
                    className="mt-5 w-full rounded-full bg-[#561c24] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#E8d8c4] shadow-md transition hover:bg-[#6d2932]"
                  >
                    Sign In / Sign Up to Chat
                  </button>
                </div>
              </div>
            ) : (
              <ChatConversationView
                messages={myMessages}
                actor="user"
                orders={userOrders}
                otherDisplayName={`${settings.studioName} Studio`}
                isOtherTyping={isAdminTyping}
                draftOrderId={userChatDraftOrderId}
                onClearDraftOrder={clearUserChatDraftOrderId}
                onSend={(payload) =>
                  sendChatMessage({
                    userId: currentUser.id,
                    sender: 'user',
                    ...payload,
                  })
                }
                onReact={(messageId, emoji) =>
                  toggleMessageReaction(messageId, emoji, 'user')
                }
                onDelete={(messageId) => deleteChatMessage(messageId, 'user')}
                onTypingChange={(isTyping) =>
                  setTypingStatus(currentUser.id, 'user', isTyping)
                }
                onOpenOrder={handleOpenOrder}
                searchOpen={searchOpen}
                onCloseSearch={() => setSearchOpen(false)}
                compact={!expanded}
                emptyTitle={`Hi ${currentUser.fullName.split(' ')[0]}!`}
                emptySubtitle="Ask about custom colors, sizes, pricing, or share a reference photo right here."
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
