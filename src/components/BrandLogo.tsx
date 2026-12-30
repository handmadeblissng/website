import React from 'react';

interface BrandMonogramProps {
  className?: string;
  variant?: 'dark' | 'light';
}

/**
 * Renders the circular "HB" atelier monogram emblem extracted from logo-wine.jpg
 * (matching the favicon and primary wine brand mark across navbar and footer).
 */
export const BrandMonogram: React.FC<BrandMonogramProps> = ({
  className = 'h-10 w-10',
}) => {
  return (
    <img
      src="/favicon.png?v=2"
      alt="Handmade Bliss Emblem"
      className={`${className} rounded-full object-cover select-none`}
      draggable={false}
    />
  );
};

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'lg';
  subtitle?: string;
  showQuote?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'dark',
  size = 'sm',
  subtitle = 'Our Service Is All That You Need',
  showQuote = false,
}) => {
  const isDark = variant === 'dark';
  const titleColor = isDark ? 'text-[#E8d8c4]' : 'text-[#561c24]';
  const subColor = isDark ? 'text-[#c7b7a3]' : 'text-[#6d2932]';
  const ruleColor = isDark ? 'bg-[#c7b7a3]/50' : 'bg-[#6d2932]/40';

  if (size === 'lg') {
    return (
      <span className="inline-flex items-center gap-3 sm:gap-3.5 text-left">
        <BrandMonogram
          variant={variant}
          className="h-12 w-12 sm:h-14 sm:w-14 shrink-0 transition-transform duration-300 group-hover:scale-105"
        />
        <span className="flex flex-col leading-none">
          <span className={`flex flex-wrap items-baseline gap-x-2 ${titleColor}`}>
            <span className="font-script text-[1.7rem] sm:text-[2.2rem] leading-[0.82] font-normal tracking-normal">
              Handmade
            </span>
            <span className="font-logo text-lg sm:text-2xl font-medium tracking-[0.2em] sm:tracking-[0.22em] uppercase">
              Bliss
            </span>
          </span>
          {showQuote ? (
            <span className={`font-serif italic text-xs sm:text-sm mt-1 ${subColor}`}>
              &ldquo;Our Service Is All That You Need&rdquo;
            </span>
          ) : (
            <span className={`mt-1.5 flex items-center gap-2 text-[10px] tracking-[0.24em] sm:tracking-[0.28em] uppercase ${subColor}`}>
              <span className={`h-px w-5 ${ruleColor}`} />
              <span>{subtitle}</span>
            </span>
          )}
        </span>
      </span>
    );
  }

  return (
    <span className="flex shrink-0 items-center gap-1.5 min-[380px]:gap-2 sm:gap-2.5 text-left whitespace-nowrap">
      <BrandMonogram
        variant={variant}
        className="h-7 w-7 min-[380px]:h-9 min-[380px]:w-9 sm:h-10 sm:w-10 shrink-0 transition-transform duration-300 group-hover:scale-105"
      />
      <span className="flex flex-col leading-none">
        <span className={`flex items-baseline gap-1 sm:gap-1.5 ${titleColor}`}>
          <span className="font-script text-[1.12rem] min-[380px]:text-[1.45rem] sm:text-[1.68rem] leading-[0.78] font-normal">
            Handmade
          </span>
          <span className="font-logo text-[9.5px] min-[380px]:text-[12.5px] sm:text-[14.5px] font-semibold tracking-[0.12em] min-[380px]:tracking-[0.2em] sm:tracking-[0.24em] uppercase">
            Bliss
          </span>
        </span>
        <span
          className={`hidden sm:block text-[7.5px] font-medium tracking-[0.11em] uppercase mt-1 ${subColor}`}
        >
          {subtitle}
        </span>
      </span>
    </span>
  );
};
