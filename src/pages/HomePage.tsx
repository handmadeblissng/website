import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  Droplets,
  Feather,
  Layers,
  MessageSquareText,
  Sparkles,
  Sun,
  Tag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES } from '../data/products';
import { ProductArtwork } from '../components/ProductArtwork';
import { ProductCard } from '../components/ProductCard';

export const HomePage: React.FC = () => {
  const { openCategory, products } = useStore();

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const smoothHero = useSpring(heroScroll, { stiffness: 90, damping: 24 });

  const heroTitleY = useTransform(smoothHero, [0, 1], [0, 90]);
  const heroTitleOpacity = useTransform(smoothHero, [0, 0.85], [1, 0.12]);
  const floatLeftX = useTransform(smoothHero, [0, 1], [0, -70]);
  const floatLeftY = useTransform(smoothHero, [0, 1], [0, -45]);
  const floatRightX = useTransform(smoothHero, [0, 1], [0, 75]);
  const floatRightY = useTransform(smoothHero, [0, 1], [0, -60]);
  const floatBottomY = useTransform(smoothHero, [0, 1], [0, 55]);

  return (
    <div className="w-full overflow-x-clip">
      {/* ══════════════════════════════════════════════════════════
          HERO SECTION — Centered Brand Name, Tagline, Category Buttons
          ══════════════════════════════════════════════════════════ */}
      <section
        ref={heroRef}
        className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-[#561c24] px-4 sm:px-6 pt-24 sm:pt-28 pb-20 sm:pb-16 text-center text-[#E8d8c4] linen-texture linen-texture-dark"
      >
        {/* Subtle radial burgundy depth lighting */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 35%, rgba(109,41,50,0.92) 0%, rgba(86,28,36,0.98) 62%, #3d1218 100%)',
          }}
        />

        {/* Delicate floating editorial rings */}
        <motion.div
          aria-hidden
          style={{ y: floatBottomY }}
          className="pointer-events-none absolute left-1/2 top-1/2 h-[340px] w-[340px] sm:h-[760px] sm:w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#c7b7a3]/14"
        />
        <motion.div
          aria-hidden
          style={{ y: floatLeftY }}
          className="pointer-events-none absolute left-1/2 top-1/2 h-[240px] w-[240px] sm:h-[520px] sm:w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#E8d8c4]/16"
        />

        {/* Scroll-parallax floating category preview tiles (wide desktop >= 1280px) */}
        <motion.div
          style={{ x: floatLeftX, y: floatLeftY }}
          className="hidden xl:block absolute left-[4%] 2xl:left-[6%] top-[22%] z-0"
        >
          <motion.button
            type="button"
            onClick={() => openCategory('handmade')}
            initial={{ opacity: 0, scale: 0.9, rotate: -6 }}
            animate={{ opacity: 1, scale: 1, rotate: -6 }}
            transition={{ duration: 0.85, delay: 0.3 }}
            aria-label="Open Handmade Products"
            className="group block w-36 overflow-hidden rounded-2xl border border-[#c7b7a3]/40 bg-[#6d2932] p-1.5 shadow-2xl shadow-[#3d1218]/60 hover:scale-105 transition-transform"
          >
            <div className="aspect-square overflow-hidden rounded-xl">
              <ProductArtwork artwork="customised-journals" alt="Customised Journals" />
            </div>
            <p className="py-2 text-[10px] font-medium tracking-[0.2em] uppercase text-[#E8d8c4]">
              Handmade
            </p>
          </motion.button>
        </motion.div>

        <motion.div
          style={{ x: floatRightX, y: floatRightY }}
          className="hidden xl:block absolute right-[4%] 2xl:right-[6%] top-[20%] z-0"
        >
          <motion.button
            type="button"
            onClick={() => openCategory('digital')}
            initial={{ opacity: 0, scale: 0.9, rotate: 6 }}
            animate={{ opacity: 1, scale: 1, rotate: 6 }}
            transition={{ duration: 0.85, delay: 0.4 }}
            aria-label="Open Digital Products"
            className="group block w-36 overflow-hidden rounded-2xl border border-[#c7b7a3]/40 bg-[#6d2932] p-1.5 shadow-2xl shadow-[#3d1218]/60 hover:scale-105 transition-transform"
          >
            <div className="aspect-square overflow-hidden rounded-xl">
              <ProductArtwork artwork="brand-websites" alt="Brand Websites" />
            </div>
            <p className="py-2 text-[10px] font-mono tracking-[0.18em] uppercase text-[#E8d8c4]">
              Digital
            </p>
          </motion.button>
        </motion.div>

        <motion.div
          style={{ x: floatRightX, y: floatBottomY }}
          className="hidden xl:block absolute right-[6%] 2xl:right-[8%] bottom-[9%] z-0"
        >
          <motion.button
            type="button"
            onClick={() => openCategory('resin')}
            initial={{ opacity: 0, scale: 0.9, rotate: -4 }}
            animate={{ opacity: 1, scale: 1, rotate: -4 }}
            transition={{ duration: 0.85, delay: 0.5 }}
            aria-label="Open Resin Products"
            className="group block w-32 overflow-hidden rounded-2xl border border-[#c7b7a3]/45 bg-[#6d2932] p-1.5 shadow-2xl shadow-[#3d1218]/60 hover:scale-105 transition-transform resin-shine"
          >
            <div className="aspect-square overflow-hidden rounded-xl">
              <ProductArtwork artwork="trinket-tray" alt="Resin Trinket Tray" />
            </div>
            <p className="py-2 text-[10px] font-medium tracking-[0.2em] uppercase text-[#E8d8c4]">
              Resin
            </p>
          </motion.button>
        </motion.div>

        <motion.div
          style={{ x: floatLeftX, y: floatBottomY }}
          className="hidden xl:block absolute left-[6%] 2xl:left-[8%] bottom-[9%] z-0"
        >
          <motion.button
            type="button"
            onClick={() => openCategory('lippan')}
            initial={{ opacity: 0, scale: 0.9, rotate: 4 }}
            animate={{ opacity: 1, scale: 1, rotate: 4 }}
            transition={{ duration: 0.85, delay: 0.55 }}
            aria-label="Open Lippan Design Products"
            className="group block w-32 overflow-hidden rounded-2xl border border-[#c7b7a3]/45 bg-[#6d2932] p-1.5 shadow-2xl shadow-[#3d1218]/60 hover:scale-105 transition-transform resin-shine"
          >
            <div className="aspect-square overflow-hidden rounded-xl">
              <ProductArtwork artwork="lippan-wall-decor" alt="Lippan Wall Decor" />
            </div>
            <p className="py-2 text-[10px] font-medium tracking-[0.2em] uppercase text-[#E8d8c4]">
              Lippan
            </p>
          </motion.button>
        </motion.div>

        {/* Centered Hero Content */}
        <motion.div
          style={{ y: heroTitleY, opacity: heroTitleOpacity }}
          className="relative z-10 flex max-w-4xl flex-col items-center"
        >
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-[#c7b7a3]/35 bg-[#6d2932]/55 px-3 sm:px-4 py-1.5 text-[9.5px] min-[380px]:text-[10px] sm:text-xs font-medium tracking-[0.14em] sm:tracking-[0.26em] uppercase text-[#E8d8c4] backdrop-blur-sm"
          >
            <Sparkles className="h-3 w-3 shrink-0 text-[#c7b7a3]" />
            Handmade &bull; Digital &bull; Resin &bull; Lippan
          </motion.span>

          {/* Brand Name Centered */}
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 sm:mt-7 font-display text-[2.65rem] min-[380px]:text-5xl sm:text-7xl md:text-8xl lg:text-[96px] font-semibold leading-[0.94] tracking-[0.06em] sm:tracking-[0.1em] text-[#E8d8c4]"
          >
            HANDMADE
            <br />
            <span className="italic font-normal tracking-[0.1em] sm:tracking-[0.14em] text-[#E8d8c4]">
              BLISS
            </span>
          </motion.h1>

          {/* Divider line */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="my-5 sm:my-6 h-px w-24 sm:w-28 bg-gradient-to-r from-transparent via-[#c7b7a3] to-transparent"
          />

          {/* Tagline directly below Brand Name in center */}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.3 }}
            className="font-serif italic text-lg min-[380px]:text-xl sm:text-2xl md:text-[28px] tracking-[0.02em] text-[#c7b7a3]"
          >
            &ldquo;Our Service Is All That You Need&rdquo;
          </motion.p>

          {/* Category Buttons directly below Tagline (tap opens Product List) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.42 }}
            className="mt-8 sm:mt-10 grid w-full max-w-3xl grid-cols-2 gap-2.5 sm:gap-3.5 lg:grid-cols-4"
          >
            {CATEGORIES.map((cat) => {
              const Icon =
                cat.slug === 'handmade'
                  ? Feather
                  : cat.slug === 'digital'
                  ? Layers
                  : cat.slug === 'resin'
                  ? Droplets
                  : Sun;
              return (
                <motion.button
                  key={cat.slug}
                  type="button"
                  whileHover={{ y: -4, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => openCategory(cat.slug)}
                  className="group flex flex-col items-center justify-center gap-1.5 sm:gap-2 rounded-2xl border border-[#c7b7a3]/40 bg-[#6d2932]/70 px-3 py-3.5 sm:px-5 sm:py-4 text-center backdrop-blur-sm transition-colors hover:border-[#E8d8c4] hover:bg-[#E8d8c4] hover:text-[#561c24]"
                >
                  <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-[#c7b7a3]/40 bg-[#561c24]/60 text-[#E8d8c4] transition-colors group-hover:border-[#561c24]/30 group-hover:bg-[#561c24] group-hover:text-[#E8d8c4]">
                    <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </div>
                  <span className="text-[11px] sm:text-xs font-semibold tracking-[0.12em] sm:tracking-[0.16em] uppercase">
                    {cat.shortTitle}
                  </span>
                  <span className="flex items-center gap-1 text-[9.5px] sm:text-[10px] tracking-[0.1em] sm:tracking-[0.12em] uppercase text-[#c7b7a3] transition-colors group-hover:text-[#6d2932]">
                    {products.filter((p) => p.category === cat.slug).length} Products <ArrowRight className="h-3 w-3" />
                  </span>
                </motion.button>
              );
            })}
          </motion.div>

          {/* Secondary scroll cue */}
          <motion.a
            href="#category-handmade"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.85 }}
            className="mt-12 inline-flex flex-col items-center gap-2 text-[10px] font-medium tracking-[0.26em] uppercase text-[#c7b7a3] transition hover:text-[#E8d8c4]"
          >
            <span>Scroll to Explore</span>
            <motion.span
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ArrowDown className="h-4 w-4" />
            </motion.span>
          </motion.a>
        </motion.div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          SCROLL BAND 1 — HANDMADE PRODUCTS
          Animation Theme: Hand-stitched running thread & loom weave
          ══════════════════════════════════════════════════════════ */}
      <HandmadeScrollSection />

      {/* ══════════════════════════════════════════════════════════
          SCROLL BAND 2 — DIGITAL PRODUCTS
          Animation Theme: Blueprint coordinate grid & fanned artboards
          ══════════════════════════════════════════════════════════ */}
      <DigitalScrollSection />

      {/* ══════════════════════════════════════════════════════════
          SCROLL BAND 3 — RESIN PRODUCTS
          Animation Theme: Liquid pour wave morph, glossy shimmer & floating petals
          ══════════════════════════════════════════════════════════ */}
      <ResinScrollSection />

      {/* ══════════════════════════════════════════════════════════
          SCROLL BAND 4 — LIPPAN DESIGN PRODUCTS
          Animation Theme: Rotating concentric mandala & twinkling mirror-work
          ══════════════════════════════════════════════════════════ */}
      <LippanScrollSection />

      {/* ══════════════════════════════════════════════════════════
          HOW CUSTOM ORDERS WORK STRIP
          ══════════════════════════════════════════════════════════ */}
      <section className="relative bg-[#E8d8c4] py-14 sm:py-20 px-4 sm:px-6 text-[#561c24] border-t border-[#c7b7a3]/70">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-10 sm:mb-12">
            <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#6d2932]">
              How Custom Orders Work
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold tracking-[0.04em]">
              Made To Your Exact Vision
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                icon: MessageSquareText,
                step: 'Step 01',
                title: 'Describe Your Order',
                body: 'Choose Handmade, Digital, Resin, or Lippan pieces and describe colors, names, sizes, occasion, and timeline — no payment upfront.',
              },
              {
                icon: Tag,
                step: 'Step 02',
                title: 'Receive Custom Quote',
                body: 'Our studio reviews your request, accepts or updates you with a reason, and shares a tailored price quote & delivery window.',
              },
              {
                icon: CheckCircle2,
                step: 'Step 03',
                title: 'Pay 50% & Confirm Order',
                body: 'Pay 50% advance via QR (enter UTR) to start work, then pay the remaining 50% before shipping. No COD.',
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.55, delay: i * 0.1 }}
                className="rounded-3xl border border-[#c7b7a3] bg-[#f3e8d8] p-5 sm:p-7 text-center"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#561c24] text-[#E8d8c4]">
                  <item.icon className="h-5 w-5" />
                </div>
                <p className="mt-4 font-mono text-[10px] font-bold tracking-[0.2em] uppercase text-[#6d2932]">
                  {item.step}
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#6d2932]/90">
                  {item.body}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

