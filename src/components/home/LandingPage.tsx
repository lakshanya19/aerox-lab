import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ChevronDown,
  Flame,
  Sliders,
  Star,
  Timer,
  Zap,
  ShieldCheck,
  Cpu,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { formatInr } from '../../utils/format';
import { RealGLBSneakerCanvas } from '../3d/RealGLBSneakerCanvas';
import { ProductCard } from '../common/ProductCard';
import { MagneticButton } from '../common/MagneticButton';
import { ShoeThumbnail3D } from '../common/ShoeThumbnail3D';

gsap.registerPlugin(ScrollTrigger);

type ShowcaseFilter = 'all' | 'trending' | 'best' | 'limited';

export const LandingPage: React.FC = () => {
  const { products, categories, navigate, openCustomizerFor, subscribeNewsletter, notify } =
    useStore();

  const rootRef = useRef<HTMLDivElement>(null);
  const heroProduct = products.find((p) => p.isFeatured) || products[0];

  // Unified Collection Filter (replaces duplicate Trending / Best Sellers sections)
  const [filter, setFilter] = useState<ShowcaseFilter>('all');

  // Newsletter state
  const [email, setEmail] = useState('');
  const [submittingNews, setSubmittingNews] = useState(false);

  // Live Drop Countdown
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

  // GSAP Scroll Animations
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 28,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
      });

      gsap.utils.toArray<HTMLElement>('.reveal-section').forEach((sec) => {
        gsap.from(sec, {
          y: 36,
          opacity: 0,
          duration: 0.75,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sec,
            start: 'top 84%',
            once: true,
          },
        });
      });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  const showcaseProducts = products.filter((p) => {
    if (filter === 'trending') return p.isTrending;
    if (filter === 'best') return p.isBestSeller;
    if (filter === 'limited') return p.isLimitedDrop;
    return true;
  });

  const limitedDrop = products.find((p) => p.isLimitedDrop) || products[4] || products[0];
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
    <div ref={rootRef} className="bg-[#070709]">
      {/* 1. SINGLE UNIFIED 360° HERO EXPERIENCE */}
      <section className="relative min-h-screen flex flex-col justify-between overflow-hidden bg-[#070709] lab-grid">
        <div className="pointer-events-none absolute right-[8%] top-[18%] w-[620px] h-[440px] rounded-full bg-[#FF5500]/20 blur-[150px]" />
        <div className="pointer-events-none absolute left-[10%] bottom-[12%] w-[420px] h-[300px] rounded-full bg-[#B6FF00]/8 blur-[140px]" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709] via-transparent to-[#070709]/65" />

        {/* Orbital Rings */}
        <div className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-end pr-[2%] lg:pr-[6%] overflow-hidden">
          <div className="w-[460px] h-[460px] lg:w-[580px] lg:h-[580px] rounded-full border border-white/[0.07]" />
          <div className="absolute w-[340px] h-[340px] lg:w-[440px] lg:h-[440px] rounded-full border border-dashed border-[#FF5500]/25 mr-[60px] lg:mr-[70px] animate-[spin_45s_linear_infinite]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 w-full flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 pt-24 pb-8">
          <div className="lg:col-span-5 z-20">
            <div className="hero-stagger inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 font-mono text-[11px] uppercase tracking-[0.2em] text-[#B6FF00] mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B6FF00] animate-ping" />
              <span>AEROX LAB // SERIES 04</span>
            </div>

            <h1 className="hero-stagger font-display font-extrabold text-5xl sm:text-6xl xl:text-[66px] leading-[0.94] tracking-tight text-white drop-shadow-[0_12px_32px_rgba(0,0,0,0.95)]">
              STEP INTO <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-zinc-200 to-[#FF5500]">
                THE FUTURE.
              </span>
            </h1>

            <p className="hero-stagger font-grotesk text-lg sm:text-xl text-zinc-200 mt-5">
              Not just sneakers. A statement.
            </p>
            <p className="hero-stagger text-sm text-zinc-400 mt-2 max-w-sm leading-relaxed">
              True 360° hyper-realistic PBR footwear scan. Drag from every angle, swap materials,
              and build your bespoke pair in real time.
            </p>

            <div className="hero-stagger flex flex-wrap items-center gap-3.5 mt-8">
              <MagneticButton
                onClick={() => navigate('showroom')}
                className="px-6 py-3.5 rounded-xl bg-[#FF5500] hover:bg-[#ff681d] text-black font-grotesk font-bold text-sm tracking-wider uppercase flex items-center gap-2 shadow-[0_0_32px_rgba(255,85,0,0.45)]"
              >
                <span>EXPLORE COLLECTION</span>
                <ArrowRight className="w-4 h-4" />
              </MagneticButton>

              <MagneticButton
                onClick={() => openCustomizerFor(heroProduct.id)}
                className="px-6 py-3.5 rounded-xl bg-black/60 backdrop-blur-md hover:bg-white/10 border border-white/20 text-white font-grotesk font-semibold text-sm tracking-wider uppercase flex items-center gap-2"
              >
                <Sliders className="w-4 h-4 text-[#B6FF00]" />
                <span>CUSTOMISE PAIR</span>
              </MagneticButton>
            </div>

            <div className="hero-stagger grid grid-cols-3 gap-4 mt-10 pt-6 border-t border-white/15 max-w-sm">
              <div>
                <div className="font-mono text-lg font-bold text-white">218g</div>
                <div className="font-mono text-[10px] text-zinc-400 uppercase">Carbon Chassis</div>
              </div>
              <div>
                <div className="font-mono text-lg font-bold text-[#B6FF00]">360°</div>
                <div className="font-mono text-[10px] text-zinc-400 uppercase">Real PBR Scan</div>
              </div>
              <div>
                <div className="font-mono text-lg font-bold text-[#FF5500]">UK 3–12</div>
                <div className="font-mono text-[10px] text-zinc-400 uppercase">Precision Fit</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 relative h-[420px] sm:h-[500px] lg:h-[600px] z-10">
            <RealGLBSneakerCanvas
              config={heroProduct.defaultConfig}
              accentColor={heroProduct.defaultConfig.sole}
              angle="hero"
              autoRotateDefault={true}
              showControls={false}
              heroMode={true}
              transparentBg={true}
            />
          </div>
        </div>

        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 w-full pb-6 flex items-center justify-between">
          <a
            href="#collection"
            className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
          >
            <ChevronDown className="w-4 h-4 animate-bounce text-[#FF5500]" />
            <span className="font-mono text-[10px] uppercase tracking-[0.25em]">Scroll to Explore</span>
          </a>

          <button
            onClick={() => navigate('product', heroProduct.id)}
            className="glass-panel px-4 py-2 rounded-full flex items-center gap-3 hover:border-[#FF5500] transition-colors"
          >
            <span className="font-mono text-[11px] text-zinc-200">
              {heroProduct.name} • {formatInr(heroProduct.priceInr)}
            </span>
            <span className="font-mono text-[11px] text-[#FF5500] uppercase">Inspect 360° →</span>
          </button>
        </div>
      </section>

      {/* 2. UNIFIED FEATURED COLLECTION (Trending / Best Sellers / Limited) */}
      <section id="collection" className="reveal-section py-20 border-t border-white/[0.06]">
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
      <section className="reveal-section py-20 bg-[#0A0A0E] border-t border-white/[0.06]">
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
                  <span
                    className="w-8 h-1 rounded-full"
                    style={{ backgroundColor: cat.accentColor }}
                  />
                  <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-white group-hover:translate-x-1 transition-all" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. CUSTOMISE + LIMITED EDITION DROP */}
      <section className="reveal-section py-20 border-t border-white/[0.06] lab-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Custom Studio Card */}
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
              <MagneticButton
                onClick={() => openCustomizerFor(products[0].id)}
                className="px-7 py-3.5 rounded-xl bg-[#B6FF00] hover:bg-[#c8ff3b] text-black font-grotesk font-bold text-sm tracking-wider uppercase shadow-[0_0_28px_rgba(182,255,0,0.28)]"
              >
                LAUNCH 3D CUSTOM STUDIO →
              </MagneticButton>
            </div>
          </div>

          {/* Limited Drop Card */}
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
            <div className="w-44 h-36 sm:w-48 sm:h-40 shrink-0 group cursor-pointer" onClick={() => navigate('product', limitedDrop.id)}>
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
      <section className="reveal-section py-20 bg-[#0A0A0E] border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6">
              <p className="font-mono text-xs text-[#B6FF00] uppercase tracking-widest mb-2">
                Our DNA
              </p>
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
      </section>

      {/* 6. CUSTOMER REVIEWS */}
      <section className="reveal-section py-20 border-t border-white/[0.06]">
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
      <section className="reveal-section py-20 bg-[#0A0A0E] border-t border-white/[0.06]">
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

          <form
            onSubmit={handleNewsletter}
            className="mt-7 flex flex-col sm:flex-row gap-3 max-w-lg mx-auto"
          >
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
