import React from 'react';
import { motion } from 'framer-motion';
import { ReviewStamp } from '../types';

export const STAMP_OPTIONS: {
  id: ReviewStamp;
  label: string;
  waxBg: string;
  waxRim: string;
}[] = [
  {
    id: 'rose',
    label: 'Rose',
    waxBg: 'from-[#8f3241] via-[#6d2932] to-[#4b161d]',
    waxRim: '#a94857',
  },
  {
    id: 'daisy',
    label: 'Daisy',
    waxBg: 'from-[#b87a58] via-[#935c40] to-[#683b26]',
    waxRim: '#d09b78',
  },
  {
    id: 'heart',
    label: 'Heart',
    waxBg: 'from-[#a64b60] via-[#7f2d42] to-[#521828]',
    waxRim: '#c66c81',
  },
  {
    id: 'blossom',
    label: 'Blossom',
    waxBg: 'from-[#6f8569] via-[#536b4e] to-[#394c35]',
    waxRim: '#8ea387',
  },
];

/** Little embossed SVG icon inside a wax seal */
export const StampEmblem: React.FC<{
  stamp: ReviewStamp;
  className?: string;
}> = ({ stamp, className = 'h-5 w-5' }) => {
  if (stamp === 'heart') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 20.4c-.3 0-.6-.1-.9-.3C6.8 16.9 3 13.7 3 9.3 3 6.4 5.2 4.2 8 4.2c1.6 0 3.1.8 4 2 .9-1.2 2.4-2 4-2 2.8 0 5 2.2 5 5.1 0 4.4-3.8 7.6-8.1 10.8-.3.2-.6.3-.9.3Z" />
      </svg>
    );
  }
  if (stamp === 'daisy') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <ellipse
            key={deg}
            cx="12"
            cy="5.4"
            rx="2.1"
            ry="4.2"
            transform={`rotate(${deg} 12 12)`}
            opacity="0.92"
          />
        ))}
        <circle cx="12" cy="12" r="2.7" fill="#f3e8d8" />
      </svg>
    );
  }
  if (stamp === 'blossom') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        {[0, 72, 144, 216, 288].map((deg) => (
          <path
            key={deg}
            d="M12 3.2c1.9 0 3.5 2.3 3.2 5-.3 1.8-1.5 3.1-3.2 3.4-1.7-.3-2.9-1.6-3.2-3.4-.3-2.7 1.3-5 3.2-5Z"
            transform={`rotate(${deg} 12 12)`}
            opacity="0.92"
          />
        ))}
        <circle cx="12" cy="12" r="1.9" fill="#f3e8d8" />
      </svg>
    );
  }
  // Rose emblem
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 7c2.4 0 4.2 1.8 4.2 4.2 0 2.7-2.2 4.8-4.8 4.8-2.8 0-5-2.1-5-5 0-3.5 2.8-6.4 6.4-6.4 3.4 0 6.2 2.7 6.2 6.2 0 4.1-3.2 7.2-7.3 7.2" />
      <circle cx="12" cy="11.2" r="1.4" fill="currentColor" stroke="none" />
      <path d="M9.5 18.8c-1.5.5-2.9 1.1-4 .9M14.5 18.8c1.5.5 2.9 1.1 4 .9" />
    </svg>
  );
};