/* ────────────────────────────────────────────────────────────────
   SECTION 1: HANDMADE — Stitch drawing + Woven Shuttle Parallax
   ──────────────────────────────────────────────────────────────── */
const HandmadeScrollSection: React.FC = () => {
  const { openCategory } = useStore();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 75, damping: 22 });

  const stitchLength = useTransform(smooth, [0.04, 0.68], [0, 1]);
  const weaveLeftX = useTransform(smooth, [0, 0.34], [-18, 0]);
  const weaveRightX = useTransform(smooth, [0, 0.34], [18, 0]);
  const bobbinRotate = useTransform(smooth, [0, 1], [-18, 22]);

  const { products } = useStore();
  const handmadeList = products.filter((p) => p.category === 'handmade');
  const pickedHandmade = [
    handmadeList.find((p) => p.artwork === 'gift-hamper'),
    handmadeList.find((p) => p.artwork === 'customised-ring-platter'),
    handmadeList.find((p) => p.artwork === 'artificial-bouquets'),
  ].filter((p): p is NonNullable<typeof p> => Boolean(p));
  const featured = pickedHandmade.length > 0 ? pickedHandmade : handmadeList.slice(0, 3);

  return (
    <section
      id="category-handmade"
      ref={ref}
      className="relative overflow-hidden bg-[#E8d8c4] py-16 sm:py-24 lg:py-32 px-4 sm:px-6 text-[#561c24] linen-texture"
    >
      {/* Animated scroll-drawn embroidery stitch thread line across the top */}
      <svg
        aria-hidden
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="pointer-events-none absolute top-4 left-0 right-0 h-24 w-full opacity-50"
      >
        <motion.path
          d="M-20 64 Q 180 12, 360 64 T 720 64 T 1080 64 T 1460 64"
          fill="none"
          stroke="#6d2932"
          strokeWidth="2.5"
          strokeDasharray="10 8"
          style={{ pathLength: stitchLength }}
        />
      </svg>

      {/* Decorative rotating woven medallion */}
      <motion.div
        aria-hidden
        style={{ rotate: bobbinRotate }}
        className="pointer-events-none absolute -right-24 top-28 hidden lg:flex h-64 w-64 items-center justify-center rounded-full border border-dashed border-[#6d2932]/25"
      >
        <div className="h-44 w-44 rounded-full border border-[#561c24]/18" />
      </motion.div>

      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Narrative Left */}
          <motion.div style={{ x: weaveLeftX }} className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#6d2932]/30 bg-[#f3e8d8] px-4 py-1.5 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#6d2932]">
              <Feather className="h-3.5 w-3.5" /> 01 / Handmade Products ({handmadeList.length})
            </span>

            <h2 className="mt-5 font-display text-[2.25rem] sm:text-5xl lg:text-6xl font-semibold leading-[1.02]">
              Crafted Slowly,
              <br />
              <span className="italic font-normal text-[#6d2932]">Felt Forever.</span>
            </h2>

            <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#6d2932]/90">
              Working models, gift &amp; wedding hampers, decor files, canvas paintings,
              customised journals, ring platters, artificial bouquets, mystery jars,
              and wax-sealed letters crafted to order.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {['Models & Files', 'Wedding Hampers', 'Bouquets & Letters'].map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-dashed border-[#6d2932]/45 bg-[#c7b7a3]/30 px-3.5 py-1 text-xs font-medium text-[#561c24]"
                >
                  {tag}
                </span>
              ))}
            </div>

            <button
              type="button"
              onClick={() => openCategory('handmade')}
              className="group mt-7 sm:mt-8 inline-flex w-full sm:w-auto items-center justify-center gap-3 rounded-full bg-[#561c24] px-6 sm:px-7 py-3.5 sm:py-4 text-xs font-semibold tracking-[0.16em] sm:tracking-[0.18em] uppercase text-[#E8d8c4] shadow-lg shadow-[#561c24]/25 transition hover:bg-[#6d2932] active:scale-95"
            >
              <span>Explore All 18 Handmade</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </motion.div>

          {/* Collage Right */}
          <motion.div
            style={{ x: weaveRightX }}
            className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5"
          >
            <div className="group relative overflow-hidden rounded-[28px] border border-[#c7b7a3] bg-[#f3e8d8] p-2 shadow-xl shadow-[#561c24]/10 sm:mt-10">
              <div className="aspect-square overflow-hidden rounded-[22px]">
                <ProductArtwork artwork="customised-journals" alt="Customised Journals" />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-3">
                <span className="font-display text-lg font-semibold">Customised Journals</span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6d2932]">
                  Custom Quote
                </span>
              </div>
            </div>

            <div className="group relative overflow-hidden rounded-[28px] border border-[#c7b7a3] bg-[#f3e8d8] p-2 shadow-xl shadow-[#561c24]/10">
              <div className="aspect-square overflow-hidden rounded-[22px]">
                <ProductArtwork artwork="poster" alt="Poster" />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-3">
                <span className="font-display text-lg font-semibold">Custom Posters</span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6d2932]">
                  Custom Quote
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((prod, idx) => (
            <ProductCard key={prod.id} product={prod} index={idx} />
          ))}
        </div>

        <svg
          aria-hidden
          viewBox="0 0 1200 40"
          preserveAspectRatio="none"
          className="mt-14 h-8 w-full opacity-40"
        >
          <motion.line
            x1="0"
            y1="20"
            x2="1200"
            y2="20"
            stroke="#561c24"
            strokeWidth="2"
            strokeDasharray="14 10"
            style={{ pathLength: stitchLength }}
          />
        </svg>
      </div>
    </section>
  );
};


