import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  Address,
  CartItem,
  CategorySlug,
  ChatAttachment,
  ChatConversationMeta,
  ChatMessage,
  ChatSender,
  ChatTypingState,
  Order,
  OrderQuote,
  OrderReview,
  OrderStatus,
  PaymentMethod,
  Product,
  SpinReward,
  StudioSettings,
  User,
  ViewRoute,
} from '../types';
import { PRODUCTS } from '../data/products';
import { buildSampleChatMessages, buildSampleOrders, buildSampleUsers } from '../data/sampleData';
import { getPaymentBreakdown } from '../utils/payment';
import {
  calculateDiscountAmount,
  getUserOrderStreak,
  UserOrderStreak,
} from '../utils/streak';
import {
  DEFAULT_STUDIO_SETTINGS,
  STORAGE_KEYS,
  hashPassword,
  loadAdminSession,
  loadCart,
  loadChatMessages,
  loadChatMeta,
  loadChatTyping,
  loadOrders,
  loadProducts,
  loadSessionUserId,
  loadSettings,
  loadSpinRewards,
  loadUsers,
  saveAdminSession,
  saveCart,
  saveChatMessages,
  saveChatMeta,
  saveChatTyping,
  saveOrders,
  saveProducts,
  saveSessionUserId,
  saveSettings,
  saveSpinRewards,
  saveUsers,
} from '../utils/storage';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: 'default' | 'success' | 'error';
}

export interface SubmitOrderRequestPayload {
  fullName: string;
  contactPhone: string;
  contactEmail: string;
  shippingAddress?: Address;
  giftWrap: boolean;
  orderDescription: string;
  preferredDeadline?: string;
}

export interface ConfirmQuotePayload {
  paymentMethod: PaymentMethod;
  paymentLabel: string;
  utrNumber?: string;
  advanceAmount?: number;
  remainingAmount?: number;
  customerNote?: string;
}

export interface PayBalancePayload {
  paymentMethod: PaymentMethod;
  paymentLabel: string;
  utrNumber?: string;
}

export interface AdminQuotePayload {
  itemsPrice: number;
  shippingFee: number;
  adminNote: string;
  estimatedDelivery: string;
  discountPercent?: number;
  discountAmount?: number;
  spinRewardId?: string;
  freeShippingRewardApplied?: boolean;
  waivedShippingFee?: number;
}

export interface SendChatMessagePayload {
  userId: string;
  sender: ChatSender;
  text: string;
  orderId?: string;
  replyToId?: string;
  attachment?: ChatAttachment;
}

interface AuthResult {
  ok: boolean;
  error?: string;
}

// Admin credentials checked during normal Sign In
const ADMIN_EMAIL = 'admin@gmail.com';
const ADMIN_PASS = 'admin123';

interface StoreContextValue {
  route: ViewRoute;
  navigate: (next: ViewRoute, scrollTop?: boolean) => void;
  openCategory: (category: CategorySlug | 'all') => void;

