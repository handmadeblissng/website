import { ArtworkKey, CategorySlug, OrderStatus } from '../../types';

export const STATUS_BADGE: Record<OrderStatus, string> = {
  'Pending Review': 'bg-[#6d2932]/15 text-[#561c24] border border-[#6d2932]/35',
  Quoted: 'bg-[#561c24] text-[#E8d8c4]',
  Confirmed: 'bg-[#561c24] text-[#E8d8c4]',
  Processing: 'bg-[#6d2932] text-[#E8d8c4]',
  Shipped: 'bg-[#6d2932] text-[#E8d8c4]',
  Delivered: 'bg-[#561c24]/90 text-[#E8d8c4]',
  Completed: 'bg-[#561c24]/90 text-[#E8d8c4]',
  Rejected: 'bg-[#3d1218]/15 text-[#3d1218] border border-[#3d1218]/35',
  Declined: 'bg-[#a89680]/25 text-[#561c24] border border-[#a89680]',
};

export const ALL_ORDER_STATUSES: OrderStatus[] = [
  'Pending Review',
  'Quoted',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Completed',
  'Rejected',
  'Declined',
];

export const CONFIRMED_STATUSES: OrderStatus[] = [
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Completed',
];

export const ARTWORK_BY_CATEGORY: Record<CategorySlug, ArtworkKey[]> = {
  handmade: [
    'working-model',
    'demo-model',
    'gift-hamper',
    'minimal-decor-file',
    'heavy-decor-file',
    'poster',
    'cards',
    'artificial-bouquets',
    'canvas-painting',
    'customised-journals',
    'customised-banners',
    'wedding-hampers',
    'handmade-magazines',
    'customised-ring-platter',
    'keychains',
    'mystery-accessory-jars',
    'bag-charms',
    'letters-envelopes',
  ],
  digital: [
    'ppt',
    'flyers',
    'pamphlets',
    'digital-cards',
    'ebook-cover',
    'digital-scrapbook',
    'infographics',
    'e-magazines',
    'brand-websites',
    'brand-social-media',
  ],
  resin: [
    'earrings',
    'pendants',
    'bookmarks',
    'bracelet',
    'keyrings',
    'preserving-moments-hampers',
    'resin-coasters',
    'resin-photo-frames',
    'resin-name-plates',
    'resin-wallart',
    'trinket-tray',
    'paper-weights',
  ],
  lippan: [
    'lippan-diya-holders',
    'lippan-wall-decor',
    'lippan-photo-frames',
    'lippan-tilak-platter',
    'lippan-rangoli',
    'lippan-chauki',
  ],
};

export function formatArtworkLabel(key: ArtworkKey): string {
  return key
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function downloadFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