/* ────────────────────────────────────────────────────────────────
   SECTION 2: DIGITAL — Blueprint Grid & Fanned Artboard Stack
   ──────────────────────────────────────────────────────────────── */
const DigitalScrollSection: React.FC = () => {
  const { openCategory } = useStore();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 80, damping: 24 });

  const leftCardX = useTransform(smooth, [0.1, 0.55], [40, -68]);
  const leftCardRotate = useTransform(smooth, [0.1, 0.55], [-2, -12]);
  const rightCardX = useTransform(smooth, [0.1, 0.55], [-40, 68]);
  const rightCardRotate = useTransform(smooth, [0.1, 0.55], [2, 12]);
  const centerCardY = useTransform(smooth, [0.1, 0.55], [30, -18]);
  const gridShiftY = useTransform(smooth, [0, 1], [-40, 40]);

  const { products } = useStore();
  const digitalList = products.filter((p) => p.category === 'digital');
  const pickedDigital = [
    digitalList.find((p) => p.artwork === 'ppt'),
    digitalList.find((p) => p.artwork === 'ebook-cover'),
    digitalList.find((p) => p.artwork === 'brand-websites'),
  ].filter((p): p is NonNullable<typeof p> => Boolean(p));
  const featured = pickedDigital.length > 0 ? pickedDigital : digitalList.slice(0, 3);

  return (
    <section
      id="category-digital"
      ref={ref}
      className="relative overflow-hidden bg-[#561c24] py-16 sm:py-24 lg:py-32 px-4 sm:px-6 text-[#E8d8c4]"
    >
      <motion.div
        aria-hidden
        style={{ y: gridShiftY }}
        className="pointer-events-none absolute -inset-12 digital-grid opacity-70"
      />

      <span className="pointer-events-none hidden sm:block absolute top-8 left-8 font-mono text-[10px] tracking-[0.22em] text-[#c7b7a3]/60">
        [ GRID 40PX / DIGITAL_STUDIO ]
      </span>
      <span className="pointer-events-none hidden sm:block absolute top-8 right-8 font-mono text-[10px] tracking-[0.22em] text-[#c7b7a3]/60">
        PPT &bull; WEB &bull; SOCIAL
      </span>

      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="grid items-center gap-14 lg:grid-cols-12">
          {/* Interactive Fanned Artboard Stack Left */}
          <div className="lg:col-span-6 relative flex min-h-[290px] min-[420px]:min-h-[340px] sm:min-h-[440px] items-center justify-center scale-[0.82] min-[380px]:scale-90 sm:scale-100">
            <motion.div
              style={{ x: leftCardX, rotate: leftCardRotate }}
              className="absolute w-44 sm:w-60 overflow-hidden rounded-2xl border border-[#c7b7a3]/45 bg-[#6d2932] p-2 shadow-2xl shadow-[#3d1218]/60"
            >
              <div className="aspect-square overflow-hidden rounded-xl">
                <ProductArtwork artwork="flyers" alt="Flyers" />
              </div>
              <p className="mt-2 px-1 font-mono text-[10px] tracking-[0.14em] uppercase text-[#c7b7a3]">
                02 / Flyers &amp; Pamphlets
              </p>
            </motion.div>

            <motion.div
              style={{ x: rightCardX, rotate: rightCardRotate }}
              className="absolute w-44 sm:w-60 overflow-hidden rounded-2xl border border-[#c7b7a3]/45 bg-[#6d2932] p-2 shadow-2xl shadow-[#3d1218]/60"
            >
              <div className="aspect-square overflow-hidden rounded-xl">
                <ProductArtwork artwork="brand-social-media" alt="Brand Social Media Management" />
              </div>
              <p className="mt-2 px-1 font-mono text-[10px] tracking-[0.14em] uppercase text-[#c7b7a3]">
                03 / Social Media
              </p>
            </motion.div>

            <motion.div
              style={{ y: centerCardY }}
              className="relative z-10 w-52 sm:w-72 overflow-hidden rounded-2xl border-2 border-[#E8d8c4]/70 bg-[#E8d8c4] p-2 shadow-2xl shadow-[#3d1218]/75"
            >
              <div className="aspect-square overflow-hidden rounded-xl">
                <ProductArtwork artwork="brand-websites" alt="Brand Websites" />
              </div>
              <div className="flex items-center justify-between px-2 py-2.5 text-[#561c24]">
                <span className="font-mono text-[10px] font-bold tracking-[0.14em] uppercase">
                  01 / Brand Websites
                </span>
                <span className="rounded-full bg-[#561c24] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#E8d8c4]">
                  On Quote
                </span>
              </div>
            </motion.div>
          </div>

          {/* Narrative Right */}
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#c7b7a3]/40 bg-[#6d2932]/75 px-4 py-1.5 font-mono text-[10px] font-medium tracking-[0.2em] uppercase text-[#E8d8c4]">
              <Layers className="h-3.5 w-3.5" /> 02 / Digital Products ({digitalList.length})
            </span>

            <h2 className="mt-5 font-display text-[2.25rem] sm:text-5xl lg:text-6xl font-semibold leading-[1.02]">
              Designed Crisp,
              <br />
              <span className="italic font-normal text-[#c7b7a3]">Delivered Fast.</span>
            </h2>

            <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#c7b7a3]">
              PPT presentations, flyers, pamphlets, digital cards, e-book covers,
              digital scrapbooks, infographics, e-magazines, brand websites, and
              complete brand social media management.
            </p>

            <div className="mt-7 grid grid-cols-3 gap-3">
              {[
                { label: 'Shipping', val: '₹0' },
                { label: 'Services', val: '10' },
                { label: 'Pricing', val: 'Custom' },
              ].map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-2xl border border-[#c7b7a3]/25 bg-[#6d2932]/50 px-3 py-3 text-center"
                >
                  <p className="font-mono text-base sm:text-lg font-bold text-[#E8d8c4]">
                    {spec.val}
                  </p>
                  <p className="mt-0.5 text-[10px] tracking-[0.16em] uppercase text-[#c7b7a3]">
                    {spec.label}
                  </p>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => openCategory('digital')}
              className="group mt-7 sm:mt-8 inline-flex w-full sm:w-auto items-center justify-center gap-3 rounded-full bg-[#E8d8c4] px-6 sm:px-7 py-3.5 sm:py-4 text-xs font-semibold tracking-[0.16em] sm:tracking-[0.18em] uppercase text-[#561c24] shadow-xl shadow-[#3d1218]/40 transition hover:bg-[#f3e8d8] active:scale-95"
            >
              <span>Explore All 10 Digital</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((prod, idx) => (
            <ProductCard key={prod.id} product={prod} darkSurface index={idx} />
          ))}
        </div>
      </div>
    </section>
  );
};