  // Request Bag
  cart: CartItem[];
  cartCount: number;
  hasPhysicalItems: boolean;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: Product, qty?: number, customDescription?: string) => void;
  updateQuantity: (productId: string, qty: number) => void;
  updateItemDescription: (productId: string, description: string) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  proceedToCheckout: () => void;

  // Customer Auth & Profile
  currentUser: User | null;
  authModalOpen: boolean;
  authModalMode: 'login' | 'signup';
  authReason: string | null;
  openAuthModal: (
    mode?: 'login' | 'signup',
    reason?: string | null,
    onSuccessRoute?: ViewRoute | null
  ) => void;
  closeAuthModal: () => void;
  login: (email: string, password: string) => AuthResult;
  signup: (fullName: string, email: string, phone: string, password: string) => AuthResult;
  logout: () => void;
  updateProfile: (updates: { fullName: string; phone: string; savedAddress?: Address }) => void;

  // Catalog & Settings (live-managed from Admin Panel)
  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => Product;
  updateProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  adjustProductStock: (productId: string, delta: number) => void;
  resetProducts: () => void;
  settings: StudioSettings;
  updateSettings: (next: Partial<StudioSettings>) => void;

  // Admin Auth & Management
  isAdmin: boolean;
  users: User[];
  adminLogout: () => void;
  deleteOrder: (orderId: string) => void;
  loadDemoData: () => void;
  clearDemoData: () => void;
  hasSampleData: boolean;

  // Orders (customer + admin)
  allOrders: Order[];
  pendingReviewCount: number;
  userOrders: Order[];
  placedOrders: Order[];
  completedOrders: Order[];
  quotedOrdersCount: number;
  unreviewedDeliveredCount: number;
  userStreak: UserOrderStreak;
  spinRewards: SpinReward[];
  spinLuckyWheel: (discountPercent: number) => SpinReward | null;
  submitOrderRequest: (payload: SubmitOrderRequestPayload) => Order | null;
  quoteOrder: (orderId: string, payload: AdminQuotePayload) => void;
  rejectOrder: (orderId: string, reason: string) => void;
  confirmQuotedOrder: (orderId: string, payload: ConfirmQuotePayload) => void;
  payRemainingBalance: (orderId: string, payload: PayBalancePayload) => void;
  declineQuotedOrder: (orderId: string, reason?: string) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  submitOrderReview: (orderId: string, review: Omit<OrderReview, 'submittedAt'>) => void;
  getOrderById: (orderId: string) => Order | undefined;

  // Quick view product modal
  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;

  // WhatsApp-style Live Chat (User ↔ Admin)
  chatMessages: ChatMessage[];
  chatMeta: Record<string, ChatConversationMeta>;
  chatTyping: ChatTypingState;
  userUnreadChatCount: number;
  adminUnreadChatCount: number;
  userChatOpen: boolean;
  userChatDraftOrderId: string | null;
  openUserChat: (orderId?: string | null) => void;
  closeUserChat: () => void;
  clearUserChatDraftOrderId: () => void;
  adminChatTarget: { userId: string; orderId?: string | null } | null;
  openAdminChat: (userId: string, orderId?: string | null) => void;
  clearAdminChatTarget: () => void;
  sendChatMessage: (payload: SendChatMessagePayload) => ChatMessage | null;
  toggleMessageReaction: (messageId: string, emoji: string, actor: ChatSender) => void;
  deleteChatMessage: (messageId: string, actor: ChatSender) => void;
  markConversationRead: (userId: string, reader: ChatSender) => void;
  setTypingStatus: (userId: string, actor: ChatSender, isTyping: boolean) => void;
  togglePinConversation: (userId: string) => void;
  toggleMuteConversation: (userId: string) => void;

  // Toasts
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const ACTIVE_STATUSES: OrderStatus[] = [
  'Pending Review',
  'Quoted',
  'Confirmed',
  'Processing',
  'Shipped',
];

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<ViewRoute>({ name: 'home' });
  const [users, setUsers] = useState<User[]>(() => loadUsers());
  const [sessionUserId, setSessionUserId] = useState<string | null>(() => loadSessionUserId());
  const [isAdmin, setIsAdmin] = useState<boolean>(() => loadAdminSession());
  const [cart, setCart] = useState<CartItem[]>(() => loadCart());
  const [orders, setOrders] = useState<Order[]>(() => loadOrders());
  const [products, setProducts] = useState<Product[]>(() => loadProducts(PRODUCTS));
  const [settings, setSettings] = useState<StudioSettings>(() => loadSettings());
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => loadChatMessages());
  const [chatMeta, setChatMeta] = useState<Record<string, ChatConversationMeta>>(() =>
    loadChatMeta()
  );
  const [chatTyping, setChatTyping] = useState<ChatTypingState>(() => loadChatTyping());
  const [spinRewards, setSpinRewards] = useState<SpinReward[]>(() => loadSpinRewards());

  const [cartOpen, setCartOpen] = useState(false);
  const [userChatOpen, setUserChatOpen] = useState(false);
  const [userChatDraftOrderId, setUserChatDraftOrderId] = useState<string | null>(null);
  const [adminChatTarget, setAdminChatTarget] = useState<{
    userId: string;
    orderId?: string | null;
  } | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');
  const [authReason, setAuthReason] = useState<string | null>(null);
  const [pendingRoute, setPendingRoute] = useState<ViewRoute | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => saveUsers(users), [users]);
  useEffect(() => saveSessionUserId(sessionUserId), [sessionUserId]);
  useEffect(() => saveAdminSession(isAdmin), [isAdmin]);
  useEffect(() => saveCart(cart), [cart]);
  useEffect(() => saveOrders(orders), [orders]);
  useEffect(() => saveProducts(products), [products]);
  useEffect(() => saveSettings(settings), [settings]);
  useEffect(() => saveChatMessages(chatMessages), [chatMessages]);
  useEffect(() => saveChatMeta(chatMeta), [chatMeta]);
  useEffect(() => saveChatTyping(chatTyping), [chatTyping]);
  useEffect(() => saveSpinRewards(spinRewards), [spinRewards]);

  // Real-time cross-tab sync so User in one tab & Admin in another tab chat live
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.chatMessages) {
        setChatMessages(loadChatMessages());
      } else if (e.key === STORAGE_KEYS.chatMeta) {
        setChatMeta(loadChatMeta());
      } else if (e.key === STORAGE_KEYS.chatTyping) {
        setChatTyping(loadChatTyping());
      } else if (e.key === STORAGE_KEYS.orders) {
        setOrders(loadOrders());
      } else if (e.key === STORAGE_KEYS.users) {
        setUsers(loadUsers());
      } else if (e.key === STORAGE_KEYS.spinRewards) {
        setSpinRewards(loadSpinRewards());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const currentUser = useMemo(
    () => users.find((u) => u.id === sessionUserId) ?? null,
    [users, sessionUserId]
  );

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const navigate = useCallback((next: ViewRoute, scrollTop = true) => {
    setRoute(next);
    setCartOpen(false);
    setSelectedProduct(null);
    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const openCategory = useCallback(
    (category: CategorySlug | 'all') => {
      navigate({ name: 'category', category }, true);
    },
    [navigate]
  );

  // Request Bag derived metrics
  const cartCount = useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart]);
  const hasPhysicalItems = useMemo(() => cart.some((i) => !i.product.isDigital), [cart]);

  const addToCart = useCallback(
    (product: Product, qty = 1, customDescription = '') => {
      const trimmed = customDescription.trim();
      setCart((prev) => {
        const existing = prev.find((item) => item.product.id === product.id);
        if (existing) {
          const nextQty = Math.min(product.stock, existing.quantity + qty);
          return prev.map((item) =>
            item.product.id === product.id
              ? {
                  ...item,
                  quantity: nextQty,
                  customDescription: trimmed
                    ? existing.customDescription && existing.customDescription !== trimmed
                      ? `${existing.customDescription}\n${trimmed}`
                      : trimmed
                    : existing.customDescription,
                }
              : item
          );
        }
        return [
          ...prev,
          {
            product,
            quantity: Math.min(product.stock, qty),
            customDescription: trimmed,
          },
        ];
      });
      pushToast({
        title: 'Added to request bag',
        description: `${product.name}${qty > 1 ? ` × ${qty}` : ''} — describe details before submitting.`,
        variant: 'success',
      });
    },
    [pushToast]
  );

  const updateQuantity = useCallback((productId: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((item) => item.product.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(item.product.stock, qty) }
          : item
      )
    );
  }, []);

  const updateItemDescription = useCallback((productId: string, description: string) => {
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, customDescription: description } : item
      )
    );
  }, []);

  const removeFromCart = useCallback(
    (productId: string) => {
      const target = cart.find((i) => i.product.id === productId);
      setCart((prev) => prev.filter((item) => item.product.id !== productId));
      if (target) {
        pushToast({
          title: 'Removed from bag',
          description: target.product.name,
        });
      }
    },
    [cart, pushToast]
  );

  const clearCart = useCallback(() => setCart([]), []);

  const openAuthModal = useCallback(
    (
      mode: 'login' | 'signup' = 'login',
      reason: string | null = null,
      onSuccessRoute: ViewRoute | null = null
    ) => {
      setAuthModalMode(mode);
      setAuthReason(reason);
      setPendingRoute(onSuccessRoute);
      setAuthModalOpen(true);
    },
    []
  );

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setAuthReason(null);
    setPendingRoute(null);
  }, []);

  const proceedToCheckout = useCallback(() => {
    if (cart.length === 0) {
      pushToast({
        title: 'Your bag is empty',
        description: 'Add a product before submitting an order request.',
        variant: 'error',
      });
      return;
    }
    setCartOpen(false);
    if (!currentUser) {
      openAuthModal(
        'login',
        'Please sign in or create an account to describe and submit your order request.',
        { name: 'checkout' }
      );
      return;
    }
    navigate({ name: 'checkout' }, true);
  }, [cart.length, currentUser, navigate, openAuthModal, pushToast]);

  const login = useCallback(
    (email: string, password: string): AuthResult => {
      const normalized = email.trim().toLowerCase();
      if (normalized === ADMIN_EMAIL && password === ADMIN_PASS) {
        setSessionUserId(null);
        setIsAdmin(true);
        setAuthModalOpen(false);
        setPendingRoute(null);
        setAuthReason(null);
        pushToast({
          title: 'Welcome, Admin',
          description: 'Signed in to the Admin Panel.',
          variant: 'success',
        });
        navigate({ name: 'admin' }, true);
        return { ok: true };
      }

      const found = users.find((u) => u.email.toLowerCase() === normalized);
      if (!found) {
        return {
          ok: false,
          error: 'No account found with this email address. Please sign up first.',
        };
      }
      if (found.passwordHash !== hashPassword(password)) {
        return { ok: false, error: 'Incorrect password. Please try again.' };
      }
      setIsAdmin(false);
      setSessionUserId(found.id);
      setAuthModalOpen(false);
      pushToast({
        title: `Welcome back, ${found.fullName.split(' ')[0]}`,
        description: 'You are signed in to Handmade Bliss.',
        variant: 'success',
      });
      if (pendingRoute) {
        const dest = pendingRoute;
        setPendingRoute(null);
        setAuthReason(null);
        navigate(dest, true);
      }
      return { ok: true };
    },
    [navigate, pendingRoute, pushToast, users]
  );

  const signup = useCallback(
    (fullName: string, email: string, phone: string, password: string): AuthResult => {
      const normalized = email.trim().toLowerCase();
      if (normalized === ADMIN_EMAIL) {
        return {
          ok: false,
          error: 'This email address is reserved. Please use Sign In instead.',
        };
      }
      if (users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: 'An account with this email already exists. Please sign in.' };
      }
      const newUser: User = {
        id: `user_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        fullName: fullName.trim(),
        email: normalized,
        phone: phone.trim(),
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString(),
      };
      setUsers((prev) => [newUser, ...prev]);
      setSessionUserId(newUser.id);
      setAuthModalOpen(false);
      pushToast({
        title: 'Account created',
        description: `Welcome to Handmade Bliss, ${newUser.fullName.split(' ')[0]}!`,
        variant: 'success',
      });
      if (pendingRoute) {
        const dest = pendingRoute;
        setPendingRoute(null);
        setAuthReason(null);
        navigate(dest, true);
      }
      return { ok: true };
    },
    [navigate, pendingRoute, pushToast, users]
  );

  const logout = useCallback(() => {
    setSessionUserId(null);
    pushToast({
      title: 'Signed out',
      description: 'See you again soon.',
    });
    if (route.name === 'profile' || route.name === 'checkout' || route.name === 'order-success') {
      navigate({ name: 'home' }, true);
    }
  }, [navigate, pushToast, route.name]);

  const adminLogout = useCallback(() => {
    setIsAdmin(false);
    pushToast({
      title: 'Signed out',
      description: 'You have exited the Admin Panel.',
    });
    navigate({ name: 'home' }, true);
  }, [navigate, pushToast]);

  const updateProfile = useCallback(
    (updates: { fullName: string; phone: string; savedAddress?: Address }) => {
      if (!currentUser) return;
      setUsers((prev) =>
        prev.map((u) =>
          u.id === currentUser.id
            ? {
                ...u,
                fullName: updates.fullName.trim(),
                phone: updates.phone.trim(),
                savedAddress: updates.savedAddress ?? u.savedAddress,
              }
            : u
        )
      );
      pushToast({
        title: 'Profile updated',
        description: 'Your changes have been saved.',
        variant: 'success',
      });
    },
    [currentUser, pushToast]
  );

  const allOrders = useMemo(
    () =>
      [...orders].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    [orders]
  );

  const pendingReviewCount = useMemo(
    () => orders.filter((o) => o.status === 'Pending Review').length,
    [orders]
  );

  const userOrders = useMemo(() => {
    if (!currentUser) return [];
    return allOrders.filter((o) => o.userId === currentUser.id);
  }, [allOrders, currentUser]);

  const placedOrders = useMemo(
    () => userOrders.filter((o) => ACTIVE_STATUSES.includes(o.status)),
    [userOrders]
  );

  const completedOrders = useMemo(
    () => userOrders.filter((o) => !ACTIVE_STATUSES.includes(o.status)),
    [userOrders]
  );

  const quotedOrdersCount = useMemo(
    () => userOrders.filter((o) => o.status === 'Quoted').length,
    [userOrders]
  );

  const unreviewedDeliveredCount = useMemo(
    () =>
      userOrders.filter(
        (o) => (o.status === 'Delivered' || o.status === 'Completed') && !o.review
      ).length,
    [userOrders]
  );

  const userStreak = useMemo(
    () =>
      getUserOrderStreak(orders, currentUser?.id, settings ?? DEFAULT_STUDIO_SETTINGS, {
        email: currentUser?.email,
        spinRewards,
      }),
    [orders, currentUser?.id, currentUser?.email, settings, spinRewards]
  );

  // Record a won discount from the Lucky Spin Wheel (5% to 50% OFF)
  const spinLuckyWheel = useCallback(
    (discountPercent: number): SpinReward | null => {
      if (!currentUser) return null;
      const currentStreak = getUserOrderStreak(
        orders,
        currentUser.id,
        settings ?? DEFAULT_STUDIO_SETTINGS,
        { email: currentUser.email, spinRewards }
      );
      if (!currentStreak.canSpin) return null;

      const safePct = Math.max(5, Math.min(50, Math.round(discountPercent)));
      const newReward: SpinReward = {
        id: `spin_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        userId: currentUser.id,
        discountPercent: safePct,
        wonAt: new Date().toISOString(),
        status: 'available',
      };
      setSpinRewards((prev) => [newReward, ...prev]);
      pushToast({
        title: `You won ${safePct}% OFF! 🎉`,
        description: `Your Lucky Spin discount is saved and will apply automatically on your next order quote.`,
        variant: 'success',
      });
      return newReward;
    },
    [currentUser, orders, pushToast, settings, spinRewards]
  );

  // Step 1: Customer submits custom order request (no price, no payment yet)
  const submitOrderRequest = useCallback(
    (payload: SubmitOrderRequestPayload): Order | null => {
      if (!currentUser || cart.length === 0) return null;
      const orderId = `HB-${Math.floor(10000 + Math.random() * 89999)}`;
      const physical = cart.some((i) => !i.product.isDigital);
      const now = new Date().toISOString();
      const currentStreak = getUserOrderStreak(
        orders,
        currentUser.id,
        settings ?? DEFAULT_STUDIO_SETTINGS,
        { email: currentUser.email, spinRewards }
      );
      const activeSpinReward = currentStreak.activeReward;

      const newOrder: Order = {
        id: orderId,
        userId: currentUser.id,
        customerName: payload.fullName.trim(),
        createdAt: now,
        updatedAt: now,
        status: 'Pending Review',
        items: cart.map((i) => ({
          productId: i.product.id,
          name: i.product.name,
          category: i.product.category,
          quantity: i.quantity,
          artwork: i.product.artwork,
          isDigital: i.product.isDigital,
          customDescription: i.customDescription.trim(),
        })),
        giftWrap: physical && payload.giftWrap,
        orderDescription: payload.orderDescription.trim(),
        preferredDeadline: payload.preferredDeadline?.trim() || undefined,
        hasPhysicalItems: physical,
        contactEmail: payload.contactEmail.trim(),
        contactPhone: payload.contactPhone.trim(),
        shippingAddress: payload.shippingAddress,
        estimatedDelivery: 'Awaiting studio quote',
        spinRewardId: activeSpinReward?.id,
        discountPercent: activeSpinReward?.discountPercent,
      };

      setOrders((prev) => [newOrder, ...prev]);

      if (activeSpinReward) {
        setSpinRewards((prev) =>
          prev.map((r) =>
            r.id === activeSpinReward.id
              ? { ...r, status: 'reserved', orderId }
              : r
          )
        );
      }

      if (payload.shippingAddress) {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === currentUser.id ? { ...u, savedAddress: payload.shippingAddress } : u
          )
        );
      }

      setCart([]);
      pushToast({
        title: activeSpinReward
          ? `Request ${orderId} submitted with ${activeSpinReward.discountPercent}% OFF!`
          : `Request ${orderId} submitted`,
        description: activeSpinReward
          ? `Your Lucky Spin discount (${activeSpinReward.discountPercent}% off items) is reserved for your quote.`
          : 'Our studio will review your description and send a price quote.',
        variant: 'success',
      });
      navigate({ name: 'order-success', orderId }, true);
      return newOrder;
    },
    [cart, currentUser, navigate, orders, pushToast, settings, spinRewards]
  );

  // Step 2a: Admin accepts request and sets custom price quote
  const quoteOrder = useCallback(
    (orderId: string, payload: AdminQuotePayload) => {
      const target = orders.find((o) => o.id === orderId);
      const rewardApplied = Boolean(
        payload.freeShippingRewardApplied ?? target?.freeShippingRewardApplied
      );
      const effectiveShippingFee = rewardApplied ? 0 : payload.shippingFee;

      const discountPercent =
        payload.discountPercent ?? target?.discountPercent ?? target?.quote?.discountPercent ?? 0;
      const safeDiscountPercent =
        discountPercent > 0 ? Math.min(50, Math.round(discountPercent)) : 0;
      const discountAmount =
        safeDiscountPercent > 0
          ? payload.discountAmount ?? calculateDiscountAmount(payload.itemsPrice, safeDiscountPercent)
          : 0;
      const spinRewardId = payload.spinRewardId ?? target?.spinRewardId ?? target?.quote?.spinRewardId;
      const discountedItemsPrice = Math.max(0, payload.itemsPrice - discountAmount);
      const total = discountedItemsPrice + effectiveShippingFee;
      const now = new Date().toISOString();
      const quote: OrderQuote = {
        itemsPrice: payload.itemsPrice,
        shippingFee: effectiveShippingFee,
        discountPercent: safeDiscountPercent > 0 ? safeDiscountPercent : undefined,
        discountAmount: discountAmount > 0 ? discountAmount : undefined,
        spinRewardId: safeDiscountPercent > 0 ? spinRewardId : undefined,
        total,
        adminNote: payload.adminNote.trim(),
        estimatedDelivery: payload.estimatedDelivery.trim(),
        quotedAt: now,
        freeShippingRewardApplied: rewardApplied || undefined,
        waivedShippingFee: rewardApplied
          ? payload.waivedShippingFee ?? (settings?.defaultShippingFee ?? DEFAULT_STUDIO_SETTINGS.defaultShippingFee)
          : undefined,
      };
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: 'Quoted',
                quote,
                spinRewardId: quote.spinRewardId ?? o.spinRewardId,
                discountPercent: quote.discountPercent,
                discountAmount: quote.discountAmount,
                freeShippingRewardApplied: rewardApplied || undefined,
                rejectionReason: undefined,
                estimatedDelivery: quote.estimatedDelivery || o.estimatedDelivery,
                updatedAt: now,
              }
            : o
        )
      );
      if (spinRewardId && safeDiscountPercent > 0) {
        setSpinRewards((prev) =>
          prev.map((r) =>
            r.id === spinRewardId ? { ...r, status: 'reserved', orderId } : r
          )
        );
      }
      const { advanceAmount } = getPaymentBreakdown(total);
      pushToast({
        title: `Quote sent for ${orderId}`,
        description:
          safeDiscountPercent > 0
            ? `${safeDiscountPercent}% Lucky Spin discount (-₹${discountAmount.toLocaleString('en-IN')}) applied! Waiting for 50% advance (₹${advanceAmount.toLocaleString('en-IN')}).`
            : rewardApplied
            ? `Free shipping reward applied! Waiting for 50% advance (₹${advanceAmount.toLocaleString('en-IN')}) of ₹${total.toLocaleString('en-IN')}.`
            : `Waiting for customer to pay 50% advance (₹${advanceAmount.toLocaleString('en-IN')}) of ₹${total.toLocaleString('en-IN')}.`,
        variant: 'success',
      });
    },
    [orders, pushToast, settings]
  );

  // Step 2b: Admin rejects request with reason
  const rejectOrder = useCallback(
    (orderId: string, reason: string) => {
      const now = new Date().toISOString();
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: 'Rejected',
                rejectionReason: reason.trim(),
                updatedAt: now,
                estimatedDelivery: 'Request declined by studio',
              }
            : o
        )
      );
      // Release any reserved Lucky Spin discount back to the customer
      setSpinRewards((prev) =>
        prev.map((r) =>
          r.orderId === orderId && r.status === 'reserved'
            ? { ...r, status: 'available', orderId: undefined }
            : r
        )
      );
      pushToast({
        title: `Order ${orderId} rejected`,
        description: 'The customer can view your reason in their order history.',
      });
    },
    [pushToast]
  );

  // Step 3a: Customer pays 50% advance, submits UTR/payment, and confirms final order
  const confirmQuotedOrder = useCallback(
    (orderId: string, payload: ConfirmQuotePayload) => {
      const now = new Date().toISOString();
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== orderId || !o.quote) return o;
          const breakdown = getPaymentBreakdown(o.quote.total);
          return {
            ...o,
            status: 'Confirmed',
            paymentMethod: payload.paymentMethod,
            paymentLabel: payload.paymentLabel,
            utrNumber: payload.utrNumber?.trim() || undefined,
            advanceAmount: payload.advanceAmount ?? breakdown.advanceAmount,
            remainingAmount: payload.remainingAmount ?? breakdown.remainingAmount,
            customerNote: payload.customerNote?.trim() || undefined,
            confirmedAt: now,
            updatedAt: now,
          };
        })
      );
      pushToast({
        title: `Order ${orderId} confirmed!`,
        description: payload.utrNumber
          ? `50% advance submitted (UTR: ${payload.utrNumber}). Our studio will verify and start crafting your order.`
          : '50% advance recorded. Your custom order is now ready to be crafted.',
        variant: 'success',
      });
    },
    [pushToast]
  );

  // Step 3b: Customer pays remaining 50% balance before product is out for shipping
  const payRemainingBalance = useCallback(
    (orderId: string, payload: PayBalancePayload) => {
      const now = new Date().toISOString();
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== orderId || !o.quote) return o;
          const breakdown = getPaymentBreakdown(o.quote.total);
          return {
            ...o,
            advanceAmount: o.advanceAmount ?? breakdown.advanceAmount,
            remainingAmount: o.remainingAmount ?? breakdown.remainingAmount,
            balancePaid: true,
            balancePaymentMethod: payload.paymentMethod,
            balancePaymentLabel: payload.paymentLabel,
            balanceUtrNumber: payload.utrNumber?.trim() || undefined,
            balancePaidAt: now,
            updatedAt: now,
          };
        })
      );
      pushToast({
        title: `Remaining balance paid for ${orderId}!`,
        description: payload.utrNumber
          ? `Balance UTR ${payload.utrNumber} submitted. Your order is cleared for shipping.`
          : 'Full payment complete. Your order is cleared for shipping.',
        variant: 'success',
      });
    },
    [pushToast]
  );

  // Step 3c: Customer declines the quoted price
  const declineQuotedOrder = useCallback(
    (orderId: string, reason?: string) => {
      const now = new Date().toISOString();
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: 'Declined',
                customerNote: reason?.trim() || 'Customer declined the quoted price.',
                updatedAt: now,
                estimatedDelivery: 'Quote declined by customer',
              }
            : o
        )
      );
      // Release any reserved Lucky Spin discount back to the customer
      setSpinRewards((prev) =>
        prev.map((r) =>
          r.orderId === orderId && r.status === 'reserved'
            ? { ...r, status: 'available', orderId: undefined }
            : r
        )
      );
      pushToast({
        title: `Quote declined for ${orderId}`,
        description: 'No payment was charged. You can submit a new request anytime.',
      });
    },
    [pushToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      const target = orders.find((o) => o.id === orderId);
      if (
        target &&
        target.quote &&
        !target.balancePaid &&
        (status === 'Shipped' || status === 'Delivered' || status === 'Completed')
      ) {
        pushToast({
          title: `Remaining 50% payment required`,
          description: `Order ${orderId} cannot move to ${status} until the customer pays the remaining balance.`,
          variant: 'error',
        });
        return;
      }
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status,
                updatedAt: new Date().toISOString(),
                estimatedDelivery:
                  status === 'Delivered' || status === 'Completed'
                    ? `Received ${new Date().toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}`
                    : o.estimatedDelivery,
              }
            : o
        )
      );
      if (status === 'Delivered' || status === 'Completed') {
        setSpinRewards((prev) =>
          prev.map((r) => (r.orderId === orderId ? { ...r, status: 'redeemed' } : r))
        );
      } else if (status === 'Rejected' || status === 'Declined') {
        setSpinRewards((prev) =>
          prev.map((r) =>
            r.orderId === orderId && r.status === 'reserved'
              ? { ...r, status: 'available', orderId: undefined }
              : r
          )
        );
      }
      pushToast({
        title: `Order ${orderId} updated`,
        description: `Status updated to ${status}.`,
        variant: 'success',
      });
    },
    [orders, pushToast]
  );

  const submitOrderReview = useCallback(
    (orderId: string, review: Omit<OrderReview, 'submittedAt'>) => {
      const savedReview: OrderReview = {
        ...review,
        message: review.message.trim(),
        submittedAt: new Date().toISOString(),
      };
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                review: savedReview,
                updatedAt: savedReview.submittedAt,
              }
            : o
        )
      );
      pushToast({
        title: 'Your floral note is sealed 💌',
        description: `Thank you for reviewing order ${orderId}!`,
        variant: 'success',
      });
    },
    [pushToast]
  );

  const getOrderById = useCallback(
    (orderId: string) => orders.find((o) => o.id === orderId),
    [orders]
  );

  // Catalog CRUD (reflected immediately across storefront)
  const addProduct = useCallback(
    (data: Omit<Product, 'id'>): Product => {
      const prefix =
        data.category === 'handmade' ? 'hm' : data.category === 'digital' ? 'dg' : 'rs';
      const newProduct: Product = {
        ...data,
        id: `${prefix}-${Date.now().toString(36)}`,
      };
      setProducts((prev) => [newProduct, ...prev]);
      pushToast({
        title: 'Product added',
        description: `${newProduct.name} is now live in the catalog.`,
        variant: 'success',
      });
      return newProduct;
    },
    [pushToast]
  );

  const updateProduct = useCallback(
    (updated: Product) => {
      setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setCart((prev) =>
        prev.map((item) =>
          item.product.id === updated.id ? { ...item, product: updated } : item
        )
      );
      pushToast({
        title: 'Product updated',
        description: `Saved changes to ${updated.name}.`,
        variant: 'success',
      });
    },
    [pushToast]
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      const target = products.find((p) => p.id === productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      setCart((prev) => prev.filter((item) => item.product.id !== productId));
      if (target) {
        pushToast({
          title: 'Product removed',
          description: `${target.name} has been deleted from the catalog.`,
        });
      }
    },
    [products, pushToast]
  );

  const adjustProductStock = useCallback((productId: string, delta: number) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId ? { ...p, stock: Math.max(0, p.stock + delta) } : p
      )
    );
  }, []);

  const resetProducts = useCallback(() => {
    setProducts(PRODUCTS);
    pushToast({
      title: 'Catalog reset',
      description: `Restored all ${PRODUCTS.length} default products.`,
      variant: 'success',
    });
  }, [pushToast]);

  const updateSettings = useCallback(
    (next: Partial<StudioSettings>) => {
      setSettings((prev) => ({ ...prev, ...next }));
      pushToast({
        title: 'Studio settings saved',
        description: 'Your preferences have been updated.',
        variant: 'success',
      });
    },
    [pushToast]
  );

  const deleteOrder = useCallback(
    (orderId: string) => {
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      setSpinRewards((prev) =>
        prev.map((r) =>
          r.orderId === orderId && r.status === 'reserved'
            ? { ...r, status: 'available', orderId: undefined }
            : r
        )
      );
      pushToast({
        title: `Order ${orderId} deleted`,
        description: 'The order record has been removed.',
      });
    },
    [pushToast]
  );

  const hasSampleData = useMemo(
    () =>
      orders.some((o) => o.isSample) ||
      users.some((u) => u.id.startsWith('sample_user_')) ||
      chatMessages.some((m) => m.isSample),
    [orders, users, chatMessages]
  );

  const loadDemoData = useCallback(() => {
    const sampleUsers = buildSampleUsers();
    const sampleOrders = buildSampleOrders();
    const sampleMessages = buildSampleChatMessages();
    setUsers((prev) => {
      const ids = new Set(prev.map((u) => u.id));
      return [...prev, ...sampleUsers.filter((u) => !ids.has(u.id))];
    });
    setOrders((prev) => {
      const ids = new Set(prev.map((o) => o.id));
      return [...sampleOrders.filter((o) => !ids.has(o.id)), ...prev];
    });
    setChatMessages((prev) => {
      const ids = new Set(prev.map((m) => m.id));
      return [...prev, ...sampleMessages.filter((m) => !ids.has(m.id))];
    });
    pushToast({
      title: 'Sample studio data loaded',
      description: `Added ${sampleOrders.length} demo orders, ${sampleUsers.length} customers & sample chats.`,
      variant: 'success',
    });
  }, [pushToast]);

  const clearDemoData = useCallback(() => {
    setOrders((prev) => prev.filter((o) => !o.isSample));
    setUsers((prev) => prev.filter((u) => !u.id.startsWith('sample_user_')));
    setChatMessages((prev) => prev.filter((m) => !m.isSample));
    setSpinRewards((prev) => prev.filter((r) => !r.userId.startsWith('sample_user_')));
    pushToast({
      title: 'Sample data cleared',
      description: 'All demo orders, sample customers, and demo chats were removed.',
    });
  }, [pushToast]);

  // --- WhatsApp-style Live Chat actions ---
  const userUnreadChatCount = useMemo(() => {
    if (!currentUser) return 0;
    return chatMessages.filter(
      (m) => m.userId === currentUser.id && m.sender === 'admin' && !m.readAt && !m.deleted
    ).length;
  }, [chatMessages, currentUser]);

  const adminUnreadChatCount = useMemo(
    () =>
      chatMessages.filter((m) => m.sender === 'user' && !m.readAt && !m.deleted).length,
    [chatMessages]
  );

  const openUserChat = useCallback((orderId?: string | null) => {
    if (orderId) setUserChatDraftOrderId(orderId);
    setUserChatOpen(true);
  }, []);

  const closeUserChat = useCallback(() => {
    setUserChatOpen(false);
  }, []);

  const clearUserChatDraftOrderId = useCallback(() => {
    setUserChatDraftOrderId(null);
  }, []);

  const openAdminChat = useCallback(
    (userId: string, orderId?: string | null) => {
      setAdminChatTarget({ userId, orderId: orderId ?? null });
      navigate({ name: 'admin', section: 'messages' }, true);
    },
    [navigate]
  );

  const clearAdminChatTarget = useCallback(() => {
    setAdminChatTarget(null);
  }, []);

  const sendChatMessage = useCallback(
    (payload: SendChatMessagePayload): ChatMessage | null => {
      const trimmed = payload.text.trim();
      if (!trimmed && !payload.attachment && !payload.orderId) return null;
      const now = new Date().toISOString();
      const msg: ChatMessage = {
        id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        userId: payload.userId,
        sender: payload.sender,
        text: trimmed,
        createdAt: now,
        deliveredAt: now,
        orderId: payload.orderId || undefined,
        replyToId: payload.replyToId || undefined,
        attachment: payload.attachment,
      };
      setChatMessages((prev) => [...prev, msg]);
      // Clear typing indicator for sender
      setChatTyping((prev) => {
        const entry = prev[payload.userId];
        if (!entry || !entry[payload.sender]) return prev;
        return {
          ...prev,
          [payload.userId]: { ...entry, [payload.sender]: undefined },
        };
      });
      return msg;
    },
    []
  );

  const toggleMessageReaction = useCallback(
    (messageId: string, emoji: string, actor: ChatSender) => {
      setChatMessages((prev) =>
        prev.map((m) => {
          if (m.id !== messageId || m.deleted) return m;
          const existing = m.reactions ?? [];
          const mine = existing.find((r) => r.by === actor);
          let next;
          if (mine && mine.emoji === emoji) {
            next = existing.filter((r) => r.by !== actor);
          } else {
            next = [...existing.filter((r) => r.by !== actor), { emoji, by: actor }];
          }
          return { ...m, reactions: next.length > 0 ? next : undefined };
        })
      );
    },
    []
  );

  const deleteChatMessage = useCallback((messageId: string, actor: ChatSender) => {
    setChatMessages((prev) =>
      prev.map((m) =>
        m.id === messageId && m.sender === actor
          ? {
              ...m,
              deleted: true,
              text: '',
              attachment: undefined,
              reactions: undefined,
            }
          : m
      )
    );
  }, []);

  const markConversationRead = useCallback((userId: string, reader: ChatSender) => {
    const targetSender: ChatSender = reader === 'admin' ? 'user' : 'admin';
    const now = new Date().toISOString();
    setChatMessages((prev) => {
      let changed = false;
      const next = prev.map((m) => {
        if (m.userId === userId && m.sender === targetSender && !m.readAt) {
          changed = true;
          return { ...m, deliveredAt: m.deliveredAt ?? now, readAt: now };
        }
        return m;
      });
      return changed ? next : prev;
    });
  }, []);

  const setTypingStatus = useCallback(
    (userId: string, actor: ChatSender, isTyping: boolean) => {
      setChatTyping((prev) => {
        const entry = prev[userId] ?? {};
        const nextVal = isTyping ? Date.now() : undefined;
        if (entry[actor] === undefined && nextVal === undefined) return prev;
        return {
          ...prev,
          [userId]: { ...entry, [actor]: nextVal },
        };
      });
    },
    []
  );

  const togglePinConversation = useCallback((userId: string) => {
    setChatMeta((prev) => {
      const current = prev[userId] ?? { userId };
      return { ...prev, [userId]: { ...current, pinned: !current.pinned } };
    });
  }, []);

  const toggleMuteConversation = useCallback((userId: string) => {
    setChatMeta((prev) => {
      const current = prev[userId] ?? { userId };
      return { ...prev, [userId]: { ...current, muted: !current.muted } };
    });
  }, []);

  const value: StoreContextValue = {
    route,
    navigate,
    openCategory,
    cart,
    cartCount,
    hasPhysicalItems,
    cartOpen,
    setCartOpen,
    addToCart,
    updateQuantity,
    updateItemDescription,
    removeFromCart,
    clearCart,
    proceedToCheckout,
    currentUser,
    authModalOpen,
    authModalMode,
    authReason,
    openAuthModal,
    closeAuthModal,
    login,
    signup,
    logout,
    updateProfile,
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    adjustProductStock,
    resetProducts,
    settings: settings ?? DEFAULT_STUDIO_SETTINGS,
    updateSettings,
    isAdmin,
    users,
    adminLogout,
    deleteOrder,
    loadDemoData,
    clearDemoData,
    hasSampleData,
    allOrders,
    pendingReviewCount,
    userOrders,
    placedOrders,
    completedOrders,
    quotedOrdersCount,
    unreviewedDeliveredCount,
    userStreak,
    spinRewards,
    spinLuckyWheel,
    submitOrderRequest,
    quoteOrder,
    rejectOrder,
    confirmQuotedOrder,
    payRemainingBalance,
    declineQuotedOrder,
    updateOrderStatus,
    submitOrderReview,
    getOrderById,
    selectedProduct,
    setSelectedProduct,
    chatMessages,
    chatMeta,
    chatTyping,
    userUnreadChatCount,
    adminUnreadChatCount,
    userChatOpen,
    userChatDraftOrderId,
    openUserChat,
    closeUserChat,
    clearUserChatDraftOrderId,
    adminChatTarget,
    openAdminChat,
    clearAdminChatTarget,
    sendChatMessage,
    toggleMessageReaction,
    deleteChatMessage,
    markConversationRead,
    setTypingStatus,
    togglePinConversation,
    toggleMuteConversation,
    toasts,
    pushToast,
    dismissToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