/** Organic scalloped wax seal badge */
export const WaxSeal: React.FC<{
  stamp?: ReviewStamp;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  pulse?: boolean;
  className?: string;
}> = ({ stamp = 'rose', size = 'md', pulse = false, className = '' }) => {
  const meta = STAMP_OPTIONS.find((s) => s.id === stamp) ?? STAMP_OPTIONS[0];
  const dims =
    size === 'xs'
      ? 'h-8 w-8'
      : size === 'sm'
      ? 'h-10 w-10'
      : size === 'lg'
      ? 'h-16 w-16'
      : 'h-13 w-13';
  const iconSize =
    size === 'xs'
      ? 'h-3.5 w-3.5'
      : size === 'sm'
      ? 'h-4.5 w-4.5'
      : size === 'lg'
      ? 'h-7 w-7'
      : 'h-5.5 w-5.5';

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full bg-gradient-to-br ${meta.waxBg} ${dims} text-[#f8e7d3] shadow-[0_6px_16px_rgba(61,18,24,0.38)] ${
        pulse ? 'wax-seal-pulse' : ''
      } ${className}`}
      style={{
        borderRadius: '52% 48% 51% 49% / 48% 52% 48% 52%',
      }}
    >
      {/* Inner pressed wax ring */}
      <span
        className="pointer-events-none absolute inset-[14%] rounded-full border border-[#f8e7d3]/35 shadow-inner"
        aria-hidden="true"
      />
      {/* Top gloss sheen */}
      <span
        className="pointer-events-none absolute top-[12%] left-[18%] h-[22%] w-[36%] -rotate-25 rounded-full bg-white/18 blur-[1px]"
        aria-hidden="true"
      />
      <StampEmblem stamp={stamp} className={`relative z-10 drop-shadow-sm ${iconSize}`} />
    </div>
  );
};

/** Blooming flower rating icon (bud -> lush blossom when active) */
export const BlossomRatingIcon: React.FC<{
  filled: boolean;
  className?: string;
}> = ({ filled, className = 'h-9 w-9' }) => (
  <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
    {/* Soft halo when bloomed */}
    {filled && <circle cx="20" cy="20" r="17" fill="#ebc8cf" opacity="0.32" />}
    {/* 5 petals */}
    {[0, 72, 144, 216, 288].map((deg) => (
      <path
        key={deg}
        d="M20 4.5C23.7 4.5 26.8 8.6 25.8 13.5C25.1 16.8 22.8 18.8 20 19.3C17.2 18.8 14.9 16.8 14.2 13.5C13.2 8.6 16.3 4.5 20 4.5Z"
        transform={`rotate(${deg} 20 20)`}
        fill={filled ? '#d47c8e' : '#f7efe3'}
        stroke={filled ? '#7d2f3c' : '#bfa894'}
        strokeWidth={filled ? '1.2' : '1.4'}
      />
    ))}
    {/* Inner petal shading */}
    {filled &&
      [36, 108, 180, 252, 324].map((deg) => (
        <ellipse
          key={deg}
          cx="20"
          cy="14.5"
          rx="2.3"
          ry="4.2"
          transform={`rotate(${deg} 20 20)`}
          fill="#f2c4cd"
          opacity="0.7"
        />
      ))}
    {/* Golden center */}
    <circle
      cx="20"
      cy="20"
      r={filled ? 4.4 : 3.2}
      fill={filled ? '#d9ab5b' : '#dfcfbc'}
      stroke={filled ? '#8d5b28' : '#bfa894'}
      strokeWidth="1"
    />
    {filled && (
      <>
        <circle cx="18.6" cy="18.7" r="0.8" fill="#fff6db" />
        <circle cx="21.4" cy="20.9" r="0.65" fill="#9a6427" />
        <circle cx="19.1" cy="21.6" r="0.6" fill="#9a6427" />
      </>
    )}
  </svg>
);

/** Corner floral sprig (sage leaves, rose, daisy, baby's breath) */
export const FloralCornerSprig: React.FC<{
  flipX?: boolean;
  flipY?: boolean;
  className?: string;
}> = ({ flipX = false, flipY = false, className = 'w-32 h-32' }) => {
  const sx = flipX ? -1 : 1;
  const sy = flipY ? -1 : 1;
  return (
    <svg
      viewBox="0 0 140 140"
      fill="none"
      className={className}
      style={{ transform: `scale(${sx}, ${sy})` }}
      aria-hidden="true"
    >
      {/* Delicate curving stems */}
      <path
        d="M12 128C22 92 42 58 92 28"
        stroke="#6d7f63"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M28 110C48 98 84 86 118 76"
        stroke="#7b8f74"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M42 74C32 50 28 34 32 16"
        stroke="#7b8f74"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* Sage eucalyptus leaves */}
      <path
        d="M18 104C4 94 6 76 20 74C28 84 26 98 18 104Z"
        fill="#93a78a"
        stroke="#5f7358"
        strokeWidth="1"
      />
      <path
        d="M52 54C48 36 62 24 76 30C74 44 62 54 52 54Z"
        fill="#889d80"
        stroke="#5f7358"
        strokeWidth="1"
      />
      <path
        d="M72 88C84 74 102 74 108 86C96 98 80 96 72 88Z"
        fill="#a3b59a"
        stroke="#5f7358"
        strokeWidth="1"
      />
      <path
        d="M36 92C26 84 18 68 26 56C38 64 42 80 36 92Z"
        fill="#b2c2a9"
        stroke="#6d8165"
        strokeWidth="0.9"
      />
      {/* Large dusty rose bloom */}
      <g transform="translate(36 42)">
        {[0, 60, 120, 180, 240, 300].map((d) => (
          <ellipse
            key={d}
            cx="0"
            cy="-11"
            rx="8.5"
            ry="11"
            transform={`rotate(${d})`}
            fill="#dba0ac"
            opacity="0.92"
          />
        ))}
        {[30, 102, 174, 246, 318].map((d) => (
          <ellipse
            key={d}
            cx="0"
            cy="-6.5"
            rx="6"
            ry="7.5"
            transform={`rotate(${d})`}
            fill="#c36f80"
            opacity="0.92"
          />
        ))}
        <circle cx="0" cy="0" r="6" fill="#8b3343" />
        <path
          d="M-3 -1C-2 -3.5 2 -3.5 3 -1C3.5 1.5 1.5 3.5 -1 3C-3 2.5 -3.5 0.5 -2 -1"
          stroke="#f3d6dc"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>
      {/* Cream daisy blossom */}
      <g transform="translate(88 30)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => (
          <ellipse
            key={d}
            cx="0"
            cy="-8.5"
            rx="3.4"
            ry="6.8"
            transform={`rotate(${d})`}
            fill="#fffaf1"
            stroke="#d4c0ab"
            strokeWidth="0.8"
          />
        ))}
        <circle cx="0" cy="0" r="4.5" fill="#d9ad5b" />
        <circle cx="-1.3" cy="-1.2" r="1.2" fill="#f7e3b2" />
      </g>
      {/* Soft blush tulip bud */}
      <g transform="translate(114 75) rotate(68)">
        <path
          d="M0 10C-8 4 -7 -10 0 -13C7 -10 8 4 0 10Z"
          fill="#eabcc5"
          stroke="#b86c7b"
          strokeWidth="0.9"
        />
        <path d="M-2 9C-2 1 -1 -5 0 -9" stroke="#fff7f0" strokeWidth="1" opacity="0.7" />
      </g>
      {/* Baby's breath tiny dots */}
      {[
        [102, 54, 2.8],
        [108, 48, 2.2],
        [98, 46, 2],
        [62, 18, 2.4],
        [54, 14, 2],
        [24, 12, 2.3],
        [18, 18, 1.8],
        [72, 106, 2.4],
        [64, 112, 1.9],
      ].map(([cx, cy, r], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r={r}
          fill="#fff9f1"
          stroke="#d6c4b0"
          strokeWidth="0.8"
        />
      ))}
    </svg>
  );
};

/** Horizontal pressed-flower divider garland */
export const PressedFlowerGarland: React.FC<{ className?: string }> = ({
  className = 'w-48 h-9',
}) => (
  <svg viewBox="0 0 220 40" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 22C52 18 82 20 110 20C138 20 168 18 208 22"
      stroke="#7b8f74"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
    {/* Small leaves along stem */}
    <ellipse cx="44" cy="15" rx="7" ry="3.2" transform="rotate(-24 44 15)" fill="#a2b49a" />
    <ellipse cx="70" cy="24" rx="7" ry="3.2" transform="rotate(18 70 24)" fill="#8ea386" />
    <ellipse cx="150" cy="24" rx="7" ry="3.2" transform="rotate(-18 150 24)" fill="#8ea386" />
    <ellipse cx="176" cy="15" rx="7" ry="3.2" transform="rotate(24 176 15)" fill="#a2b49a" />
    {/* Center blush rose */}
    <g transform="translate(110 20)">
      {[0, 72, 144, 216, 288].map((d) => (
        <circle
          key={d}
          cx={Math.cos((d * Math.PI) / 180) * 6.5}
          cy={Math.sin((d * Math.PI) / 180) * 6.5}
          r="5.2"
          fill="#d993a1"
        />
      ))}
      <circle cx="0" cy="0" r="4.6" fill="#843741" />
      <circle cx="-1" cy="-1" r="1.4" fill="#f3d6dc" opacity="0.8" />
    </g>
    {/* Flanking tiny cream blossoms */}
    {[86, 134].map((x) => (
      <g key={x} transform={`translate(${x} 20)`}>
        {[0, 60, 120, 180, 240, 300].map((d) => (
          <circle
            key={d}
            cx={Math.cos((d * Math.PI) / 180) * 3.8}
            cy={Math.sin((d * Math.PI) / 180) * 3.8}
            r="2.6"
            fill="#fff8ef"
            stroke="#d4bfa8"
            strokeWidth="0.6"
          />
        ))}
        <circle cx="0" cy="0" r="2.2" fill="#d9ad5b" />
      </g>
    ))}
    {/* Side buds */}
    <circle cx="24" cy="21" r="3" fill="#e5b3be" />
    <circle cx="196" cy="21" r="3" fill="#e5b3be" />
  </svg>
);

/** Vintage floral postage stamp for envelope corner */
export const FloralPostageStamp: React.FC<{ className?: string }> = ({
  className = 'w-14 h-16',
}) => (
  <svg viewBox="0 0 64 74" fill="none" className={className} aria-hidden="true">
    {/* Perforated stamp border */}
    <rect
      x="3"
      y="3"
      width="58"
      height="68"
      rx="2"
      fill="#fff8ef"
      stroke="#b99f86"
      strokeWidth="2.5"
      strokeDasharray="3 3"
    />
    <rect x="8" y="8" width="48" height="58" fill="#f4e6d8" stroke="#c7b7a3" strokeWidth="1" />
    {/* Tiny stem & flower inside stamp */}
    <path d="M32 52C32 42 30 34 32 25" stroke="#6d8165" strokeWidth="1.6" strokeLinecap="round" />
    <ellipse cx="26" cy="44" rx="5.5" ry="2.6" transform="rotate(-32 26 44)" fill="#8ea386" />
    <ellipse cx="38" cy="41" rx="5.5" ry="2.6" transform="rotate(28 38 41)" fill="#9eb196" />
    {[0, 72, 144, 216, 288].map((d) => (
      <circle
        key={d}
        cx={32 + Math.cos((d * Math.PI) / 180) * 6}
        cy={26 + Math.sin((d * Math.PI) / 180) * 6}
        r="4.6"
        fill="#d88f9f"
      />
    ))}
    <circle cx="32" cy="26" r="3.4" fill="#d9ad5b" />
    <text
      x="32"
      y="61"
      textAnchor="middle"
      fontSize="7"
      fontFamily="Cinzel, serif"
      fontWeight="700"
      fill="#561c24"
      letterSpacing="1.4"
    >
      HB
    </text>
  </svg>
);

const PETAL_SEEDS = [
  { left: '6%', delay: 0, dur: 9.5, size: 18, rot: -20, color: '#e8b4bf', drift: 32 },
  { left: '16%', delay: 2.2, dur: 11, size: 14, rot: 45, color: '#f3d4da', drift: -24 },
  { left: '28%', delay: 4.1, dur: 10.2, size: 16, rot: 12, color: '#d998a6', drift: 26 },
  { left: '42%', delay: 1.1, dur: 12, size: 12, rot: -55, color: '#fff3e2', drift: -18 },
  { left: '56%', delay: 3.3, dur: 9.8, size: 19, rot: 30, color: '#e5aeb9', drift: 30 },
  { left: '68%', delay: 0.6, dur: 11.5, size: 15, rot: -35, color: '#f2c9d1', drift: -28 },
  { left: '80%', delay: 2.8, dur: 10.6, size: 17, rot: 60, color: '#d48d9d', drift: 20 },
  { left: '91%', delay: 1.7, dur: 12.4, size: 13, rot: -12, color: '#a8bba0', drift: -22 },
  { left: '22%', delay: 6.1, dur: 10.4, size: 15, rot: 18, color: '#f5dce0', drift: 25 },
  { left: '74%', delay: 5.2, dur: 11.2, size: 14, rot: -40, color: '#e7b5c0', drift: -26 },
];

/** Gentle ambient falling petals behind the envelope modal */
export const FallingPetals: React.FC = () => (
  <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
    {PETAL_SEEDS.map((p, i) => (
      <motion.div
        key={i}
        initial={{ y: -40, x: 0, rotate: p.rot, opacity: 0 }}
        animate={{
          y: ['0vh', '108vh'],
          x: [0, p.drift, -p.drift * 0.6, p.drift * 0.5],
          rotate: [p.rot, p.rot + 210, p.rot + 390],
          opacity: [0, 0.78, 0.72, 0],
        }}
        transition={{
          duration: p.dur,
          delay: p.delay,
          repeat: Infinity,
          ease: 'linear',
        }}
        style={{ left: p.left, top: -20 }}
        className="absolute"
      >
        <svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2C17.5 4.2 21 10.2 18.8 16.5C17.4 20.5 14 22 12 22C10 22 6.6 20.5 5.2 16.5C3 10.2 6.5 4.2 12 2Z"
            fill={p.color}
            opacity="0.88"
          />
          <path
            d="M12 5C12.2 10 12 15 11.5 19"
            stroke="#fff7f0"
            strokeWidth="0.9"
            opacity="0.45"
          />
        </svg>
      </motion.div>
    ))}
  </div>
);

/** Celebratory petal burst when opening or sealing the envelope */
export const PetalBurst: React.FC<{ triggerKey: string | number }> = ({ triggerKey }) => {
  const particles = Array.from({ length: 16 }, (_, i) => {
    const angle = (i / 16) * Math.PI * 2 + (i % 2) * 0.14;
    const dist = 85 + (i % 4) * 28;
    const colors = ['#d98f9f', '#f2cbd3', '#fff4e4', '#9cb094', '#d9ad5b', '#b85c70'];
    return {
      dx: Math.cos(angle) * dist,
      dy: Math.sin(angle) * dist - 18,
      rot: i * 47,
      size: 10 + (i % 3) * 4,
      color: colors[i % colors.length],
    };
  });

  return (
    <div
      key={triggerKey}
      className="pointer-events-none absolute inset-0 flex items-center justify-center z-40"
      aria-hidden="true"
    >
      {particles.map((pt, idx) => (
        <motion.span
          key={idx}
          initial={{ x: 0, y: 0, scale: 0.2, opacity: 1, rotate: 0 }}
          animate={{
            x: pt.dx,
            y: pt.dy,
            scale: [0.4, 1.15, 0.7],
            opacity: [1, 0.95, 0],
            rotate: pt.rot + 160,
          }}
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          className="absolute"
        >
          <svg width={pt.size} height={pt.size} viewBox="0 0 24 24" fill="none">
            <path
              d="M12 2C17 4.5 20.5 10.5 18.2 16.8C16.8 20.3 13.8 22 12 22C10.2 22 7.2 20.3 5.8 16.8C3.5 10.5 7 4.5 12 2Z"
              fill={pt.color}
            />
          </svg>
        </motion.span>
      ))}
    </div>
  );
};
