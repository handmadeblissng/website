import { ChatAttachment } from '../types';

export function formatChatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatConversationTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfTarget = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const diffDays = Math.round((startOfToday - startOfTarget) / 86400000);

  if (diffDays === 0) return formatChatTime(iso);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) {
    return date.toLocaleDateString('en-IN', { weekday: 'short' });
  }
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
  });
}

export function formatDateSeparator(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfTarget = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const diffDays = Math.round((startOfToday - startOfTarget) / 86400000);

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function isSameDay(a: string, b: string): boolean {
  const da = new Date(a);
  const db = new Date(b);
  return (
    da.getFullYear() === db.getFullYear() &&
    da.getMonth() === db.getMonth() &&
    da.getDate() === db.getDate()
  );
}

/** Compress an uploaded image client-side so it fits safely in localStorage. */
export async function compressChatImage(file: File): Promise<ChatAttachment> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        const maxDim = 960;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
        resolve({
          type: 'image',
          name: file.name,
          dataUrl,
        });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/** Subtle two-note studio chime played via Web Audio API on new incoming message. */
export function playChatChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const note = (freq: number, start: number, dur: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.07, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    };

    note(659.25, now, 0.14); // E5
    note(880, now + 0.11, 0.2); // A5
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 500);
  } catch {
    // ignore autoplay / audio context restrictions
  }
}

export const QUICK_EMOJIS = [
  '😊', '❤️', '🙏', '✨', '👍', '🎉', '🌸', '💌',
  '😍', '🥳', '💯', '👌', '📦', '🚚', '🎨', '💖',
  '🤗', '🌟', '✅', '🎁', '💐', '🕯️', '🥂', '🥰',
];

export const REACTION_EMOJIS = ['❤️', '👍', '😊', '✨', '🙏'];

export const ADMIN_QUICK_REPLIES = [
  'Hi! Thanks for messaging Handmade Bliss 🌸 How can we help with your custom piece?',
  'Your quote is ready to review in your Placed Orders tab! Let us know if you have any tweaks.',
  'Could you share a quick reference photo or color preference so we get every detail right?',
  'We’ve started crafting your piece with love ✨ I’ll share progress photos soon.',
  'Your order is packed safely and ready to ship! Please confirm the 50% balance when convenient.',
  'Thank you so much for supporting our studio! 💌',
];

export const USER_QUICK_REPLIES = [
  'Hi! I have a question about a custom order.',
  'Can we customize the colors and text?',
  'When is the earliest possible delivery?',
  'Can I share a reference image?',
];
