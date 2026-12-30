import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Flame,
  ShieldCheck,
  Sliders,
  Star,
  Timer,
  Zap,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { UK_SIZES } from '../../types';
import { formatInr } from '../../utils/format';
import { RealisticShoeStage } from '../3d/RealisticShoeStage';
import { ProductCard } from '../common/ProductCard';
import { ShoeThumbnail3D } from '../common/ShoeThumbnail3D';

type ShowcaseFilter = 'all' | 'trending' | 'best' | 'limited';

const COLLECTION_IMAGES: Record<string, string> = {
  'cat-running': '/images/shoes/nx-700.jpg',
  'cat-street': '/images/shoes/vx-9.jpg',
  'cat-basketball': '/images/shoes/kinetix-hi.jpg',
  'cat-minimal': '/images/shoes/zero-g.jpg',
  'cat-limited': '/images/shoes/obsidian-x.jpg',
};

function getStageTheme(soleHex: string): { bg: string; accent: string; btnText: string } {
  const s = soleHex.toLowerCase();
  if (s === '#b6ff00') {
    return {
      bg: 'radial-gradient(ellipse 68% 62% at 50% 52%, #1d2d25 0%, #0d1310 58%, #070709 100%)',
      accent: '#B6FF00',
      btnText: '#0A100D',
    };
  }
  if (s === '#ff5500') {
    return {
      bg: 'radial-gradient(ellipse 68% 62% at 50% 52%, #241612 0%, #0f0b0a 58%, #070709 100%)',
      accent: '#FF6A1F',
      btnText: '#0B0908',
    };
  }
  if (s === '#111115' || s === '#18181d') {
    return {
      bg: 'radial-gradient(ellipse 68% 62% at 50% 52%, #1b2821 0%, #0b100d 58%, #070709 100%)',
      accent: '#B6FF00',
      btnText: '#0A100D',
    };
  }
  if (s === '#c9cdd4' || s === '#e4e4e7') {
    return {
      bg: 'radial-gradient(ellipse 68% 62% at 50% 52%, #20262d 0%, #0e1115 58%, #070709 100%)',
      accent: '#D8DCE3',
      btnText: '#0B0D10',
    };
  }
  return {
    bg: 'radial-gradient(ellipse 68% 62% at 50% 52%, #1c2822 0%, #0c110f 58%, #070709 100%)',
    accent: '#B6FF00',
    btnText: '#0A100D',
  };
}