/* ────────────────────────────────────────────────────────────────
   SECTION 3: RESIN — Liquid Pour Wave Flow & Floating Petals
   ──────────────────────────────────────────────────────────────── */
const ResinScrollSection: React.FC = () => {
  const { openCategory } = useStore();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 65, damping: 20 });

  const pourWaveX = useTransform(smooth, [0, 1], [-80, 60]);
  const droplet1Y = useTransform(smooth, [0, 1], [60, -70]);
  const droplet2Y = useTransform(smooth, [0, 1], [-40, 80]);
  const trayTilt = useTransform(smooth, [0.1, 0.7], [-5, 4]);

  const { products } = useStore();
  const resinList = products.filter((p) => p.category === 'resin');
  const pickedResin = [
    resinList.find((p) => p.artwork === 'trinket-tray'),
    resinList.find((p) => p.artwork === 'resin-name-plates'),
    resinList.find((p) => p.artwork === 'resin-coasters'),
  ].filter((p): p is NonNullable<typeof p> => Boolean(p));
  const featured = pickedResin.length > 0 ? pickedResin : resinList.slice(0, 3);

  return (
    <section
      id="category-resin"
      ref={ref}
      className="relative overflow-hidden bg-[#c7b7a3] py-16 sm:py-24 lg:py-32 px-4 sm:px-6 text-[#561c24]"
    >
      <motion.svg
        aria-hidden
        style={{ x: pourWaveX }}
        viewBox="0 0 1600 260"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -top-2 left-0 w-[115%] h-44 opacity-20"
      >
        <path
          d="M0,120 C260,220 520,20 820,110 C1120,200 1340,40 1600,130 L1600,0 L0,0 Z"
          fill="#561c24"
        />
      </motion.svg>

      <motion.div
        aria-hidden
        style={{ y: droplet1Y }}
        className="pointer-events-none absolute left-[6%] top-[36%] h-24 w-24 rounded-[58%_42%_62%_38%/48%_58%_42%_52%] bg-gradient-to-br from-[#6d2932]/45 to-[#E8d8c4]/55 blur-[1px] backdrop-blur-sm"
      />
      <motion.div
        aria-hidden
        style={{ y: droplet2Y }}
        className="pointer-events-none absolute right-[5%] top-[24%] h-32 w-32 rounded-[42%_58%_38%_62%/55%_44%_56%_45%] bg-gradient-to-tr from-[#561c24]/30 via-[#6d2932]/20 to-[#E8d8c4]/70"
      />

      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#561c24]/30 bg-[#E8d8c4]/85 px-4 py-1.5 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#561c24]">
              <Droplets className="h-3.5 w-3.5" /> 03 / Resin Products ({resinList.length})
            </span>

            <h2 className="mt-5 font-display text-[2.25rem] sm:text-5xl lg:text-6xl font-semibold leading-[1.02]">
              Poured in Motion,
              <br />
              <span className="italic font-normal text-[#6d2932]">Sealed Like Glass.</span>
            </h2>

            <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#561c24]/90">
              Earrings, pendants, bookmarks, bracelets, keyrings, preserving moments
              hampers, coasters, photo frames, name plates, wallart, trinket trays,
              and paper weights cured to a crystal mirror gloss.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {['Jewelry & Keyrings', 'Name Plates & Frames', 'Floral Preservation'].map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-[#E8d8c4]/75 px-3.5 py-1 text-xs font-medium text-[#561c24] border border-[#561c24]/15"
                >
                  {tag}
                </span>
              ))}
            </div>

            <button
              type="button"
              onClick={() => openCategory('resin')}
              className="group resin-shine mt-7 sm:mt-8 inline-flex w-full sm:w-auto items-center justify-center gap-3 rounded-full bg-[#561c24] px-6 sm:px-7 py-3.5 sm:py-4 text-xs font-semibold tracking-[0.16em] sm:tracking-[0.18em] uppercase text-[#E8d8c4] shadow-xl shadow-[#561c24]/25 transition hover:bg-[#6d2932] active:scale-95"
            >
              <span>Explore All 12 Resin</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>

          <div className="lg:col-span-7 flex justify-center">
            <motion.div
              style={{ rotate: trayTilt }}
              className="group resin-shine relative w-full max-w-lg overflow-hidden rounded-[36px] border-2 border-[#E8d8c4]/85 bg-[#E8d8c4] p-3 shadow-2xl shadow-[#561c24]/25"
            >
              <div className="aspect-[4/3] overflow-hidden rounded-[26px]">
                <ProductArtwork artwork="trinket-tray" alt="Trinket Tray" />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-3.5 sm:py-4">
                <div>
                  <p className="font-display text-2xl font-semibold text-[#561c24]">
                    Trinket Tray
                  </p>
                  <p className="text-xs text-[#6d2932]">
                    Pressed wine roses &amp; hand-gilded gold rim
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-[#561c24] px-3.5 sm:px-4 py-1.5 text-[10px] sm:text-xs font-semibold uppercase tracking-[0.12em] text-[#E8d8c4]">
                  Custom Quote
                </span>
              </div>
            </motion.div>
          </div>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((prod, idx) => (
            <ProductCard key={prod.id} product={prod} index={idx} />
          ))}
        </div>
      </div>
    </section>
  );
};

