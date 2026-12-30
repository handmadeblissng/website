import {
  CartItem,
  ChatConversationMeta,
  ChatMessage,
  ChatTypingState,
  Order,
  Product,
  SpinReward,
  StudioSettings,
  User,
} from '../types';

// Versioned keys (_v3 for custom-quote order flow) so old fixed-price records never conflict
export const STORAGE_KEYS = {
  users: 'hb_users_v2',
  session: 'hb_session_user_id_v2',
  adminSession: 'hb_admin_session_v3',
  cart: 'hb_cart_v3',
  orders: 'hb_orders_v3',
  products: 'hb_products_v4',
  settings: 'hb_settings_v3',
  chatMessages: 'hb_chat_messages_v1',
  chatMeta: 'hb_chat_meta_v1',
  chatTyping: 'hb_chat_typing_v1',
  spinRewards: 'hb_spin_rewards_v1',
};
const KEYS = STORAGE_KEYS;

export const DEFAULT_STUDIO_SETTINGS: StudioSettings = {
  studioName: 'Handmade Bliss',
  tagline: 'Our Service Is All That You Need',
  contactEmail: 'care@handmadebliss.in',
  defaultShippingFee: 79,
  physicalLeadTime: '5–7 business days after confirmation',
  digitalLeadTime: '2–3 days after confirmation',
  acceptingOrders: true,
  announcement: 'Pan-India Delivery • Custom Quoted Orders',
  streakEnabled: true,
  streakTargetOrders: 5,
};

/** Deterministic client-side password hash stored locally in browser */
export function hashPassword(password: string): string {
  let hash = 5381;
  const salted = `hb_salt_${password}_bliss`;
  for (let i = 0; i < salted.length; i++) {
    hash = (hash * 33) ^ salted.charCodeAt(i);
  }
  return `hb_${(hash >>> 0).toString(16)}`;
}

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export function loadUsers(): User[] {
  return safeRead<User[]>(KEYS.users, []);
}

export function saveUsers(users: User[]): void {
  safeWrite(KEYS.users, users);
}

export function loadSessionUserId(): string | null {
  return safeRead<string | null>(KEYS.session, null);
}

export function saveSessionUserId(id: string | null): void {
  safeWrite(KEYS.session, id);
}

export function loadCart(): CartItem[] {
  return safeRead<CartItem[]>(KEYS.cart, []);
}

export function saveCart(items: CartItem[]): void {
  safeWrite(KEYS.cart, items);
}

export function loadOrders(): Order[] {
  return safeRead<Order[]>(KEYS.orders, []);
}

export function saveOrders(orders: Order[]): void {
  safeWrite(KEYS.orders, orders);
}

export function loadAdminSession(): boolean {
  return safeRead<boolean>(KEYS.adminSession, false);
}

export function saveAdminSession(isAdmin: boolean): void {
  safeWrite(KEYS.adminSession, isAdmin);
}

export function loadProducts(fallback: Product[]): Product[] {
  const saved = safeRead<Product[] | null>(KEYS.products, null);
  return saved && Array.isArray(saved) && saved.length > 0 ? saved : fallback;
}

export function saveProducts(products: Product[]): void {
  safeWrite(KEYS.products, products);
}

export function loadSettings(): StudioSettings {
  const saved = safeRead<Partial<StudioSettings> | null>(KEYS.settings, null);
  return saved ? { ...DEFAULT_STUDIO_SETTINGS, ...saved } : DEFAULT_STUDIO_SETTINGS;
}

export function saveSettings(settings: StudioSettings): void {
  safeWrite(KEYS.settings, settings);
}

export function loadChatMessages(): ChatMessage[] {
  return safeRead<ChatMessage[]>(KEYS.chatMessages, []);
}

export function saveChatMessages(messages: ChatMessage[]): void {
  safeWrite(KEYS.chatMessages, messages);
}

export function loadChatMeta(): Record<string, ChatConversationMeta> {
  return safeRead<Record<string, ChatConversationMeta>>(KEYS.chatMeta, {});
}

export function saveChatMeta(meta: Record<string, ChatConversationMeta>): void {
  safeWrite(KEYS.chatMeta, meta);
}

export function loadChatTyping(): ChatTypingState {
  return safeRead<ChatTypingState>(KEYS.chatTyping, {});
}

export function saveChatTyping(typing: ChatTypingState): void {
  safeWrite(KEYS.chatTyping, typing);
}

export function loadSpinRewards(): SpinReward[] {
  return safeRead<SpinReward[]>(KEYS.spinRewards, []);
}

export function saveSpinRewards(rewards: SpinReward[]): void {
  safeWrite(KEYS.spinRewards, rewards);
}
