import React from 'react';
import { ArtworkKey } from '../types';

interface ProductArtworkProps {
  artwork: ArtworkKey;
  alt: string;
  className?: string;
}

// Keep only the generated studio photographs that genuinely match the user's product list
const PHOTO_MAP: Partial<Record<ArtworkKey, string>> = {
  'trinket-tray': '/images/ring-dish.jpg',
  'poster': '/images/wall-art.jpg',
  'customised-journals': '/images/daily-planner.jpg',
};

export const ProductArtwork: React.FC<ProductArtworkProps> = ({
  artwork,
  alt,
  className = '',
}) => {
  const photo = PHOTO_MAP[artwork];

  if (photo) {
    return (
      <img
        src={photo}
        alt={alt}
        loading="lazy"
        className={`h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105 ${className}`}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={`relative h-full w-full overflow-hidden transition-transform duration-700 ease-out group-hover:scale-105 ${className}`}
    >
      {renderArtworkSvg(artwork)}
    </div>
  );
};

function renderArtworkSvg(artwork: ArtworkKey): React.ReactNode {
  switch (artwork) {
    // ════════════════════ HANDMADE ════════════════════
    case 'working-model':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#E8d8c4" />
          <polygon points="48,292 352,292 332,330 68,330" fill="#561c24" />
          <polygon points="68,266 332,266 352,292 48,292" fill="#c7b7a3" />
          {/* Gear 1 */}
          <g transform="translate(155 185)">
            <circle r="56" fill="#6d2932" stroke="#561c24" strokeWidth="6" strokeDasharray="16 12" />
            <circle r="38" fill="#E8d8c4" />
            <circle r="14" fill="#561c24" />
          </g>
          {/* Gear 2 */}
          <g transform="translate(248 148)">
            <circle r="40" fill="#561c24" stroke="#6d2932" strokeWidth="5" strokeDasharray="12 10" />
            <circle r="24" fill="#E8d8c4" />
            <circle r="9" fill="#6d2932" />
          </g>
          {/* Circuit trace & indicator */}
          <path d="M100 280 L100 245 L155 245 L155 199" fill="none" stroke="#561c24" strokeWidth="4" />
          <path d="M248 188 L248 250 L292 250 L292 280" fill="none" stroke="#6d2932" strokeWidth="4" />
          <circle cx="292" cy="232" r="14" fill="#E8d8c4" stroke="#561c24" strokeWidth="3" />
          <circle cx="292" cy="232" r="6" fill="#6d2932" />
          <rect x="82" y="298" width="110" height="12" rx="4" fill="#E8d8c4" opacity="0.85" />
        </svg>
      );

    case 'demo-model':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#c7b7a3" />
          <ellipse cx="200" cy="306" rx="146" ry="28" fill="#561c24" opacity="0.24" />
          <polygon points="56,282 200,322 344,282 200,242" fill="#561c24" />
          {/* Architectural block 1 */}
          <polygon points="106,258 182,282 182,162 106,138" fill="#E8d8c4" />
          <polygon points="182,282 240,262 240,142 182,162" fill="#d9c9b5" />
          <polygon points="106,138 164,118 240,142 182,162" fill="#f3e8d8" />
          {/* Architectural tower */}
          <polygon points="210,270 278,252 278,96 210,114" fill="#6d2932" />
          <polygon points="278,252 308,266 308,110 278,96" fill="#561c24" />
          <polygon points="210,114 240,100 308,110 278,96" fill="#c7b7a3" />
          {/* Windows */}
          {[164, 198, 232].map((y) => (
            <rect key={y} x="122" y={y} width="44" height="14" rx="2" fill="#6d2932" opacity="0.55" />
          ))}
          {[132, 166, 200].map((y) => (
            <rect key={y} x="226" y={y} width="34" height="16" rx="2" fill="#E8d8c4" opacity="0.72" />
          ))}
        </svg>
      );

    case 'gift-hamper':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#E8d8c4" />
          <circle cx="200" cy="196" r="142" fill="#c7b7a3" opacity="0.45" />
          <ellipse cx="200" cy="316" rx="126" ry="18" fill="#561c24" opacity="0.2" />
          {/* Hamper box base */}
          <rect x="86" y="192" width="228" height="118" rx="10" fill="#561c24" />
          <rect x="76" y="168" width="248" height="32" rx="6" fill="#6d2932" />
          {/* Items peeking out */}
          <rect x="108" y="114" width="54" height="62" rx="6" fill="#c7b7a3" />
          <circle cx="198" cy="134" r="34" fill="#E8d8c4" stroke="#6d2932" strokeWidth="3" />
          <rect x="234" y="102" width="52" height="72" rx="8" fill="#f3e8d8" stroke="#561c24" strokeWidth="2.5" />
          {/* Ribbon & bow */}
          <rect x="186" y="168" width="28" height="142" fill="#E8d8c4" />
          <path d="M200 174 C162 138 144 166 184 176 C148 192 168 210 200 184 C232 210 252 192 216 176 C256 166 238 138 200 174 Z" fill="#E8d8c4" stroke="#6d2932" strokeWidth="2" />
        </svg>
      );

    case 'minimal-decor-file':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#c7b7a3" />
          <rect x="104" y="54" width="206" height="288" rx="10" fill="#E8d8c4" stroke="#561c24" strokeWidth="2" />
          <rect x="92" y="64" width="206" height="288" rx="10" fill="#f3e8d8" stroke="#561c24" strokeWidth="2.5" />
          <rect x="108" y="80" width="174" height="256" rx="4" fill="none" stroke="#6d2932" strokeWidth="1.5" />
          <line x1="138" y1="158" x2="252" y2="158" stroke="#561c24" strokeWidth="3" />
          <line x1="154" y1="178" x2="236" y2="178" stroke="#6d2932" strokeWidth="1.5" />
          <circle cx="195" cy="236" r="24" fill="none" stroke="#561c24" strokeWidth="1.8" />
          <circle cx="195" cy="236" r="6" fill="#6d2932" />
          {/* Spine tie */}
          <rect x="92" y="64" width="18" height="288" rx="4" fill="#561c24" />
        </svg>
      );

    case 'heavy-decor-file':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#561c24" />
          <rect x="92" y="58" width="216" height="288" rx="12" fill="#E8d8c4" stroke="#c7b7a3" strokeWidth="4" />
          <rect x="106" y="72" width="188" height="260" rx="8" fill="none" stroke="#6d2932" strokeWidth="3" strokeDasharray="8 5" />
          {/* Ornate layered rosette */}
          <circle cx="200" cy="198" r="68" fill="#6d2932" opacity="0.16" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse key={deg} cx="200" cy="156" rx="16" ry="30" transform={`rotate(${deg} 200 198)`} fill={deg % 90 === 0 ? '#6d2932' : '#c7b7a3'} opacity="0.9" />
          ))}
          <circle cx="200" cy="198" r="26" fill="#561c24" />
          <circle cx="200" cy="198" r="12" fill="#E8d8c4" />
          {/* Corner flourish beads */}
          {[[118, 86], [282, 86], [118, 318], [282, 318]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="7" fill="#561c24" />
          ))}
          <rect x="92" y="58" width="22" height="288" rx="6" fill="#6d2932" />
        </svg>
      );

    case 'cards':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#E8d8c4" />
          {/* Back envelope */}
          <rect x="64" y="132" width="228" height="162" rx="10" fill="#c7b7a3" transform="rotate(-8 178 213)" />
          <polyline points="64,132 178,224 292,132" fill="none" stroke="#561c24" strokeWidth="2.5" transform="rotate(-8 178 213)" />
          {/* Front folded card */}
          <g transform="rotate(6 226 196)">
            <rect x="148" y="88" width="166" height="222" rx="10" fill="#561c24" />
            <rect x="162" y="102" width="138" height="194" rx="6" fill="none" stroke="#E8d8c4" strokeWidth="1.5" />
            <path d="M231 168 C218 148 192 162 204 186 C214 204 231 214 231 214 C231 214 248 204 258 186 C270 162 244 148 231 168 Z" fill="#E8d8c4" />
            <line x1="190" y1="242" x2="272" y2="242" stroke="#c7b7a3" strokeWidth="2" />
            <line x1="204" y1="256" x2="258" y2="256" stroke="#c7b7a3" strokeWidth="1.5" />
          </g>
        </svg>
      );

    case 'artificial-bouquets':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#E8d8c4" />
          <circle cx="200" cy="176" r="136" fill="#c7b7a3" opacity="0.4" />
          {/* Stems behind wrap */}
          {[-42, -16, 12, 40].map((dx, i) => (
            <line key={i} x1={200 + dx * 0.4} y1={280} x2={200 + dx * 1.4} y2={132} stroke="#561c24" strokeWidth="4" />
          ))}
          {/* Leaves */}
          <ellipse cx="132" cy="158" rx="34" ry="15" transform="rotate(-38 132 158)" fill="#6d2932" opacity="0.6" />
          <ellipse cx="268" cy="152" rx="34" ry="15" transform="rotate(34 268 152)" fill="#6d2932" opacity="0.6" />
          {/* Blooms */}
          {[
            [154, 124, 34, '#561c24'],
            [246, 128, 34, '#6d2932'],
            [200, 96, 36, '#c7b7a3'],
            [196, 148, 38, '#561c24'],
            [138, 172, 26, '#f3e8d8'],
            [260, 170, 26, '#f3e8d8'],
          ].map(([cx, cy, r, fill], i) => (
            <g key={i}>
              <circle cx={cx as number} cy={cy as number} r={r as number} fill={fill as string} stroke="#E8d8c4" strokeWidth="2.5" />
              <circle cx={cx as number} cy={cy as number} r={(r as number) * 0.35} fill="#E8d8c4" opacity="0.85" />
            </g>
          ))}
          {/* Kraft/linen cone wrap */}
          <polygon points="108,186 292,186 226,336 174,336" fill="#c7b7a3" stroke="#561c24" strokeWidth="2.5" />
          <polygon points="122,194 278,194 220,318 180,318" fill="#d9c9b5" />
          {/* Ribbon tie */}
          <rect x="172" y="254" width="56" height="16" rx="4" fill="#561c24" />
          <circle cx="200" cy="262" r="9" fill="#6d2932" stroke="#E8d8c4" strokeWidth="1.5" />
        </svg>
      );

    case 'canvas-painting':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#c7b7a3" />
          {/* Wooden easel hint */}
          <line x1="164" y1="308" x2="132" y2="376" stroke="#561c24" strokeWidth="12" strokeLinecap="round" />
          <line x1="236" y1="308" x2="268" y2="376" stroke="#561c24" strokeWidth="12" strokeLinecap="round" />
          {/* Frame */}
          <rect x="84" y="64" width="232" height="252" rx="8" fill="#561c24" />
          <rect x="98" y="78" width="204" height="224" fill="#E8d8c4" />
          {/* Abstract landscape painting */}
          <circle cx="242" cy="142" r="38" fill="#c7b7a3" />
          <path d="M98 228 Q158 156 218 208 T302 184 L302 302 L98 302 Z" fill="#6d2932" />
          <path d="M98 258 Q166 206 232 248 T302 222 L302 302 L98 302 Z" fill="#561c24" />
          <path d="M126 178 Q170 156 210 184" fill="none" stroke="#E8d8c4" strokeWidth="3" opacity="0.7" />
        </svg>
      );

    case 'customised-banners':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#E8d8c4" />
          {/* Twine top row */}
          <path d="M20 104 Q200 176 380 104" fill="none" stroke="#561c24" strokeWidth="3" />
          {[
            [62, 122, '#561c24'], [122, 138, '#6d2932'], [182, 146, '#c7b7a3'],
            [242, 138, '#561c24'], [302, 122, '#6d2932'],
          ].map(([x, y, fill], i) => (
            <polygon
              key={i}
              points={`${x},${y} ${(x as number) + 46},${y} ${(x as number) + 23},${(y as number) + 74}`}
              fill={fill as string}
              stroke="#E8d8c4"
              strokeWidth="2"
            />
          ))}
          {/* Twine bottom row */}
          <path d="M20 226 Q200 296 380 226" fill="none" stroke="#561c24" strokeWidth="3" />
          {[
            [74, 246, '#c7b7a3'], [140, 262, '#561c24'], [206, 262, '#6d2932'], [272, 246, '#c7b7a3'],
          ].map(([x, y, fill], i) => (
            <polygon
              key={i}
              points={`${x},${y} ${(x as number) + 50},${y} ${(x as number) + 25},${(y as number) + 70}`}
              fill={fill as string}
              stroke="#561c24"
              strokeWidth="1.5"
            />
          ))}
        </svg>
      );

    case 'wedding-hampers':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#561c24" />
          <circle cx="200" cy="196" r="144" fill="#6d2932" opacity="0.7" />
          {/* Luxury trunk box */}
          <rect x="72" y="138" width="256" height="172" rx="14" fill="#E8d8c4" stroke="#c7b7a3" strokeWidth="5" />
          <rect x="72" y="138" width="256" height="48" rx="10" fill="#d9c9b5" />
          {/* Gold straps */}
          <rect x="116" y="138" width="18" height="172" fill="#561c24" />
          <rect x="266" y="138" width="18" height="172" fill="#561c24" />
          {/* Center monogram crest */}
          <circle cx="200" cy="222" r="46" fill="#561c24" stroke="#c7b7a3" strokeWidth="3" />
          <circle cx="200" cy="222" r="36" fill="none" stroke="#E8d8c4" strokeWidth="1.5" strokeDasharray="4 4" />
          <circle cx="192" cy="222" r="12" fill="none" stroke="#E8d8c4" strokeWidth="3" />
          <circle cx="208" cy="222" r="12" fill="none" stroke="#c7b7a3" strokeWidth="3" />
          {/* Top handle */}
          <path d="M162 138 Q200 94 238 138" fill="none" stroke="#E8d8c4" strokeWidth="10" strokeLinecap="round" />
        </svg>
      );

    case 'handmade-magazines':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#c7b7a3" />
          {/* Spread open magazine */}
          <rect x="44" y="96" width="156" height="210" rx="4" fill="#f3e8d8" stroke="#561c24" strokeWidth="2" />
          <rect x="200" y="96" width="156" height="210" rx="4" fill="#E8d8c4" stroke="#561c24" strokeWidth="2" />
          <rect x="62" y="118" width="120" height="106" rx="4" fill="#6d2932" />
          <circle cx="122" cy="171" r="28" fill="#E8d8c4" opacity="0.85" />
          <line x1="62" y1="244" x2="180" y2="244" stroke="#561c24" strokeWidth="3" />
          <line x1="62" y1="262" x2="160" y2="262" stroke="#6d2932" strokeWidth="2" />
          <line x1="62" y1="278" x2="144" y2="278" stroke="#6d2932" strokeWidth="2" />
          {/* Right page photo collage */}
          <rect x="218" y="118" width="58" height="72" rx="4" fill="#561c24" />
          <rect x="284" y="118" width="54" height="72" rx="4" fill="#c7b7a3" />
          <rect x="218" y="202" width="120" height="82" rx="4" fill="#6d2932" opacity="0.85" />
          <circle cx="278" cy="242" r="20" fill="#E8d8c4" />
        </svg>
      );

    case 'customised-ring-platter':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#E8d8c4" />
          <circle cx="200" cy="204" r="136" fill="#561c24" stroke="#c7b7a3" strokeWidth="6" />
          <circle cx="200" cy="204" r="120" fill="#f3e8d8" stroke="#6d2932" strokeWidth="2" strokeDasharray="6 6" />
          {/* Velvet cushions */}
          <rect x="118" y="176" width="68" height="68" rx="14" fill="#561c24" />
          <rect x="214" y="176" width="68" height="68" rx="14" fill="#6d2932" />
          {/* Rings */}
          <circle cx="152" cy="210" r="18" fill="none" stroke="#E8d8c4" strokeWidth="6" />
          <polygon points="152,184 160,192 152,199 144,192" fill="#f3e8d8" />
          <circle cx="248" cy="210" r="18" fill="none" stroke="#c7b7a3" strokeWidth="6" />
          {/* Floral arch */}
          {[148, 174, 200, 226, 252].map((x, i) => (
            <circle key={i} cx={x} cy={126 - (i === 2 ? 12 : i === 1 || i === 3 ? 6 : 0)} r={i === 2 ? 18 : 13} fill={i % 2 === 0 ? '#6d2932' : '#c7b7a3'} stroke="#E8d8c4" strokeWidth="2" />
          ))}
        </svg>
      );

    case 'keychains':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#c7b7a3" />
          <circle cx="200" cy="108" r="32" fill="none" stroke="#561c24" strokeWidth="8" />
          <rect x="194" y="138" width="12" height="36" rx="4" fill="#561c24" />
          {/* Tag body */}
          <rect x="136" y="170" width="128" height="162" rx="28" fill="#561c24" stroke="#E8d8c4" strokeWidth="4" />
          <circle cx="200" cy="202" r="9" fill="#E8d8c4" />
          {/* Heart/blossom emblem */}
          <path d="M200 260 C186 242 162 256 174 278 C184 294 200 304 200 304 C200 304 216 294 226 278 C238 256 214 242 200 260 Z" fill="#E8d8c4" />
        </svg>
      );

    case 'mystery-accessory-jars':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#E8d8c4" />
          {/* Cork lid */}
          <rect x="136" y="76" width="128" height="38" rx="10" fill="#6d2932" />
          <rect x="128" y="108" width="144" height="22" rx="8" fill="#561c24" />
          {/* Glass jar */}
          <rect x="108" y="128" width="184" height="198" rx="34" fill="#f3e8d8" stroke="#c7b7a3" strokeWidth="6" />
          {/* Surprise charms inside */}
          <circle cx="156" cy="268" r="24" fill="#561c24" />
          <circle cx="212" cy="278" r="28" fill="#6d2932" />
          <circle cx="252" cy="252" r="20" fill="#c7b7a3" />
          <circle cx="184" cy="222" r="20" fill="#c7b7a3" stroke="#561c24" strokeWidth="2" />
          <circle cx="238" cy="204" r="16" fill="#561c24" />
          <polygon points="154,186 168,208 140,208" fill="#6d2932" />
          {/* Gloss reflection */}
          <rect x="126" y="152" width="16" height="118" rx="8" fill="#ffffff" opacity="0.55" />
          {/* Ribbon tag */}
          <rect x="128" y="124" width="144" height="12" rx="4" fill="#561c24" />
        </svg>
      );

    case 'bag-charms':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#c7b7a3" />
          {/* Strap ring */}
          <circle cx="200" cy="84" r="26" fill="none" stroke="#561c24" strokeWidth="8" />
          {/* Bead stack */}
          <circle cx="200" cy="134" r="18" fill="#E8d8c4" stroke="#561c24" strokeWidth="2.5" />
          <circle cx="200" cy="172" r="22" fill="#6d2932" />
          <circle cx="200" cy="212" r="16" fill="#561c24" />
          {/* Tassel cap & fringe */}
          <path d="M168 242 Q200 222 232 242 L242 258 L158 258 Z" fill="#561c24" />
          {Array.from({ length: 11 }).map((_, i) => (
            <line
              key={i}
              x1={164 + i * 7.2}
              y1="258"
              x2={158 + i * 8.4}
              y2="342"
              stroke={i % 2 === 0 ? '#6d2932' : '#E8d8c4'}
              strokeWidth="5"
              strokeLinecap="round"
            />
          ))}
        </svg>
      );

    case 'letters-envelopes':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#E8d8c4" />
          {/* Letter sheet peeking */}
          <rect x="100" y="64" width="200" height="170" rx="6" fill="#f3e8d8" stroke="#c7b7a3" strokeWidth="2" />
          {[96, 118, 140, 162].map((y, i) => (
            <line key={y} x1="128" y1={y} x2={i === 3 ? 228 : 272} y2={y} stroke="#6d2932" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
          ))}
          {/* Envelope body */}
          <rect x="64" y="156" width="272" height="176" rx="10" fill="#c7b7a3" stroke="#561c24" strokeWidth="2.5" />
          <polygon points="64,156 200,254 336,156" fill="#d9c9b5" stroke="#561c24" strokeWidth="2" />
          {/* Wax seal */}
          <circle cx="200" cy="248" r="28" fill="#561c24" />
          <circle cx="200" cy="248" r="20" fill="none" stroke="#E8d8c4" strokeWidth="1.5" />
          <circle cx="200" cy="248" r="7" fill="#6d2932" />
        </svg>
      );

    // ════════════════════ DIGITAL ════════════════════
    case 'ppt':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#561c24" />
          <rect x="46" y="76" width="256" height="164" rx="10" fill="#6d2932" stroke="#c7b7a3" strokeWidth="1.5" />
          <rect x="86" y="138" width="268" height="184" rx="12" fill="#E8d8c4" />
          <rect x="112" y="168" width="110" height="16" rx="4" fill="#561c24" />
          <rect x="112" y="196" width="90" height="8" rx="4" fill="#6d2932" opacity="0.45" />
          <rect x="112" y="214" width="76" height="8" rx="4" fill="#6d2932" opacity="0.35" />
          {/* Slide chart bars */}
          {[38, 62, 50, 82].map((h, i) => (
            <rect key={i} x={246 + i * 22} y={288 - h} width="14" height={h} rx="4" fill={i % 2 === 0 ? '#561c24' : '#6d2932'} />
          ))}
        </svg>
      );

    case 'flyers':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#c7b7a3" />
          <rect x="108" y="48" width="184" height="304" rx="10" fill="#f3e8d8" stroke="#561c24" strokeWidth="2.5" />
          <rect x="122" y="64" width="156" height="128" rx="6" fill="#561c24" />
          <circle cx="200" cy="128" r="38" fill="#E8d8c4" opacity="0.88" />
          <rect x="132" y="214" width="136" height="14" rx="4" fill="#561c24" />
          <rect x="144" y="240" width="112" height="8" rx="4" fill="#6d2932" opacity="0.5" />
          <rect x="144" y="258" width="112" height="8" rx="4" fill="#6d2932" opacity="0.35" />
          <rect x="144" y="288" width="112" height="36" rx="18" fill="#6d2932" />
        </svg>
      );

    case 'pamphlets':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#E8d8c4" />
          {/* Tri-fold panels */}
          <polygon points="48,96 146,118 146,306 48,284" fill="#561c24" />
          <polygon points="146,118 254,96 254,284 146,306" fill="#f3e8d8" stroke="#561c24" strokeWidth="2" />
          <polygon points="254,96 352,118 352,306 254,284" fill="#6d2932" />
          <rect x="68" y="152" width="58" height="8" rx="4" fill="#E8d8c4" />
          <rect x="68" y="172" width="44" height="6" rx="3" fill="#c7b7a3" />
          <circle cx="200" cy="168" r="28" fill="#c7b7a3" />
          <line x1="168" y1="224" x2="232" y2="224" stroke="#561c24" strokeWidth="3" />
          <line x1="176" y1="242" x2="224" y2="242" stroke="#6d2932" strokeWidth="2" />
          <rect x="274" y="158" width="58" height="8" rx="4" fill="#E8d8c4" />
          <rect x="274" y="178" width="48" height="6" rx="3" fill="#c7b7a3" />
        </svg>
      );

    case 'digital-cards':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#561c24" />
          {/* Phone shell */}
          <rect x="116" y="42" width="168" height="316" rx="28" fill="#c7b7a3" />
          <rect x="128" y="56" width="144" height="288" rx="20" fill="#f3e8d8" />
          <rect x="142" y="84" width="116" height="232" rx="12" fill="none" stroke="#561c24" strokeWidth="2" />
          <circle cx="200" cy="158" r="32" fill="#6d2932" />
          <circle cx="200" cy="158" r="14" fill="#E8d8c4" />
          <line x1="164" y1="220" x2="236" y2="220" stroke="#561c24" strokeWidth="4" />
          <line x1="176" y1="240" x2="224" y2="240" stroke="#6d2932" strokeWidth="2.5" />
          <rect x="166" y="268" width="68" height="26" rx="13" fill="#561c24" />
        </svg>
      );

    case 'ebook-cover':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#c7b7a3" />
          {/* Book shadow & spine */}
          <ellipse cx="206" cy="340" rx="112" ry="18" fill="#561c24" opacity="0.28" />
          <rect x="104" y="62" width="26" height="270" rx="6" fill="#3d1218" />
          <rect x="122" y="62" width="178" height="270" rx="8" fill="#561c24" />
          <rect x="138" y="80" width="146" height="234" rx="4" fill="none" stroke="#E8d8c4" strokeWidth="1.8" />
          <rect x="158" y="106" width="106" height="12" rx="3" fill="#E8d8c4" />
          <rect x="172" y="128" width="78" height="8" rx="3" fill="#c7b7a3" />
          <circle cx="211" cy="212" r="44" fill="#6d2932" stroke="#E8d8c4" strokeWidth="2" />
          <circle cx="211" cy="212" r="18" fill="#E8d8c4" />
          <rect x="174" y="282" width="74" height="6" rx="3" fill="#c7b7a3" />
        </svg>
      );

    case 'digital-scrapbook':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#E8d8c4" />
          <rect x="64" y="66" width="272" height="268" rx="16" fill="#561c24" />
          <rect x="78" y="80" width="244" height="240" rx="10" fill="#f3e8d8" />
          {/* Polaroid 1 */}
          <g transform="rotate(-9 148 164)">
            <rect x="98" y="104" width="100" height="122" rx="4" fill="#ffffff" stroke="#c7b7a3" strokeWidth="1.5" />
            <rect x="108" y="114" width="80" height="80" fill="#6d2932" />
            <circle cx="148" cy="154" r="22" fill="#E8d8c4" />
          </g>
          {/* Polaroid 2 */}
          <g transform="rotate(8 248 228)">
            <rect x="196" y="168" width="104" height="124" rx="4" fill="#ffffff" stroke="#c7b7a3" strokeWidth="1.5" />
            <rect x="206" y="178" width="84" height="82" fill="#c7b7a3" />
            <circle cx="248" cy="218" r="20" fill="#561c24" />
          </g>
          {/* Washi tape */}
          <rect x="128" y="96" width="44" height="16" rx="2" fill="#c7b7a3" opacity="0.85" />
        </svg>
      );

    case 'infographics':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#561c24" />
          <rect x="72" y="48" width="256" height="304" rx="16" fill="#E8d8c4" />
          <rect x="98" y="76" width="150" height="16" rx="4" fill="#561c24" />
          {/* Donut chart */}
          <circle cx="148" cy="172" r="46" fill="none" stroke="#c7b7a3" strokeWidth="20" />
          <circle cx="148" cy="172" r="46" fill="none" stroke="#561c24" strokeWidth="20" strokeDasharray="165 130" strokeLinecap="round" />
          {/* Metric rows */}
          {[142, 168, 194].map((y, i) => (
            <rect key={y} x="218" y={y} width={86 - i * 16} height="12" rx="6" fill={i === 0 ? '#561c24' : '#6d2932'} opacity={1 - i * 0.22} />
          ))}
          {/* Flow timeline */}
          <line x1="106" y1="278" x2="294" y2="278" stroke="#6d2932" strokeWidth="4" />
          {[112, 172, 232, 288].map((x, i) => (
            <circle key={x} cx={x} cy={278} r="14" fill={i % 2 === 0 ? '#561c24' : '#6d2932'} stroke="#E8d8c4" strokeWidth="3" />
          ))}
          <rect x="98" y="310" width="204" height="14" rx="7" fill="#c7b7a3" />
        </svg>
      );

    case 'e-magazines':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#c7b7a3" />
          {/* Tablet frame */}
          <rect x="64" y="64" width="272" height="272" rx="20" fill="#561c24" />
          <rect x="82" y="84" width="236" height="232" rx="8" fill="#f3e8d8" />
          {/* Editorial masthead */}
          <rect x="102" y="102" width="196" height="18" rx="3" fill="#561c24" />
          <rect x="102" y="132" width="112" height="164" rx="6" fill="#6d2932" />
          <circle cx="158" cy="214" r="34" fill="#E8d8c4" />
          {[138, 162, 186, 210, 244, 266].map((y, i) => (
            <rect key={y} x="226" y={y} width={i % 2 === 0 ? 72 : 56} height="8" rx="4" fill={i > 3 ? '#c7b7a3' : '#561c24'} opacity="0.7" />
          ))}
        </svg>
      );

    case 'brand-websites':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#561c24" />
          {/* Browser window */}
          <rect x="44" y="84" width="312" height="226" rx="14" fill="#E8d8c4" />
          <rect x="44" y="84" width="312" height="32" rx="14" fill="#6d2932" />
          {[68, 86, 104].map((x) => (
            <circle key={x} cx={x} cy="100" r="5" fill="#E8d8c4" opacity="0.75" />
          ))}
          {/* Hero layout */}
          <rect x="64" y="136" width="136" height="106" rx="8" fill="#561c24" />
          <circle cx="132" cy="189" r="28" fill="#E8d8c4" opacity="0.88" />
          <rect x="218" y="148" width="118" height="14" rx="4" fill="#561c24" />
          <rect x="218" y="172" width="96" height="8" rx="4" fill="#6d2932" opacity="0.5" />
          <rect x="218" y="196" width="84" height="28" rx="14" fill="#6d2932" />
          {/* Cards row */}
          {[64, 158, 252].map((x, i) => (
            <rect key={x} x={x} y="258" width="84" height="36" rx="6" fill={i === 1 ? '#c7b7a3' : '#d9c9b5'} />
          ))}
        </svg>
      );

    case 'brand-social-media':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#E8d8c4" />
          {/* 3x3 cohesive brand feed grid */}
          <rect x="78" y="54" width="244" height="292" rx="22" fill="#561c24" />
          <rect x="92" y="80" width="216" height="240" rx="10" fill="#f3e8d8" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => {
              const colors = [
                ['#561c24', '#c7b7a3', '#6d2932'],
                ['#c7b7a3', '#561c24', '#d9c9b5'],
                ['#6d2932', '#d9c9b5', '#561c24'],
              ];
              return (
                <g key={`${r}-${c}`}>
                  <rect
                    x={104 + c * 66}
                    y={96 + r * 68}
                    width="58"
                    height="58"
                    rx="6"
                    fill={colors[r][c]}
                  />
                  <circle cx={133 + c * 66} cy={125 + r * 68} r="10" fill="#E8d8c4" opacity="0.55" />
                </g>
              );
            })
          )}
          <rect x="148" y="64" width="104" height="8" rx="4" fill="#c7b7a3" opacity="0.6" />
        </svg>
      );

    // ════════════════════ RESIN ════════════════════
    case 'earrings':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#E8d8c4" />
          <circle cx="200" cy="200" r="144" fill="#c7b7a3" opacity="0.45" />
          {[142, 258].map((x, idx) => (
            <g key={x}>
              <path d={`M${x} 96 C${x - 16} 76 ${x + 16} 76 ${x} 118`} fill="none" stroke="#561c24" strokeWidth="5" />
              <circle cx={x} cy="126" r="12" fill="#d9c095" stroke="#561c24" strokeWidth="2" />
              <path
                d={`M${x} 142 C${x + 42} 186 ${x + 44} 274 ${x} 288 C${x - 44} 274 ${x - 42} 186 ${x} 142 Z`}
                fill={idx === 0 ? '#561c24' : '#6d2932'}
                stroke="#d9c095"
                strokeWidth="4"
              />
              <ellipse cx={x - 10} cy="210" rx="8" ry="22" fill="#E8d8c4" opacity="0.32" />
              <circle cx={x} cy="238" r="12" fill="#E8d8c4" opacity="0.88" />
              <circle cx={x + 10} cy="204" r="4" fill="#e6c893" />
            </g>
          ))}
        </svg>
      );

    case 'pendants':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#c7b7a3" />
          {/* Chain */}
          <path d="M98 44 Q142 152 200 176 Q258 152 302 44" fill="none" stroke="#561c24" strokeWidth="4" />
          {/* Bail */}
          <rect x="192" y="168" width="16" height="24" rx="8" fill="#d9c095" stroke="#561c24" strokeWidth="2" />
          {/* Pendant medallion */}
          <ellipse cx="200" cy="252" rx="68" ry="78" fill="#561c24" stroke="#e6c893" strokeWidth="6" />
          <ellipse cx="200" cy="252" rx="54" ry="64" fill="#E8d8c4" opacity="0.92" />
          {/* Pressed flower inside */}
          <circle cx="200" cy="242" r="20" fill="#6d2932" />
          <circle cx="200" cy="242" r="7" fill="#e6c893" />
          <circle cx="184" cy="272" r="10" fill="#561c24" opacity="0.72" />
          <circle cx="218" cy="274" r="8" fill="#6d2932" opacity="0.6" />
          <ellipse cx="176" cy="220" rx="12" ry="24" transform="rotate(24 176 220)" fill="#ffffff" opacity="0.38" />
        </svg>
      );

    case 'bookmarks':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#561c24" />
          <circle cx="200" cy="200" r="145" fill="#6d2932" opacity="0.55" />
          <g transform="rotate(-11 155 215)">
            <rect x="112" y="106" width="64" height="224" rx="14" fill="#E8d8c4" stroke="#e6c893" strokeWidth="2.5" />
            <circle cx="144" cy="128" r="5" fill="#561c24" />
            <path d="M144 128 Q132 82 146 58" fill="none" stroke="#c7b7a3" strokeWidth="4" strokeLinecap="round" />
            <circle cx="144" cy="202" r="14" fill="#6d2932" />
            <circle cx="144" cy="202" r="5" fill="#e6c893" />
            <circle cx="132" cy="246" r="10" fill="#561c24" opacity="0.78" />
          </g>
          <g transform="rotate(10 245 215)">
            <rect x="218" y="102" width="64" height="224" rx="14" fill="#d9c9b5" stroke="#e6c893" strokeWidth="2.5" />
            <circle cx="250" cy="124" r="5" fill="#561c24" />
            <path d="M250 124 Q266 78 248 56" fill="none" stroke="#E8d8c4" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="250" cy="196" rx="16" ry="12" fill="#561c24" />
            <circle cx="258" cy="258" r="10" fill="#6d2932" />
          </g>
        </svg>
      );

    case 'bracelet':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#E8d8c4" />
          <ellipse cx="200" cy="256" rx="108" ry="22" fill="#561c24" opacity="0.2" />
          {/* Resin bangle */}
          <ellipse cx="200" cy="202" rx="108" ry="86" fill="none" stroke="#561c24" strokeWidth="36" />
          <ellipse cx="200" cy="202" rx="108" ry="86" fill="none" stroke="#6d2932" strokeWidth="22" strokeDasharray="120 90" />
          <ellipse cx="200" cy="202" rx="108" ry="86" fill="none" stroke="#e6c893" strokeWidth="4" />
          {/* Gold flake accents */}
          {[[118, 168], [278, 174], [202, 286], [148, 266]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="5" fill="#e6c893" />
          ))}
        </svg>
      );

    case 'keyrings':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#c7b7a3" />
          {/* Clasp */}
          <circle cx="200" cy="96" r="28" fill="none" stroke="#561c24" strokeWidth="8" />
          <rect x="194" y="122" width="12" height="32" rx="4" fill="#d9c095" />
          {/* Resin alphabet "B" */}
          <text
            x="200"
            y="302"
            textAnchor="middle"
            fontFamily="Cormorant Garamond, serif"
            fontWeight="700"
            fontSize="210"
            fill="#561c24"
            stroke="#e6c893"
            strokeWidth="6"
          >
            B
          </text>
          <circle cx="182" cy="212" r="8" fill="#E8d8c4" opacity="0.85" />
          <circle cx="226" cy="256" r="10" fill="#6d2932" />
          <circle cx="210" cy="276" r="4" fill="#e6c893" />
        </svg>
      );

    case 'preserving-moments-hampers':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#561c24" />
          <rect x="64" y="102" width="272" height="214" rx="18" fill="#E8d8c4" stroke="#e6c893" strokeWidth="4" />
          {/* Mini preserved frame inside */}
          <rect x="92" y="132" width="96" height="128" rx="10" fill="#f3e8d8" stroke="#6d2932" strokeWidth="3" />
          <circle cx="140" cy="186" r="22" fill="#6d2932" />
          <circle cx="140" cy="186" r="8" fill="#e6c893" />
          {/* Coaster + pendant inside */}
          <circle cx="256" cy="176" r="38" fill="#6d2932" stroke="#e6c893" strokeWidth="4" />
          <circle cx="256" cy="176" r="14" fill="#E8d8c4" />
          <rect x="218" y="232" width="84" height="52" rx="12" fill="#c7b7a3" stroke="#561c24" strokeWidth="2.5" />
          <circle cx="260" cy="258" r="12" fill="#561c24" />
          <path d="M92 292 L308 292" stroke="#c7b7a3" strokeWidth="3" />
        </svg>
      );

    case 'resin-coasters':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <defs>
            <radialGradient id="rc-grad" cx="42%" cy="38%" r="60%">
              <stop offset="0%" stopColor="#f3e8d8" />
              <stop offset="42%" stopColor="#c7b7a3" />
              <stop offset="72%" stopColor="#6d2932" />
              <stop offset="100%" stopColor="#561c24" />
            </radialGradient>
          </defs>
          <rect width="400" height="400" fill="#E8d8c4" />
          <path d="M168 102 C226 88 294 114 304 174 C314 236 270 288 206 286 C142 284 102 232 108 174 C114 128 134 110 168 102 Z" fill="#561c24" stroke="#e6c893" strokeWidth="4" />
          <g transform="translate(22 38)">
            <path d="M150 96 C214 78 282 108 290 170 C298 232 252 284 186 280 C122 276 80 226 88 164 C94 124 114 106 150 96 Z" fill="url(#rc-grad)" stroke="#e6c893" strokeWidth="6" />
            <path d="M116 188 Q166 132 214 172 T276 142" fill="none" stroke="#E8d8c4" strokeWidth="4" opacity="0.72" />
            <ellipse cx="148" cy="144" rx="34" ry="12" transform="rotate(-24 148 144)" fill="#ffffff" opacity="0.34" />
          </g>
        </svg>
      );

    case 'resin-photo-frames':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <rect width="400" height="400" fill="#c7b7a3" />
          <rect x="86" y="64" width="228" height="272" rx="18" fill="#E8d8c4" stroke="#e6c893" strokeWidth="5" />
          {/* Clear floral border elements */}
          <circle cx="116" cy="96" r="14" fill="#6d2932" />
          <circle cx="284" cy="306" r="16" fill="#561c24" />
          <circle cx="286" cy="108" r="10" fill="#6d2932" opacity="0.7" />
          <circle cx="116" cy="296" r="11" fill="#e6c893" />
          {/* Inner photo frame */}
          <rect x="132" y="108" width="136" height="184" rx="8" fill="#561c24" stroke="#e6c893" strokeWidth="2.5" />
          <circle cx="200" cy="176" r="30" fill="#E8d8c4" opacity="0.88" />
          <path d="M148 264 Q200 218 252 264 Z" fill="#c7b7a3" opacity="0.85" />
        </svg>
      );

    case 'resin-name-plates':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <defs>
            <linearGradient id="np-fill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#561c24" />
              <stop offset="50%" stopColor="#6d2932" />
              <stop offset="100%" stopColor="#c7b7a3" />
            </linearGradient>
          </defs>
          <rect width="400" height="400" fill="#E8d8c4" />
          {/* Brass hanging chain */}
          <path d="M108 138 L200 72 L292 138" fill="none" stroke="#e6c893" strokeWidth="4" />
          {/* Plate */}
          <rect x="40" y="136" width="320" height="148" rx="20" fill="url(#np-fill)" stroke="#e6c893" strokeWidth="6" />
          <path d="M44 218 Q134 174 222 224 T356 196 L356 264 Q266 284 44 264 Z" fill="#f3e8d8" opacity="0.34" />
          {/* Brass studs */}
          {[[62, 158], [338, 158], [62, 262], [338, 262]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="6" fill="#e6c893" />
          ))}
          <text
            x="200"
            y="222"
            textAnchor="middle"
            fontFamily="Cormorant Garamond, serif"
            fontWeight="600"
            fontSize="38"
            letterSpacing="4"
            fill="#E8d8c4"
          >
            HOME
          </text>
        </svg>
      );

    case 'resin-wallart':
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <defs>
            <linearGradient id="wa-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#561c24" />
              <stop offset="42%" stopColor="#6d2932" />
              <stop offset="72%" stopColor="#c7b7a3" />
              <stop offset="100%" stopColor="#E8d8c4" />
            </linearGradient>
          </defs>
          <rect width="400" height="400" fill="#c7b7a3" />
          <circle cx="206" cy="208" r="134" fill="#561c24" opacity="0.22" />
          <circle cx="200" cy="200" r="132" fill="url(#wa-grad)" stroke="#e6c893" strokeWidth="6" />
          <path d="M84 222 Q148 148 214 206 T322 162" fill="none" stroke="#E8d8c4" strokeWidth="10" opacity="0.72" />
          <path d="M80 242 Q158 178 228 232 T326 194" fill="none" stroke="#e6c893" strokeWidth="4" />
          <ellipse cx="148" cy="142" rx="34" ry="14" transform="rotate(-28 148 142)" fill="#ffffff" opacity="0.24" />
        </svg>
      );

    // ════════════════════ LIPPAN DESIGN ════════════════════
    case 'lippan-diya-holders':
      return (
        <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <defs>
            <radialGradient id="lp-flame" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff7e2" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#E8d8c4" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#E8d8c4" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="400" height="400" fill="#561c24" />
          <circle cx="200" cy="186" r="154" fill="url(#lp-flame)" opacity="0.5" />
          {/* Left & Right scalloped Lippan clay bases */}
          {[
            { cx: 142, cy: 232, r: 74, fill: '#6d2932' },
            { cx: 258, cy: 196, r: 82, fill: '#6d2932' },
          ].map((d, idx) => (
            <g key={idx}>
              <circle cx={d.cx} cy={d.cy} r={d.r} fill={d.fill} stroke="#E8d8c4" strokeWidth="4" />
              <circle cx={d.cx} cy={d.cy} r={d.r - 12} fill="none" stroke="#E8d8c4" strokeWidth="2" strokeDasharray="5 6" />
              {/* Mirror diamonds */}
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <rect
                  key={deg}
                  x={d.cx - 5}
                  y={d.cy - (d.r - 18)}
                  width="10"
                  height="10"
                  rx="1"
                  transform={`rotate(${deg} ${d.cx} ${d.cy}) rotate(45 ${d.cx} ${d.cy - (d.r - 18) + 5})`}
                  fill="#f3e8d8"
                  stroke="#c7b7a3"
                  strokeWidth="1"
                />
              ))}
              {/* Diya bowl */}
              <circle cx={d.cx} cy={d.cy} r={24} fill="#E8d8c4" stroke="#561c24" strokeWidth="2.5" />
              <circle cx={d.cx} cy={d.cy} r={14} fill="#c7b7a3" />
              {/* Flame */}
              <path
                d={`M${d.cx} ${d.cy - 28} C${d.cx + 10} ${d.cy - 12} ${d.cx + 9} ${d.cy + 2} ${d.cx} ${d.cy + 5} C${d.cx - 9} ${d.cy + 2} ${d.cx - 10} ${d.cy - 12} ${d.cx} ${d.cy - 28} Z`}
                fill="#fff4d6"
              />
              <circle cx={d.cx} cy={d.cy - 4} r="4" fill="#6d2932" opacity="0.4" />
            </g>
          ))}
        </svg>
      );

    case 'lippan-wall-decor':
      return (
        <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <rect width="400" height="400" fill="#c7b7a3" />
          <circle cx="206" cy="208" r="142" fill="#561c24" opacity="0.22" />
          {/* Main clay medallion */}
          <circle cx="200" cy="200" r="142" fill="#561c24" stroke="#E8d8c4" strokeWidth="6" />
          <circle cx="200" cy="200" r="126" fill="none" stroke="#E8d8c4" strokeWidth="2.5" strokeDasharray="6 7" />
          <circle cx="200" cy="200" r="98" fill="#6d2932" stroke="#E8d8c4" strokeWidth="3.5" />
          {/* Outer mirror petals */}
          {Array.from({ length: 12 }).map((_, i) => {
            const deg = i * 30;
            return (
              <g key={deg} transform={`rotate(${deg} 200 200)`}>
                <path d="M200 84 Q212 104 200 120 Q188 104 200 84 Z" fill="#f3e8d8" stroke="#c7b7a3" strokeWidth="1.5" />
                <circle cx="200" cy="70" r="5" fill="#E8d8c4" />
              </g>
            );
          })}
          {/* Inner clay arches */}
          <circle cx="200" cy="200" r="64" fill="#561c24" stroke="#E8d8c4" strokeWidth="3" />
          {Array.from({ length: 8 }).map((_, i) => {
            const deg = i * 45;
            return (
              <g key={deg} transform={`rotate(${deg} 200 200)`}>
                <polygon points="200,144 210,162 200,174 190,162" fill="#E8d8c4" />
              </g>
            );
          })}
          {/* Center sunburst mirror */}
          <circle cx="200" cy="200" r="24" fill="#f3e8d8" stroke="#c7b7a3" strokeWidth="4" />
          <path d="M184 190 L216 210" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
          <circle cx="200" cy="200" r="6" fill="#6d2932" opacity="0.22" />
        </svg>
      );

    case 'lippan-photo-frames':
      return (
        <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <rect width="400" height="400" fill="#E8d8c4" />
          <rect x="78" y="48" width="244" height="304" rx="16" fill="#561c24" stroke="#c7b7a3" strokeWidth="4" />
          <rect x="94" y="64" width="212" height="272" rx="10" fill="none" stroke="#E8d8c4" strokeWidth="2.5" strokeDasharray="6 6" />
          {/* Corner & border mirrors */}
          {[
            [116, 84], [158, 78], [200, 78], [242, 78], [284, 84],
            [116, 316], [158, 322], [200, 322], [242, 322], [284, 316],
            [106, 134], [106, 198], [106, 262],
            [294, 134], [294, 198], [294, 262],
          ].map(([x, y], i) => (
            <rect
              key={i}
              x={x - 6}
              y={y - 6}
              width="12"
              height="12"
              transform={`rotate(45 ${x} ${y})`}
              fill={i % 2 === 0 ? '#f3e8d8' : '#c7b7a3'}
            />
          ))}
          {/* Inner photo mat */}
          <rect x="130" y="102" width="140" height="196" rx="6" fill="#f3e8d8" stroke="#E8d8c4" strokeWidth="3" />
          <circle cx="200" cy="174" r="30" fill="#6d2932" opacity="0.82" />
          <path d="M148 274 Q200 218 252 274 Z" fill="#c7b7a3" />
        </svg>
      );

    case 'lippan-tilak-platter':
      return (
        <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <rect width="400" height="400" fill="#c7b7a3" />
          <circle cx="200" cy="204" r="144" fill="#561c24" stroke="#E8d8c4" strokeWidth="5" />
          <circle cx="200" cy="204" r="126" fill="#6d2932" stroke="#E8d8c4" strokeWidth="2.5" strokeDasharray="8 6" />
          {/* Rim mirrors */}
          {Array.from({ length: 16 }).map((_, i) => {
            const deg = i * 22.5;
            return (
              <circle
                key={deg}
                cx="200"
                cy="92"
                r="7"
                transform={`rotate(${deg} 200 204)`}
                fill={i % 2 === 0 ? '#f3e8d8' : '#E8d8c4'}
              />
            );
          })}
          {/* Inner cream mandala field */}
          <circle cx="200" cy="204" r="92" fill="#E8d8c4" stroke="#561c24" strokeWidth="2.5" />
          {/* Roli & Chawal katoris */}
          <circle cx="158" cy="176" r="24" fill="#561c24" stroke="#c7b7a3" strokeWidth="3" />
          <circle cx="158" cy="176" r="14" fill="#6d2932" />
          <circle cx="242" cy="176" r="24" fill="#561c24" stroke="#c7b7a3" strokeWidth="3" />
          <circle cx="242" cy="176" r="14" fill="#f3e8d8" />
          {/* Center Diya */}
          <circle cx="200" cy="242" r="28" fill="#561c24" stroke="#c7b7a3" strokeWidth="3" />
          <path d="M200 218 C209 232 208 246 200 249 C192 246 191 232 200 218 Z" fill="#fff4d6" />
        </svg>
      );

    case 'lippan-rangoli':
      return (
        <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <rect width="400" height="400" fill="#E8d8c4" />
          {/* Modular outer petals */}
          {Array.from({ length: 8 }).map((_, i) => {
            const deg = i * 45;
            return (
              <g key={deg} transform={`rotate(${deg} 200 200)`}>
                <path
                  d="M200 54 C236 86 236 132 200 156 C164 132 164 86 200 54 Z"
                  fill={i % 2 === 0 ? '#561c24' : '#6d2932'}
                  stroke="#E8d8c4"
                  strokeWidth="3"
                />
                <path
                  d="M200 72 C218 96 218 122 200 138 C182 122 182 96 200 72 Z"
                  fill="none"
                  stroke="#c7b7a3"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />
                <polygon points="200,86 210,104 200,118 190,104" fill="#f3e8d8" />
                <circle cx="200" cy="68" r="4" fill="#E8d8c4" />
              </g>
            );
          })}
          {/* Center modular medallion */}
          <circle cx="200" cy="200" r="56" fill="#561c24" stroke="#E8d8c4" strokeWidth="4" />
          <circle cx="200" cy="200" r="42" fill="none" stroke="#c7b7a3" strokeWidth="2.5" strokeDasharray="5 5" />
          <circle cx="200" cy="200" r="22" fill="#f3e8d8" stroke="#c7b7a3" strokeWidth="3" />
          <circle cx="200" cy="200" r="7" fill="#6d2932" />
        </svg>
      );

    case 'lippan-chauki':
      return (
        <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <rect width="400" height="400" fill="#561c24" />
          <ellipse cx="200" cy="316" rx="134" ry="20" fill="#3d1218" opacity="0.65" />
          {/* Wooden chauki legs */}
          <rect x="92" y="248" width="28" height="58" rx="6" fill="#c7b7a3" />
          <rect x="280" y="248" width="28" height="58" rx="6" fill="#c7b7a3" />
          {/* Front apron with Lippan mirrors */}
          <rect x="74" y="210" width="252" height="48" rx="6" fill="#6d2932" stroke="#E8d8c4" strokeWidth="3" />
          {[104, 144, 184, 224, 264, 300].map((x) => (
            <rect
              key={x}
              x={x - 7}
              y="227"
              width="14"
              height="14"
              transform={`rotate(45 ${x} 234)`}
              fill="#f3e8d8"
            />
          ))}
          {/* Top perspective tabletop with mandala */}
          <polygon points="108,118 292,118 334,210 66,210" fill="#E8d8c4" stroke="#c7b7a3" strokeWidth="4" />
          <ellipse cx="200" cy="164" rx="76" ry="30" fill="#561c24" stroke="#6d2932" strokeWidth="3" />
          <ellipse cx="200" cy="164" rx="58" ry="22" fill="none" stroke="#E8d8c4" strokeWidth="2" strokeDasharray="5 5" />
          <ellipse cx="200" cy="164" rx="22" ry="9" fill="#f3e8d8" />
        </svg>
      );

    case 'paper-weights':
    default:
      return (
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <defs>
            <radialGradient id="pw-dome" cx="38%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="48%" stopColor="#E8d8c4" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#c7b7a3" stopOpacity="0.95" />
            </radialGradient>
          </defs>
          <rect width="400" height="400" fill="#E8d8c4" />
          <ellipse cx="200" cy="296" rx="108" ry="22" fill="#561c24" opacity="0.24" />
          {/* Dome glass */}
          <path d="M98 274 A102 112 0 0 1 302 274 Q200 302 98 274 Z" fill="url(#pw-dome)" stroke="#e6c893" strokeWidth="4" />
          {/* Suspended florals inside */}
          <circle cx="200" cy="222" r="24" fill="#561c24" />
          <circle cx="200" cy="222" r="8" fill="#e6c893" />
          <circle cx="164" cy="248" r="12" fill="#6d2932" opacity="0.85" />
          <circle cx="238" cy="244" r="10" fill="#6d2932" opacity="0.72" />
          {[[182, 186], [224, 198], [208, 258]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="3.5" fill="#e6c893" />
          ))}
          <ellipse cx="162" cy="182" rx="16" ry="30" transform="rotate(28 162 182)" fill="#ffffff" opacity="0.52" />
        </svg>
      );
  }
}