/* ────────────────────────────────────────────────────────────────
   SECTION 4: LIPPAN DESIGN — Rotating Mandala & Mirror-Work Glow
   ──────────────────────────────────────────────────────────────── */
const LippanScrollSection: React.FC = () => {
  const { openCategory, products } = useStore();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 70, damping: 22 });

  const outerMandalaRotate = useTransform(smooth, [0, 1], [-24, 34]);
  const innerMandalaRotate = useTransform(smooth, [0, 1], [28, -32]);
  const mirrorScale = useTransform(smooth, [0.15, 0.55, 0.9], [0.92, 1.04, 0.96]);

  const lippanList = products.filter((p) => p.category === 'lippan');
  const pickedLippan = [
    lippanList.find((p) => p.artwork === 'lippan-diya-holders'),
    lippanList.find((p) => p.artwork === 'lippan-tilak-platter'),
    lippanList.find((p) => p.artwork === 'lippan-rangoli'),
  ].filter((p): p is NonNullable<typeof p> => Boolean(p));
  const featured = pickedLippan.length > 0 ? pickedLippan : lippanList.slice(0, 3);

  return (
    <section
      id="category-lippan"
      ref={ref}
      className="relative overflow-hidden bg-[#561c24] py-16 sm:py-24 lg:py-32 px-4 sm:px-6 text-[#E8d8c4] linen-texture linen-texture-dark"
    >
      {/* Rotating concentric clay-relief mandala rings behind the section */}
      <motion.div
        aria-hidden
        style={{ rotate: outerMandalaRotate }}
        className="pointer-events-none absolute -left-36 top-16 hidden md:flex h-[460px] w-[460px] items-center justify-center rounded-full border-2 border-dashed border-[#c7b7a3]/18"
      >
        <div className="h-[340px] w-[340px] rounded-full border border-[#E8d8c4]/14" />
      </motion.div>

      <motion.div
        aria-hidden
        style={{ rotate: innerMandalaRotate }}
        className="pointer-events-none absolute -right-28 bottom-20 hidden lg:flex h-80 w-80 items-center justify-center rounded-full border border-dashed border-[#E8d8c4]/20"
      >
        <div className="h-56 w-56 rotate-45 rounded-[30%] border border-[#c7b7a3]/18" />
      </motion.div>

      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Mandala Medallion Centerpiece Left */}
          <div className="lg:col-span-6 flex justify-center order-2 lg:order-1">
            <motion.div
              style={{ scale: mirrorScale }}
              className="group resin-shine relative w-full max-w-md overflow-hidden rounded-[36px] border-2 border-[#c7b7a3]/60 bg-[#6d2932] p-3 shadow-2xl shadow-[#3d1218]/65"
            >
              <div className="aspect-square overflow-hidden rounded-[26px]">
                <ProductArtwork artwork="lippan-wall-decor" alt="Lippan Wall Decor" />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-3.5 sm:py-4">
                <div>
                  <p className="font-display text-2xl font-semibold text-[#E8d8c4]">
                    Wall Decor Mandala
                  </p>
                  <p className="text-xs text-[#c7b7a3]">
                    Hand-sculpted mud relief &amp; mirror work
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-[#E8d8c4] px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#561c24]">
                  Custom Quote
                </span>
              </div>
            </motion.div>
          </div>

          {/* Narrative Right */}
          <div className="lg:col-span-6 order-1 lg:order-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#c7b7a3]/40 bg-[#6d2932]/75 px-4 py-1.5 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E8d8c4]">
              <Sun className="h-3.5 w-3.5" /> 04 / Lippan Design Products ({lippanList.length})
            </span>

            <h2 className="mt-5 font-display text-[2.25rem] sm:text-5xl lg:text-6xl font-semibold leading-[1.02]">
              Sculpted in Clay,
              <br />
              <span className="italic font-normal text-[#c7b7a3]">Lit by Mirrors.</span>
            </h2>

            <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#c7b7a3]">
              Diya holders, mandala wall decor, ornate photo frames, tilak platters,
              reusable modular rangolis, and ceremonial chaukis — blending timeless
              traditional Lippan craftsmanship with refined contemporary tones.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {['Diya Holders & Rangoli', 'Tilak Platter & Chauki', 'Wall Decor & Frames'].map(
                (tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-dashed border-[#c7b7a3]/45 bg-[#6d2932]/50 px-3.5 py-1 text-xs font-medium text-[#E8d8c4]"
                  >
                    {tag}
                  </span>
                )
              )}
            </div>

            <button
              type="button"
              onClick={() => openCategory('lippan')}
              className="group resin-shine mt-7 sm:mt-8 inline-flex w-full sm:w-auto items-center justify-center gap-3 rounded-full bg-[#E8d8c4] px-6 sm:px-7 py-3.5 sm:py-4 text-xs font-semibold tracking-[0.16em] sm:tracking-[0.18em] uppercase text-[#561c24] shadow-xl shadow-[#3d1218]/45 transition hover:bg-[#f3e8d8] active:scale-95"
            >
              <span>Explore All {lippanList.length} Lippan</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((prod, idx) => (
            <ProductCard key={prod.id} product={prod} darkSurface index={idx} />
          ))}
        </div>
      </div>
    </section>
  );
};
