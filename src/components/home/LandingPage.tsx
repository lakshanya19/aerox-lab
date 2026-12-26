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
import { RealGLBSneakerCanvas } from '../3d/RealGLBSneakerCanvas';
import { ProductCard } from '../common/ProductCard';
import { ShoeThumbnail3D } from '../common/ShoeThumbnail3D';

type ShowcaseFilter = 'all' | 'trending' | 'best' | 'limited';

/** Rich editorial backdrop tint that transitions smoothly with each sneaker */
function getStageTheme(soleHex: string): { bg: string; accent: string; btnText: string } {
  const s = soleHex.toLowerCase();
  if (s === '#b6ff00') {
    return { bg: 'linear-gradient(135deg, #273d32 0%, #1c2c24 55%, #111b16 100%)', accent: '#B6FF00', btnText: '#0A100D' };
  }
  if (s === '#ff5500') {
    return { bg: 'linear-gradient(135deg, #2f201a 0%, #1d1514 55%, #0f0d0e 100%)', accent: '#FF6A1F', btnText: '#0B0908' };
  }
  if (s === '#111115' || s === '#18181d') {
    return { bg: 'linear-gradient(135deg, #24332a 0%, #17201b 55%, #0c100e 100%)', accent: '#B6FF00', btnText: '#0A100D' };
  }
  if (s === '#c9cdd4' || s === '#e4e4e7') {
    return { bg: 'linear-gradient(135deg, #2a3038 0%, #1b2026 55%, #0e1115 100%)', accent: '#D8DCE3', btnText: '#0B0D10' };
  }
  return { bg: 'linear-gradient(135deg, #263830 0%, #18231e 55%, #0e1411 100%)', accent: '#B6FF00', btnText: '#0A100D' };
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
      {/* 1. SEAMLESS EDITORIAL FULL-SCREEN 3D HERO STAGE */}
      <section
        className="relative min-h-screen overflow-hidden flex flex-col justify-between transition-all duration-700"
        style={{ background: theme.bg }}
      >
        {/* Giant Subtle Background Watermark Wordmark (depth layer behind floating sneaker) */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none">
          <span className="font-display font-extrabold text-[22vw] leading-none tracking-tighter text-white/[0.035] whitespace-nowrap">
            AEROX
          </span>
        </div>

        {/* Soft Seamless Bottom Studio Radial Glow */}
        <div
          className="pointer-events-none absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 w-[560px] h-[360px] rounded-full blur-[130px] opacity-25 transition-colors duration-700"
          style={{ backgroundColor: theme.accent }}
        />

        {/* Vertical SCROLL DOWN cue on far left edge */}
        <a
          href="#collection"
          className="hidden lg:flex items-center gap-2 absolute left-7 bottom-24 z-20 -rotate-90 origin-left text-[10px] font-mono tracking-[0.28em] text-white/70 hover:text-white transition-colors"
        >
          <span>SCROLL DOWN</span>
        </a>

        {/* Main 3-Column Editorial Stage */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 w-full flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-4 pt-20 pb-8">
          {/* LEFT: Product Title, Subtitle & PREV / NEXT Switcher */}
          <div className="lg:col-span-3 z-20 space-y-4 order-2 lg:order-1">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/65">
                {heroProduct.categoryName}
              </p>
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl xl:text-[42px] leading-[0.98] text-white mt-1.5 uppercase">
                {heroProduct.name}
              </h1>
              <p className="text-xs text-white/70 mt-3 leading-relaxed max-w-[260px]">
                {heroProduct.subtitle}. Drag to orbit 360° or switch models seamlessly.
              </p>
            </div>

            {/* PREV / NEXT Controls matching reference */}
            <div className="flex items-center gap-5 pt-4">
              <button
                type="button"
                onClick={goPrev}
                className="group flex flex-col items-start gap-1 text-white/75 hover:text-white transition-colors"
              >
                <span className="font-grotesk text-[11px] font-semibold tracking-[0.18em]">PREV</span>
                <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
              </button>
              <span className="font-mono text-[11px] text-white/40">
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

            {/* Colorway Swatches */}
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

          {/* CENTER: Seamless Floating 360° Hyper-Realistic PBR Sneaker (ZERO box, ZERO border!) */}
          <div className="lg:col-span-6 relative h-[360px] sm:h-[460px] lg:h-[580px] order-1 lg:order-2 flex items-center justify-center">
            {/* Sleek Elliptical Turntable Track Ring beneath the shoe */}
            <div className="pointer-events-none absolute bottom-[8%] left-1/2 -translate-x-1/2 w-[92%] max-w-[560px] h-[72px] rounded-[100%] border border-white/25" />

            {/* Live Transparent 3D PBR Sneaker Canvas */}
            <div className="relative z-10 w-full h-full">
              <RealGLBSneakerCanvas
                config={activeConfig}
                accentColor={theme.accent}
                angle="hero"
                autoRotateDefault={true}
                showControls={false}
                transparentBg={true}
              />
            </div>

            {/* Minimal `< >` Drag-to-Orbit Pill on the bottom ring arc */}
            <div className="pointer-events-none absolute bottom-[5.5%] left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 flex items-center gap-2 text-white text-xs font-mono">
              <ChevronLeft className="w-3.5 h-3.5" />
              <span className="text-[9px] tracking-widest uppercase">360°</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* RIGHT: Clean Size Grid, Price & Solid ADD TO CART CTA */}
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
              <p className="font-mono text-[10px] text-white/55 mt-2">UK Sizes • Free Shipping ≥ ₹15,000</p>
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

        {/* Seamless fade edge into below-the-fold dark sections */}
        <div className="pointer-events-none h-10 bg-gradient-to-b from-transparent to-[#070709]" />
      </section>

      {/* 2. UNIFIED FEATURED COLLECTION */}
      <section id="collection" className="py-20 border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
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

      {/* 3. EXPLORE COLLECTIONS */}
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
            {categories.map((cat, idx) => (
              <button
                key={cat.id}
                onClick={() => navigate('showroom')}
                className="group text-left p-6 rounded-2xl bg-[#101016] border border-white/[0.08] hover:border-[#FF5500]/60 transition-all flex flex-col justify-between min-h-[200px]"
              >
                <div>
                  <span className="font-mono text-[11px] text-zinc-500">0{idx + 1}</span>
                  <h3 className="font-grotesk font-bold text-lg text-white mt-2 group-hover:text-[#FF5500] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-2 leading-relaxed">{cat.description}</p>
                </div>
                <div className="mt-6 flex items-center justify-between">
                  <span className="w-8 h-1 rounded-full" style={{ backgroundColor: cat.accentColor }} />
                  <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-white group-hover:translate-x-1 transition-all" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. CUSTOMISE + LIMITED EDITION DROP */}
      <section className="py-20 border-t border-white/[0.06] lab-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 rounded-3xl border border-white/10 bg-gradient-to-br from-[#121218] via-[#171210] to-[#0E0E13] p-8 sm:p-10 flex flex-col justify-between">
            <div>
              <span className="font-mono text-xs text-[#B6FF00] uppercase tracking-widest">
                AEROX BESPOKE LAB
              </span>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white mt-2 leading-tight">
                DESIGN YOUR OWN <br />
                <span className="text-[#FF5500]">1-OF-1 SNEAKER.</span>
              </h2>
              <p className="text-sm text-zinc-400 mt-4 leading-relaxed max-w-md">
                Swap materials between Carbon Mesh, Matte Leather, 4D Knit, and Ballistic. Tune sole,
                laces, heel counter, side panel, and logo live in 360°.
              </p>
            </div>
            <div className="mt-8">
              <button
                onClick={() => openCustomizerFor(products[0].id)}
                className="px-7 py-3.5 rounded-xl bg-[#B6FF00] hover:bg-[#c8ff3b] text-black font-grotesk font-bold text-sm tracking-wider uppercase shadow-[0_0_28px_rgba(182,255,0,0.28)]"
              >
                LAUNCH 3D CUSTOM STUDIO →
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-3xl border border-[#B6FF00]/25 bg-gradient-to-br from-[#0F110D] to-[#09090C] p-8 sm:p-10 flex flex-col sm:flex-row items-center gap-6">
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B6FF00]/10 border border-[#B6FF00]/30 font-mono text-[10px] text-[#B6FF00] uppercase mb-3">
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
                    className="w-12 py-2 rounded-lg bg-black/60 border border-white/10 text-center font-mono"
                  >
                    <div className="font-bold text-sm text-white">
                      {String(t.val).padStart(2, '0')}
                    </div>
                    <div className="text-[9px] text-zinc-500">{t.label}</div>
                  </div>
                ))}
              </div>
              <button
                onClick={() => navigate('product', limitedDrop.id)}
                className="mt-5 px-5 py-3 rounded-xl bg-[#FF5500] hover:bg-[#ff681d] text-black font-grotesk font-bold text-xs uppercase tracking-wider"
              >
                CLAIM PAIR — {formatInr(limitedDrop.priceInr)}
              </button>
            </div>
            <div
              className="w-44 h-36 sm:w-48 sm:h-40 shrink-0 group cursor-pointer"
              onClick={() => navigate('product', limitedDrop.id)}
            >
              <ShoeThumbnail3D
                config={limitedDrop.defaultConfig}
                silhouette={limitedDrop.silhouette}
                className="w-full h-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. BRAND STORY */}
      <section className="py-20 bg-[#0A0A0E] border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6">
              <p className="font-mono text-xs text-[#B6FF00] uppercase tracking-widest mb-2">Our DNA</p>
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-white leading-tight">
                ENGINEERED LIKE <br />
                HYPERCARS.
              </h2>
              <p className="text-zinc-400 text-sm sm:text-base mt-4 leading-relaxed">
                AEROX LAB started in Bengaluru with a single obsession: eliminate dead weight and
                generic silhouettes. Every outsole is wind-tunnel simulated and sculpted from
                autoclave carbon composites and nitrogen-infused bio-foams.
              </p>
            </div>
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { icon: Cpu, title: '3D Biomechanics', desc: 'Parametric lattice midsoles tuned per UK size.' },
                { icon: Zap, title: '92% Energy Return', desc: 'Dual-chamber nitrogen pods with forged carbon shank.' },
                { icon: ShieldCheck, title: 'Zero-Defect Craft', desc: 'Serialized QC inspection on every custom & drop pair.' },
              ].map((item) => (
                <div key={item.title} className="p-5 rounded-2xl bg-[#111117] border border-white/[0.08]">
                  <item.icon className="w-6 h-6 text-[#FF5500] mb-3" />
                  <h3 className="font-grotesk font-bold text-sm text-white">{item.title}</h3>
                  <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. CUSTOMER REVIEWS */}
      <section className="py-20 border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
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
                className="p-6 rounded-2xl bg-[#0D0D12] border border-white/[0.08] flex flex-col justify-between"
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

      {/* 7. NEWSLETTER SUBSCRIPTION */}
      <section className="py-20 bg-[#0A0A0E] border-t border-white/[0.06]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <p className="font-mono text-xs text-[#B6FF00] uppercase tracking-widest mb-2">
            Private Drop Access
          </p>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white">
            JOIN THE AEROX LAB LIST
          </h2>
          <p className="text-sm text-zinc-400 mt-3">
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
              className="flex-1 bg-[#121218] border border-white/15 rounded-xl px-4 py-3.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF5500]"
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