export const LandingPage: React.FC = () => {
  const {
    products,
    categories,
    navigate,
    openCustomizerFor,
    addToCart,
    subscribeNewsletter,
    notify,
  } = useStore();

  const [heroIdx, setHeroIdx] = useState(0);
  const [colorIdx, setColorIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>('UK 8');
  const [filter, setFilter] = useState<ShowcaseFilter>('all');

  const [email, setEmail] = useState('');
  const [submittingNews, setSubmittingNews] = useState(false);

  const [timeLeft, setTimeLeft] = useState({ d: 6, h: 14, m: 32, s: 18 });
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.s > 0) return { ...prev, s: prev.s - 1 };
        if (prev.m > 0) return { ...prev, m: prev.m - 1, s: 59 };
        if (prev.h > 0) return { ...prev, h: prev.h - 1, m: 59, s: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const heroProduct = products[heroIdx % products.length] || products[0];
  const activeConfig = heroProduct.colorways[colorIdx]?.config || heroProduct.defaultConfig;
  const theme = getStageTheme(activeConfig.sole);

  const goPrev = () => {
    setHeroIdx((i) => (i - 1 + products.length) % products.length);
    setColorIdx(0);
  };

  const goNext = () => {
    setHeroIdx((i) => (i + 1) % products.length);
    setColorIdx(0);
  };

  const handleHeroAddToCart = () => {
    const stock = heroProduct.sizesStock[selectedSize] || 0;
    if (stock <= 0) {
      notify(`${selectedSize} is out of stock — pick another size`, 'error');
      return;
    }
    addToCart({
      productId: heroProduct.id,
      name: heroProduct.name,
      priceInr: heroProduct.priceInr,
      size: selectedSize,
      quantity: 1,
      config: activeConfig,
      silhouette: heroProduct.silhouette,
    });
  };

  const showcaseProducts = products.filter((p) => {
    if (filter === 'trending') return p.isTrending;
    if (filter === 'best') return p.isBestSeller;
    if (filter === 'limited') return p.isLimitedDrop;
    return true;
  });

  const limitedDrop = products.find((p) => p.isLimitedDrop) || products[0];
  const allReviews = products.flatMap((p) =>
    p.reviews.map((r) => ({ ...r, productName: p.name }))
  );

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingNews(true);
    const res = await subscribeNewsletter(email);
    setSubmittingNews(false);
    notify(res.message, res.ok ? 'success' : 'error');
    if (res.ok) setEmail('');
  };

  return (
    <div className="bg-[#070709]">
      {/* 1. SEAMLESS EDITORIAL 3D HERO WITH SUBTLE MACRO SNEAKER TEXTURE BACKDROP */}
      <section
        className="relative min-h-screen overflow-hidden flex flex-col justify-between transition-all duration-700"
        style={{ background: theme.bg }}
      >
        {/* Subtle Real Macro Sneaker Texture Layered Behind Hero */}
        <img
          src="/images/shoes/editorial-sole-divider.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-[0.14] mix-blend-luminosity scale-105"
        />

        {/* Giant Subtle Watermark Wordmark */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none">
          <span className="font-display font-extrabold text-[22vw] leading-none tracking-tighter text-white/[0.04] whitespace-nowrap">
            AEROX
          </span>
        </div>

        {/* Soft Studio Radial Glow */}
        <div
          className="pointer-events-none absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 w-[560px] h-[360px] rounded-full blur-[130px] opacity-25 transition-colors duration-700"
          style={{ backgroundColor: theme.accent }}
        />

        {/* Vertical SCROLL DOWN cue */}
        <a
          href="#collection"
          className="hidden lg:flex items-center gap-2 absolute left-7 bottom-24 z-20 -rotate-90 origin-left text-[10px] font-mono tracking-[0.28em] text-white/70 hover:text-white transition-colors"
        >
          <span>SCROLL DOWN</span>
        </a>

        {/* Main 3-Column Editorial Stage */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 w-full flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-4 pt-20 pb-8">
          {/* LEFT: Product Title, Subtitle & PREV / NEXT */}
          <div className="lg:col-span-3 z-20 space-y-4 order-2 lg:order-1">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/70">
                {heroProduct.categoryName}
              </p>
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl xl:text-[42px] leading-[0.98] text-white mt-1.5 uppercase">
                {heroProduct.name}
              </h1>
              <p className="text-xs text-white/75 mt-3 leading-relaxed max-w-[260px]">
                {heroProduct.subtitle}. Drag to orbit 360° or switch models seamlessly.
              </p>
            </div>

            <div className="flex items-center gap-5 pt-4">
              <button
                type="button"
                onClick={goPrev}
                className="group flex flex-col items-start gap-1 text-white/75 hover:text-white transition-colors"
              >
                <span className="font-grotesk text-[11px] font-semibold tracking-[0.18em]">PREV</span>
                <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
              </button>
              <span className="font-mono text-[11px] text-white/45">
                {String(heroIdx + 1).padStart(2, '0')} / {String(products.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={goNext}
                className="group flex flex-col items-start gap-1 text-white/75 hover:text-white transition-colors"
              >
                <span className="font-grotesk text-[11px] font-semibold tracking-[0.18em]">NEXT</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            {heroProduct.colorways.length > 1 && (
              <div className="flex items-center gap-2 pt-2">
                {heroProduct.colorways.map((cw, idx) => (
                  <button
                    key={idx}
                    onClick={() => setColorIdx(idx)}
                    title={cw.name}
                    className={`w-6 h-6 rounded-full border-2 transition-transform ${
                      colorIdx === idx ? 'border-white scale-110' : 'border-white/30 hover:scale-105'
                    }`}
                    style={{
                      background: `linear-gradient(135deg, ${cw.config.upper} 48%, ${cw.config.sole} 52%)`,
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* CENTER: Seamless Floating Real Photorealistic Sneaker (zero box, zero plastic CG!) */}
          <div className="lg:col-span-6 relative h-[360px] sm:h-[460px] lg:h-[560px] order-1 lg:order-2 flex items-center justify-center">
            <div className="pointer-events-none absolute bottom-[8%] left-1/2 -translate-x-1/2 w-[92%] max-w-[560px] h-[72px] rounded-[100%] border border-white/25" />

            <div className="relative z-10 w-full h-full">
              <RealisticShoeStage
                image={heroProduct.fallbackImage}
                angleImages={heroProduct.angleImages}
                name={heroProduct.name}
                config={activeConfig}
                defaultConfig={heroProduct.defaultConfig}
                accentColor={theme.accent}
                mouseParallax={true}
                autoFloat={true}
                showControls={false}
              />
            </div>

            <div className="pointer-events-none absolute bottom-[5.5%] left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 flex items-center gap-2 text-white text-xs font-mono">
              <ChevronLeft className="w-3.5 h-3.5" />
              <span className="text-[9px] tracking-widest uppercase">TILT</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* RIGHT: Size Grid, Price & ADD TO CART */}
          <div className="lg:col-span-3 z-20 space-y-5 order-3">
            <div>
              <h2 className="font-display font-bold text-2xl text-white mb-3">Size</h2>
              <div className="grid grid-cols-5 gap-1.5 max-w-[260px]">
                {UK_SIZES.map((sz) => {
                  const stock = heroProduct.sizesStock[sz] || 0;
                  const disabled = stock <= 0;
                  const active = selectedSize === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      disabled={disabled}
                      onClick={() => setSelectedSize(sz)}
                      className={`h-8 rounded text-[11px] font-mono font-bold transition-all ${
                        disabled
                          ? 'bg-white/10 text-white/30 line-through cursor-not-allowed'
                          : active
                            ? 'bg-black text-white ring-2 ring-white scale-105'
                            : 'bg-white text-black hover:bg-zinc-200'
                      }`}
                    >
                      {sz.replace('UK ', '')}
                    </button>
                  );
                })}
              </div>
              <p className="font-mono text-[10px] text-white/60 mt-2">
                UK Sizes • Free Shipping ≥ ₹15,000
              </p>
            </div>

            <div>
              <p className="font-grotesk text-xs text-white/70">Price</p>
              <p className="font-display font-extrabold text-3xl text-white mt-0.5">
                {formatInr(heroProduct.priceInr)}
              </p>
            </div>

            <div className="flex flex-col gap-2.5 max-w-[240px]">
              <button
                type="button"
                onClick={handleHeroAddToCart}
                style={{ backgroundColor: theme.accent, color: theme.btnText }}
                className="w-full py-3.5 rounded font-grotesk font-extrabold text-xs tracking-[0.18em] uppercase hover:brightness-110 transition-all shadow-lg"
              >
                ADD TO CART
              </button>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => openCustomizerFor(heroProduct.id)}
                  className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-white/80 hover:text-white"
                >
                  <Sliders className="w-3 h-3" />
                  <span>CUSTOMISE 3D</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('product', heroProduct.id)}
                  className="font-mono text-[10px] uppercase tracking-wider text-white/80 hover:text-white"
                >
                  DETAILS →
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="pointer-events-none h-10 bg-gradient-to-b from-transparent to-[#070709]" />
      </section>

      {/* CINEMATIC MACRO SNEAKER SECTION DIVIDER */}
      <div className="relative h-36 sm:h-48 w-full overflow-hidden border-y border-white/[0.07]">
        <img
          src="/images/shoes/editorial-sole-divider.jpg"
          alt="Macro sneaker leather stitching, breathable mesh, and rubber midsole"
          loading="lazy"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070709] via-[#070709]/45 to-[#070709]" />
        <div className="absolute inset-0 flex items-center justify-between max-w-7xl mx-auto px-4 sm:px-8">
          <div>
            <p className="font-mono text-[10px] text-[#FF5500] uppercase tracking-[0.26em]">
              01 // MATERIAL PRECISION
            </p>
            <p className="font-display font-bold text-lg sm:text-2xl text-white mt-1">
              TUMBLED LEATHER · WOVEN MESH · SCULPTED RUBBER
            </p>
          </div>
          <span className="hidden sm:inline-block font-mono text-[11px] text-white/60 tracking-widest uppercase">
            RETAIL GRADE
          </span>
        </div>
      </div>

      {/* 2. UNIFIED FEATURED COLLECTION */}
      <section id="collection" className="relative py-20 overflow-hidden">
        <img
          src="/images/shoes/nx-700-sole.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="pointer-events-none absolute -right-24 top-10 w-[560px] opacity-[0.07] rotate-12 mix-blend-screen"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 font-mono text-xs text-[#FF5500] uppercase tracking-widest mb-2">
                <Flame className="w-4 h-4" />
                <span>Curated Lineup</span>
              </div>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white">
                FEATURED SNEAKERS
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: 'ALL' },
                  { id: 'trending', label: 'TRENDING' },
                  { id: 'best', label: 'BEST SELLERS' },
                  { id: 'limited', label: 'LIMITED DROP' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-mono transition-all ${
                    filter === tab.id
                      ? 'bg-[#FF5500] text-black font-bold'
                      : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
              <button
                onClick={() => navigate('showroom')}
                className="ml-2 font-mono text-xs uppercase tracking-widest text-zinc-400 hover:text-white flex items-center gap-1"
              >
                <span>Shop All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {showcaseProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                badge={p.isLimitedDrop ? 'LIMITED' : p.isBestSeller ? 'BEST SELLER' : 'TRENDING'}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 3. EXPLORE COLLECTIONS — EVERY CARD BACKED BY REAL SNEAKER PHOTOGRAPHY */}
      <section className="py-20 bg-[#0A0A0E] border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="mb-10">
            <p className="font-mono text-xs text-[#B6FF00] uppercase tracking-widest mb-2">
              5 Engineered Divisions
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white">
              EXPLORE COLLECTIONS
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {categories.map((cat, idx) => {
              const bgImg = COLLECTION_IMAGES[cat.id] || '/images/shoes/nx-700.jpg';
              return (
                <button
                  key={cat.id}
                  onClick={() => navigate('showroom')}
                  className="group relative overflow-hidden text-left p-6 rounded-2xl bg-[#101016] border border-white/[0.09] hover:border-[#FF5500]/70 transition-all flex flex-col justify-between min-h-[250px]"
                >
                  <img
                    src={bgImg}
                    alt={cat.name}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover object-center opacity-55 group-hover:opacity-75 group-hover:scale-105 transition-all duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/65 to-[#070709]/30" />

                  <div className="relative z-10">
                    <span className="font-mono text-[11px] text-white/60">0{idx + 1}</span>
                    <h3 className="font-grotesk font-bold text-lg text-white mt-2 group-hover:text-[#FF5500] transition-colors drop-shadow">
                      {cat.name}
                    </h3>
                  </div>

                  <div className="relative z-10 mt-6 space-y-3">
                    <p className="text-xs text-zinc-300 leading-relaxed line-clamp-2">
                      {cat.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <span
                        className="w-8 h-1 rounded-full"
                        style={{ backgroundColor: cat.accentColor }}
                      />
                      <ArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-white group-hover:translate-x-1 transition-all" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. PROMOTIONAL PANELS — CRAFTSMANSHIP WORKBENCH & LIMITED DROP */}
      <section className="py-20 border-t border-white/[0.06] lab-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Custom Studio Promo Panel backed by real craftsmanship workbench photo */}
          <div className="lg:col-span-7 relative overflow-hidden rounded-3xl border border-white/10 min-h-[340px] p-8 sm:p-10 flex flex-col justify-between">
            <img
              src="/images/shoes/editorial-craft-panel.jpg"
              alt="Sneaker craftsmanship workbench with real leather swatches, mesh rolls, laces, and outsole molds"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#070709]/92 via-[#070709]/68 to-[#070709]/25" />

            <div className="relative z-10 max-w-md">
              <span className="font-mono text-xs text-[#B6FF00] uppercase tracking-widest">
                AEROX BESPOKE LAB
              </span>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white mt-2 leading-tight">
                DESIGN YOUR OWN <br />
                <span className="text-[#FF5500]">1-OF-1 SNEAKER.</span>
              </h2>
              <p className="text-sm text-zinc-200 mt-4 leading-relaxed">
                Swap materials between Carbon Mesh, Matte Leather, 4D Knit, and Ballistic. Tune sole,
                laces, heel counter, side panel, and logo live in 360°.
              </p>
            </div>
            <div className="relative z-10 mt-8">
              <button
                onClick={() => openCustomizerFor(products[0].id)}
                className="px-7 py-3.5 rounded-xl bg-[#B6FF00] hover:bg-[#c8ff3b] text-black font-grotesk font-bold text-sm tracking-wider uppercase shadow-[0_0_28px_rgba(182,255,0,0.3)]"
              >
                LAUNCH 3D CUSTOM STUDIO →
              </button>
            </div>
          </div>

          {/* Limited Drop Promo Panel backed by obsidian-x.jpg */}
          <div className="lg:col-span-5 relative overflow-hidden rounded-3xl border border-[#B6FF00]/25 min-h-[340px] p-8 sm:p-10 flex flex-col justify-between">
            <img
              src="/images/shoes/obsidian-x.jpg"
              alt="Limited Edition Obsidian-X sneaker"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/70 to-[#070709]/45" />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B6FF00]/15 border border-[#B6FF00]/40 font-mono text-[10px] text-[#B6FF00] uppercase mb-3">
                <Timer className="w-3.5 h-3.5" />
                <span>LIMITED DROP • 500 PAIRS</span>
              </div>
              <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
                {limitedDrop.name}
              </h3>
              <div className="flex items-center gap-2 mt-4">
                {[
                  { label: 'D', val: timeLeft.d },
                  { label: 'H', val: timeLeft.h },
                  { label: 'M', val: timeLeft.m },
                  { label: 'S', val: timeLeft.s },
                ].map((t) => (
                  <div
                    key={t.label}
                    className="w-12 py-2 rounded-lg bg-black/70 backdrop-blur-md border border-white/15 text-center font-mono"
                  >
                    <div className="font-bold text-sm text-white">
                      {String(t.val).padStart(2, '0')}
                    </div>
                    <div className="text-[9px] text-zinc-400">{t.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative z-10 flex items-center justify-between gap-4 mt-6">
              <button
                onClick={() => navigate('product', limitedDrop.id)}
                className="px-5 py-3 rounded-xl bg-[#FF5500] hover:bg-[#ff681d] text-black font-grotesk font-bold text-xs uppercase tracking-wider"
              >
                CLAIM PAIR — {formatInr(limitedDrop.priceInr)}
              </button>
              <div className="w-20 h-16 shrink-0 hidden sm:block">
                <ShoeThumbnail3D
                  config={limitedDrop.defaultConfig}
                  fallbackImage={limitedDrop.fallbackImage}
                  silhouette={limitedDrop.silhouette}
                  className="w-full h-full"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FULL-WIDTH GALLERY LINEUP DIVIDER BANNER */}
      <section className="relative h-[300px] sm:h-[380px] w-full overflow-hidden border-y border-white/[0.08]">
        <img
          src="/images/shoes/editorial-lineup-banner.jpg"
          alt="Full lineup of five authentic AEROX sneakers on charcoal concrete gallery plinth"
          loading="lazy"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/30 to-[#070709]/65" />
        <div className="absolute inset-0 flex flex-col items-center justify-between py-10 px-4 text-center">
          <div>
            <p className="font-mono text-[11px] text-[#B6FF00] uppercase tracking-[0.25em]">
              02 // THE COMPLETE ARCHIVE
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-white mt-2 drop-shadow-lg">
              BUILT FOR EVERY TERRAIN.
            </h2>
          </div>
          <button
            onClick={() => navigate('showroom')}
            className="px-7 py-3.5 rounded-xl bg-white text-black hover:bg-zinc-200 font-grotesk font-bold text-xs tracking-[0.18em] uppercase shadow-2xl"
          >
            ENTER FULL SHOWROOM →
          </button>
        </div>
      </section>

      {/* 5. BRAND STORY WITH AUTHENTIC RETAIL PAIR PHOTO */}
      <section className="py-20 bg-[#0A0A0E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
                <img
                  src="/images/shoes/retail-pair.jpg"
                  alt="Authentic matte off-white leather and charcoal mesh retail sneaker pair"
                  loading="lazy"
                  className="w-full h-[320px] sm:h-[380px] object-cover object-center"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 to-transparent flex items-end p-5">
                  <span className="font-mono text-[10px] text-white/90 tracking-widest uppercase">
                    TANGIBLE RETAIL CRAFT • FULL-GRAIN LEATHER &amp; MESH
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="font-mono text-xs text-[#B6FF00] uppercase tracking-widest mb-2">
                  Our DNA
                </p>
                <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-white leading-tight">
                  ENGINEERED LIKE <br />
                  HYPERCARS.
                </h2>
                <p className="text-zinc-400 text-sm sm:text-base mt-4 leading-relaxed max-w-xl">
                  AEROX LAB started in Bengaluru with a single obsession: eliminate dead weight and
                  generic silhouettes. Every pair blends genuine tumbled leather, woven technical
                  mesh, and sculpted carbon-rubber tooling.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  {
                    icon: Cpu,
                    title: '3D Biomechanics',
                    desc: 'Parametric lattice midsoles tuned per UK size.',
                  },
                  {
                    icon: Zap,
                    title: '92% Energy Return',
                    desc: 'Dual-chamber nitrogen pods with forged carbon shank.',
                  },
                  {
                    icon: ShieldCheck,
                    title: 'Zero-Defect Craft',
                    desc: 'Serialized QC inspection on every custom & drop pair.',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="p-5 rounded-2xl bg-[#111117] border border-white/[0.08]"
                  >
                    <item.icon className="w-6 h-6 text-[#FF5500] mb-3" />
                    <h3 className="font-grotesk font-bold text-sm text-white">{item.title}</h3>
                    <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CUSTOMER REVIEWS WITH SUBTLE SNEAKER BACKDROP */}
      <section className="relative py-20 border-t border-white/[0.06] overflow-hidden">
        <img
          src="/images/shoes/nx-700-heel.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="pointer-events-none absolute -left-24 bottom-0 w-[440px] opacity-[0.08] mix-blend-screen"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
          <div className="mb-10">
            <p className="font-mono text-xs text-[#FF5500] uppercase tracking-widest mb-2">
              Verified Wearers
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white">
              CUSTOMER REVIEWS
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {allReviews.slice(0, 3).map((rev) => (
              <div
                key={rev.id}
                className="p-6 rounded-2xl bg-[#0D0D12]/90 backdrop-blur-md border border-white/[0.08] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex gap-1">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-[#FF5500] text-[#FF5500]" />
                      ))}
                    </div>
                    <span className="font-mono text-[10px] text-[#B6FF00] uppercase">
                      Verified • {rev.size}
                    </span>
                  </div>
                  <h4 className="font-grotesk font-bold text-base text-white">{rev.title}</h4>
                  <p className="text-sm text-zinc-400 mt-2 leading-relaxed">“{rev.comment}”</p>
                </div>
                <div className="mt-5 pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs font-mono text-zinc-500">
                  <span>{rev.author}</span>
                  <span>{rev.productName}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. NEWSLETTER SUBSCRIPTION WITH FULL-BLEED SNEAKER BACKDROP */}
      <section className="relative py-24 overflow-hidden border-t border-white/[0.06]">
        <img
          src="/images/shoes/editorial-lineup-banner.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-[#070709]/80 to-[#070709]/85" />

        <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <p className="font-mono text-xs text-[#B6FF00] uppercase tracking-widest mb-2">
            Private Drop Access
          </p>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white">
            JOIN THE AEROX LAB LIST
          </h2>
          <p className="text-sm text-zinc-300 mt-3">
            Get 48-hour early access to numbered collaborations, restocks, and secret customizer
            materials.
          </p>

          <form onSubmit={handleNewsletter} className="mt-7 flex flex-col sm:flex-row gap-3 max-w-lg mx-auto">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              className="flex-1 bg-black/70 backdrop-blur-md border border-white/20 rounded-xl px-4 py-3.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF5500]"
            />
            <button
              type="submit"
              disabled={submittingNews}
              className="px-7 py-3.5 rounded-xl bg-[#FF5500] hover:bg-[#ff681d] text-black font-grotesk font-bold text-sm tracking-wide disabled:opacity-60"
            >
              {submittingNews ? 'JOINING...' : 'UNLOCK ACCESS'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
