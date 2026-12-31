import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  Cpu,
  ShieldCheck,
  Star,
  Zap,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { formatInr } from '../../utils/format';
import { ProductCard } from '../common/ProductCard';
import { BuyingPanel } from './BuyingPanel';
import { HeroGlidingRow } from './HeroGlidingRow';
import { HotspotSelection } from '../../data/lookHotspots';

type ShowcaseFilter = 'all' | 'trending' | 'best' | 'limited';

const COLLECTION_IMAGES: Record<string, string> = {
  'cat-running': '/images/shoes/nx-700.png',
  'cat-street': '/images/shoes/vx-9.png',
  'cat-basketball': '/images/shoes/kinetix-hi.png',
  'cat-minimal': '/images/shoes/zero-g.png',
  'cat-limited': '/images/shoes/obsidian-x.png',
};

export const LandingPage: React.FC = () => {
  const {
    products,
    categories,
    navigate,
    openCustomizerFor,
    subscribeNewsletter,
    notify,
  } = useStore();

  const [heroIdx, setHeroIdx] = useState(0);
  const [panelIdx, setPanelIdx] = useState(0);
  const [panelOpacity, setPanelOpacity] = useState(1);
  const [hotspotOverride, setHotspotOverride] = useState<HotspotSelection | null>(null);
  const [mobilePanelTick, setMobilePanelTick] = useState(0);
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
  const panelProduct = products[panelIdx % products.length] || products[0];

  const handlePanelOpacityChange = useCallback((opacity: number, committedIdx: number) => {
    setPanelOpacity(opacity);
    setPanelIdx(committedIdx);
  }, []);

  useEffect(() => {
    setHotspotOverride(null);
  }, [panelIdx]);

  const handleSelectHotspot = useCallback((item: HotspotSelection) => {
    setHotspotOverride(item.isSneaker ? null : item);
    setPanelOpacity(1);
    if (window.innerWidth < 1024) {
      setMobilePanelTick((t) => t + 1);
    }
  }, []);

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
    <div className="bg-[#040B16] text-[#F8FAFC]">
      {/* 1. HERO SCREEN — MIDNIGHT NAVY TO WARM BRONZE HORIZON (70%) + SCOPED BUYING PANEL (30%) */}
      <section className="relative h-[100svh] min-h-[600px] pt-16 lg:pt-20 pb-[74px] lg:pb-8 theme-hero-backdrop lg:flex lg:flex-row overflow-hidden">
        <div className="relative w-full lg:w-[70%] h-full overflow-hidden">
          {/* Only h1 on the page: 14px, left side under AEROX LAB, high-contrast crisp white */}
          <h1
            className="absolute top-4 left-5 sm:left-8 z-40 max-w-[130px] sm:max-w-[175px] text-[14px] leading-snug tracking-[-0.01em] font-sans font-medium text-[#F8FAFC] pointer-events-none"
          >
            {heroProduct.name}
          </h1>

          <HeroGlidingRow
            products={products}
            activeIndex={heroIdx}
            onActiveIndexChange={setHeroIdx}
            onPanelOpacityChange={handlePanelOpacityChange}
            onSelectHotspot={handleSelectHotspot}
          />
        </div>

        {/* Buying panel lives inside the hero section so it ends with the model and does not follow the rest of the page */}
        <BuyingPanel
          product={panelProduct}
          selectedOverride={hotspotOverride}
          forceMobileOpenTick={mobilePanelTick}
          contentOpacity={panelOpacity}
        />
      </section>

      {/* EDITORIAL MACRO SNEAKER SECTION DIVIDER */}
      <div className="relative h-40 sm:h-52 w-full overflow-hidden border-y border-[#F0D58A]/25 bg-[#030811]">
        <img
          src="/images/shoes/editorial-sole-divider.jpg"
          alt="Macro sneaker leather stitching, breathable mesh, and rubber midsole"
          loading="lazy"
          className="w-full h-full object-cover object-center"
        />
      </div>
      <div className="border-b border-[#F0D58A]/20 bg-[#071222]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between">
          <p className="font-sans text-[11px] text-[#F0D58A] uppercase tracking-[0.2em]">
            01 // TUMBLED LEATHER · WOVEN MESH · SCULPTED RUBBER
          </p>
          <span className="hidden sm:inline-block font-sans text-[11px] text-[#CBD5E1] tracking-widest uppercase">
            RETAIL GRADE
          </span>
        </div>
      </div>

      {/* 2. UNIFIED FEATURED COLLECTION */}
      <section id="collection" className="py-20 theme-section-horizon">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="font-sans text-xs text-[#F0D58A] uppercase tracking-widest mb-2">
                Curated Lineup
              </p>
              <h2 className="font-sans font-medium text-3xl sm:text-4xl text-[#F8FAFC]">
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
                  className={`rounded-none px-3.5 py-1.5 text-xs font-sans border transition-colors ${
                    filter === tab.id
                      ? 'bg-[#FFFFFF] border-[#FFFFFF] text-[#040B16] font-medium'
                      : 'bg-transparent border-[#FFFFFF]/20 text-[#CBD5E1] hover:text-[#F8FAFC] hover:border-[#F0D58A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
              <button
                onClick={() => navigate('showroom')}
                className="rounded-none ml-2 font-sans text-xs uppercase tracking-widest text-[#F0D58A] hover:text-[#F8FAFC] flex items-center gap-1"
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
      <section className="py-20 bg-[#050D1A] border-t border-[#F0D58A]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="mb-10">
            <p className="font-sans text-xs text-[#F0D58A] uppercase tracking-widest mb-2">
              5 Engineered Divisions
            </p>
            <h2 className="font-sans font-medium text-3xl sm:text-4xl text-[#F8FAFC]">
              EXPLORE COLLECTIONS
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {categories.map((cat, idx) => {
              const bgImg = COLLECTION_IMAGES[cat.id] || '/images/shoes/nx-700.png';
              return (
                <button
                  key={cat.id}
                  onClick={() => navigate('showroom')}
                  className="rounded-none group text-left bg-[#0B1525] border border-[#FFFFFF]/12 hover:border-[#F0D58A] transition-colors flex flex-col justify-between overflow-hidden"
                >
                  <div className="relative w-full h-36 px-4 pt-4 pb-3 flex flex-col items-center justify-end">
                    <img
                      src={bgImg}
                      alt={cat.name}
                      loading="lazy"
                      className="relative z-10 max-w-full max-h-full w-auto h-auto object-contain group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="font-sans text-[10px] text-[#F0D58A]">0{idx + 1}</span>
                      <h3 className="font-sans font-medium text-base text-[#F8FAFC] mt-1">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-[#CBD5E1] mt-1.5 leading-relaxed line-clamp-2">
                        {cat.description}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between pt-2 border-t border-[#FFFFFF]/12">
                      <span className="font-sans text-[10px] text-[#F0D58A] uppercase">View</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#F0D58A]" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. PROMOTIONAL PANELS — MIDNIGHT NAVY & WARM BRONZE */}
      <section className="py-20 border-t border-[#F0D58A]/20 theme-section-horizon">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Custom Studio Panel */}
          <div className="lg:col-span-7 bg-[#0B1525] border border-[#F0D58A]/25 flex flex-col">
            <div className="w-full h-56 sm:h-64 overflow-hidden border-b border-[#F0D58A]/20">
              <img
                src="/images/shoes/editorial-craft-panel.jpg"
                alt="Sneaker craftsmanship workbench with real leather swatches, mesh rolls, laces, and outsole molds"
                loading="lazy"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
              <div className="max-w-md">
                <span className="font-sans text-xs text-[#F0D58A] uppercase tracking-widest">
                  AEROX Bespoke Lab
                </span>
                <h2 className="font-sans font-medium text-2xl sm:text-3xl text-[#F8FAFC] mt-2 leading-tight">
                  Design Your Own Sneaker.
                </h2>
                <p className="text-sm text-[#CBD5E1] mt-2 leading-relaxed">
                  Swap upper materials and tune sole, laces, heel counter, side panel, and logo in
                  real time.
                </p>
              </div>
              <button
                onClick={() => openCustomizerFor(products[0].id)}
                className="rounded-none shrink-0 px-6 py-3 bg-[#FFFFFF] text-[#040B16] hover:bg-[#F0D58A] font-sans font-medium text-xs tracking-wider uppercase transition-colors"
              >
                Open Custom Studio →
              </button>
            </div>
          </div>

          {/* Limited Drop Panel — Warm Bronze Highlight */}
          <div
            className="lg:col-span-5 border border-[#F0D58A]/35 flex flex-col justify-between"
            style={{
              background:
                'linear-gradient(180deg, #0D1829 0%, #3E2F2D 62%, #7D5B4A 100%)',
            }}
          >
            <div className="relative w-full h-56 sm:h-64 px-6 pt-6 pb-5 flex flex-col items-center justify-end">
              <img
                src="/images/shoes/obsidian-x.png"
                alt="Limited Edition Obsidian-X sneaker"
                loading="lazy"
                className="relative z-10 max-w-full max-h-full w-auto h-auto object-contain"
              />
            </div>
            <div className="p-8 space-y-4">
              <div>
                <p className="font-sans text-[10px] text-[#F0D58A] uppercase tracking-widest">
                  Limited Drop • 500 Pairs
                </p>
                <h3 className="font-sans font-medium text-2xl text-[#F8FAFC] mt-1">
                  {limitedDrop.name}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                {[
                  { label: 'D', val: timeLeft.d },
                  { label: 'H', val: timeLeft.h },
                  { label: 'M', val: timeLeft.m },
                  { label: 'S', val: timeLeft.s },
                ].map((t) => (
                  <div
                    key={t.label}
                    className="w-12 py-2 bg-[#040B16]/85 border border-[#F0D58A]/35 text-center font-sans"
                  >
                    <div className="font-medium text-sm text-[#F0D58A]">
                      {String(t.val).padStart(2, '0')}
                    </div>
                    <div className="text-[9px] text-[#CBD5E1]">{t.label}</div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="tabular-nums font-sans font-medium text-sm text-[#F0D58A]">
                  {formatInr(limitedDrop.priceInr)}
                </span>
                <button
                  onClick={() => navigate('product', limitedDrop.id)}
                  className="rounded-none px-5 py-2.5 border border-[#FFFFFF] bg-transparent text-[#F8FAFC] hover:bg-[#FFFFFF] hover:text-[#040B16] font-sans font-medium text-xs uppercase tracking-wider transition-colors"
                >
                  View Drop →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* GALLERY LINEUP DIVIDER */}
      <section className="border-y border-[#F0D58A]/20 bg-[#050D1A]">
        <div className="w-full h-[260px] sm:h-[340px] overflow-hidden">
          <img
            src="/images/shoes/editorial-lineup-banner.jpg"
            alt="Full lineup of five authentic AEROX sneakers"
            loading="lazy"
            className="w-full h-full object-cover object-center"
          />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#F0D58A]/20">
          <div>
            <p className="font-sans text-[10px] text-[#F0D58A] uppercase tracking-[0.22em]">
              02 // The Complete Archive
            </p>
            <h2 className="font-sans font-medium text-xl sm:text-2xl text-[#F8FAFC] mt-0.5">
              Built For Every Terrain.
            </h2>
          </div>
          <button
            onClick={() => navigate('showroom')}
            className="rounded-none px-6 py-3 border border-[#FFFFFF] bg-transparent text-[#F8FAFC] hover:bg-[#FFFFFF] hover:text-[#040B16] font-sans font-medium text-xs tracking-[0.16em] uppercase transition-colors"
          >
            Enter Full Showroom →
          </button>
        </div>
      </section>

      {/* 5. BRAND STORY WITH AUTHENTIC RETAIL PAIR PHOTO */}
      <section className="py-20 theme-section-horizon">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <div className="bg-[#0B1525] border border-[#F0D58A]/25 overflow-hidden">
                <img
                  src="/images/shoes/retail-pair.jpg"
                  alt="Authentic matte off-white leather and charcoal mesh retail sneaker pair"
                  loading="lazy"
                  className="w-full h-[320px] sm:h-[380px] object-cover object-center"
                />
                <div className="px-4 py-3 border-t border-[#F0D58A]/20">
                  <span className="font-sans text-[10px] text-[#F0D58A] tracking-widest uppercase">
                    Full-Grain Leather &amp; Woven Mesh
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="font-sans text-xs text-[#F0D58A] uppercase tracking-widest mb-2">
                  Our DNA
                </p>
                <h2 className="font-sans font-medium text-3xl sm:text-5xl text-[#F8FAFC] leading-tight">
                  Engineered Like Hypercars.
                </h2>
                <p className="text-[#CBD5E1] text-sm sm:text-base mt-4 leading-relaxed max-w-xl">
                  AEROX LAB started in Bengaluru with a single obsession: eliminate dead weight and
                  generic silhouettes. Every pair blends genuine tumbled leather, woven technical
                  mesh, and sculpted carbon-rubber tooling.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { icon: Cpu, title: '3D Biomechanics', desc: 'Parametric lattice midsoles tuned per UK size.' },
                  { icon: Zap, title: '92% Energy Return', desc: 'Dual-chamber nitrogen pods with forged carbon shank.' },
                  { icon: ShieldCheck, title: 'Zero-Defect Craft', desc: 'Serialized QC inspection on every pair.' },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="p-5 bg-[#0B1525] border border-[#F0D58A]/20"
                  >
                    <item.icon className="w-5 h-5 text-[#F0D58A] mb-3" />
                    <h3 className="font-sans font-medium text-sm text-[#F8FAFC]">{item.title}</h3>
                    <p className="text-xs text-[#CBD5E1] mt-1.5 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CUSTOMER REVIEWS */}
      <section className="py-20 bg-[#050D1A] border-t border-[#F0D58A]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="mb-10">
            <p className="font-sans text-xs text-[#F0D58A] uppercase tracking-widest mb-2">
              Verified Wearers
            </p>
            <h2 className="font-sans font-medium text-3xl sm:text-4xl text-[#F8FAFC]">
              CUSTOMER REVIEWS
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {allReviews.slice(0, 3).map((rev) => (
              <div
                key={rev.id}
                className="p-6 bg-[#0B1525] border border-[#F0D58A]/20 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex gap-1">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-[#F0D58A] text-[#F0D58A]" />
                      ))}
                    </div>
                    <span className="font-sans text-[10px] text-[#CBD5E1] uppercase">
                      Verified • {rev.size}
                    </span>
                  </div>
                  <h4 className="font-sans font-medium text-base text-[#F8FAFC]">{rev.title}</h4>
                  <p className="text-sm text-[#CBD5E1] mt-2 leading-relaxed">“{rev.comment}”</p>
                </div>
                <div className="mt-5 pt-4 border-t border-[#FFFFFF]/12 flex items-center justify-between text-xs font-sans text-[#CBD5E1]">
                  <span>{rev.author}</span>
                  <span className="text-[#F0D58A]">{rev.productName}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. NEWSLETTER SUBSCRIPTION — WARM BRONZE TO MIDNIGHT GRADIENT */}
      <section
        className="py-20 border-t border-[#F0D58A]/25"
        style={{
          background:
            'linear-gradient(180deg, #071222 0%, #3E2F2D 65%, #7A5645 100%)',
        }}
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <p className="font-sans text-xs text-[#F0D58A] uppercase tracking-widest mb-2">
            Private Drop Access
          </p>
          <h2 className="font-sans font-medium text-3xl sm:text-4xl text-[#F8FAFC]">
            JOIN THE AEROX LAB LIST
          </h2>
          <p className="text-sm text-[#E2E8F0] mt-3">
            Early access to numbered collaborations, restocks, and customizer materials.
          </p>

          <form onSubmit={handleNewsletter} className="mt-7 flex flex-col sm:flex-row gap-3 max-w-lg mx-auto">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              className="rounded-none flex-1 bg-[#040B16]/85 border border-[#F0D58A]/40 px-4 py-3.5 text-sm text-[#F8FAFC] placeholder:text-[#CBD5E1] focus:outline-none focus:border-[#F0D58A]"
            />
            <button
              type="submit"
              disabled={submittingNews}
              className="rounded-none px-7 py-3.5 bg-[#FFFFFF] text-[#040B16] hover:bg-[#F0D58A] font-sans font-medium text-xs tracking-widest uppercase disabled:opacity-50 transition-colors"
            >
              {submittingNews ? 'JOINING...' : 'UNLOCK ACCESS'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
