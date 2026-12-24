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
import { CameraAngle } from '../3d/SneakerCanvas';
import { RealisticShoeStage } from '../3d/RealisticShoeStage';
import { ProductCard } from '../common/ProductCard';
import { MagneticButton } from '../common/MagneticButton';

gsap.registerPlugin(ScrollTrigger);

export const LandingPage: React.FC = () => {
  const { products, categories, navigate, openCustomizerFor, subscribeNewsletter, notify } =
    useStore();

  const rootRef = useRef<HTMLDivElement>(null);
  const heroProduct = products.find((p) => p.isFeatured) || products[0];

  // Hero 3D parallax state
  const [heroTilt, setHeroTilt] = useState({ rx: 0, ry: 0, tx: 0, ty: 0 });
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setHeroTilt({ rx: -ny * 4.5, ry: nx * 6.5, tx: nx * 18, ty: ny * 10 });
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  // Inline 3D Showroom state
  const [showroomProductId, setShowroomProductId] = useState(products[0]?.id);
  const showroomProduct = products.find((p) => p.id === showroomProductId) || products[0];
  const [showroomColorIdx, setShowroomColorIdx] = useState(0);
  const [showroomAngle, setShowroomAngle] = useState<CameraAngle>('hero');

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

  const trending = products.filter((p) => p.isTrending).slice(0, 4);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);
  const limitedDrop = products.find((p) => p.isLimitedDrop) || products[4] || products[0];
  const allReviews = products.flatMap((p) =>
    p.reviews.map((r) => ({ ...r, productName: p.name }))
  );

  const activeShowroomConfig =
    showroomProduct.colorways[showroomColorIdx]?.config || showroomProduct.defaultConfig;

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
      {/* 1. FULL-BLEED 3D IMMERSIVE HERO EXPERIENCE */}
      <section
        className="relative min-h-screen flex flex-col justify-end sm:justify-center overflow-hidden bg-[#070709]"
        style={{ perspective: '1400px' }}
      >
        {/* Full-Viewport 3D Parallax Sneaker Scene shifted right so text NEVER overlaps the shoe */}
        <div
          className="absolute inset-0 z-0 flex items-center justify-end overflow-hidden"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Floating 3D Image Layer shifted right */}
          <div
            className="relative w-full h-full transition-transform duration-200 ease-out"
            style={{
              transform: `translate3d(${heroTilt.tx}px, ${heroTilt.ty}px, 0) rotateX(${heroTilt.rx}deg) rotateY(${heroTilt.ry}deg) scale(1.06)`,
            }}
          >
            <img
              src="/images/shoes/hero-showroom.jpg"
              alt="AEROX LAB futuristic sneaker hero"
              className="w-full h-full object-cover object-[72%_50%] sm:object-[64%_50%] lg:translate-x-[13%] transition-transform duration-500"
              style={{
                maskImage:
                  'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.18) 28%, black 52%, black 100%)',
                WebkitMaskImage:
                  'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.18) 28%, black 52%, black 100%)',
              }}
            />
          </div>

          {/* Seamless dark editorial scrims for crystal-clear typography contrast */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070709] via-[#070709]/80 via-35% to-transparent" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709] via-transparent to-[#070709]/55" />
          <div className="pointer-events-none absolute inset-0 lab-grid opacity-30 mix-blend-screen" />

          {/* Ambient 3D Orange Rim Glow aligned behind the sneaker */}
          <div
            className="pointer-events-none absolute right-[12%] top-[28%] w-[520px] h-[360px] rounded-full bg-[#FF5500]/18 blur-[130px] transition-transform duration-300"
            style={{ transform: `translate3d(${-heroTilt.tx * 0.6}px, ${-heroTilt.ty * 0.6}px, 0)` }}
          />
        </div>

        {/* 3D Floating Orbital Rings centered around the right-shifted sneaker */}
        <div
          className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-end pr-[3%] sm:pr-[5%] overflow-hidden"
          style={{
            transform: `translate3d(${heroTilt.tx * 1.4}px, ${heroTilt.ty * 1.2}px, 40px) rotateX(${heroTilt.rx * 1.2}deg) rotateY(${heroTilt.ry * 1.2}deg)`,
          }}
        >
          <div className="w-[460px] h-[460px] lg:w-[580px] lg:h-[580px] rounded-full border border-white/[0.08]" />
          <div className="absolute w-[340px] h-[340px] lg:w-[430px] lg:h-[430px] rounded-full border border-dashed border-[#FF5500]/25 mr-[60px] lg:mr-[75px] animate-[spin_45s_linear_infinite]" />
        </div>

        {/* Editorial Content — Strictly confined to left safe-zone so it NEVER overlaps the shoe */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 w-full pt-28 pb-16">
          <div className="max-w-[460px]">
            <div className="hero-stagger inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 font-mono text-[11px] uppercase tracking-[0.2em] text-[#B6FF00] mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B6FF00] animate-ping" />
              <span>AEROX LAB // SERIES 04</span>
            </div>

            <h1 className="hero-stagger font-display font-extrabold text-5xl sm:text-6xl xl:text-[68px] leading-[0.94] tracking-tight text-white drop-shadow-[0_12px_32px_rgba(0,0,0,0.95)]">
              STEP INTO <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-zinc-200 to-[#FF5500]">
                THE FUTURE.
              </span>
            </h1>

            <p className="hero-stagger font-grotesk text-lg sm:text-xl text-zinc-200 mt-5">
              Not just sneakers. A statement.
            </p>
            <p className="hero-stagger text-sm text-zinc-400 mt-2 max-w-sm leading-relaxed">
              Aerospace carbon plates, nitrogen-infused propulsion pods, and real-time bespoke
              customisation engineered in Bengaluru.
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

            {/* Hero Telemetry Stats */}
            <div className="hero-stagger grid grid-cols-3 gap-4 mt-10 pt-6 border-t border-white/15 max-w-sm">
              <div>
                <div className="font-mono text-lg font-bold text-white">218g</div>
                <div className="font-mono text-[10px] text-zinc-400 uppercase">Carbon Chassis</div>
              </div>
              <div>
                <div className="font-mono text-lg font-bold text-[#B6FF00]">360°</div>
                <div className="font-mono text-[10px] text-zinc-400 uppercase">Live Studio</div>
              </div>
              <div>
                <div className="font-mono text-lg font-bold text-[#FF5500]">UK 3–12</div>
                <div className="font-mono text-[10px] text-zinc-400 uppercase">Precision Fit</div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Cue + Featured Pill */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 w-full pb-6 flex items-center justify-between">
          <a
            href="#trending"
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
            <span className="font-mono text-[11px] text-[#FF5500] uppercase">Inspect →</span>
          </button>
        </div>
      </section>

      {/* 2. TRENDING SNEAKERS */}
      <section id="trending" className="reveal-section py-20 border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <div className="flex items-center gap-2 font-mono text-xs text-[#FF5500] uppercase tracking-widest mb-2">
                <Flame className="w-4 h-4" />
                <span>High Velocity</span>
              </div>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white">
                TRENDING SNEAKERS
              </h2>
            </div>
            <button
              onClick={() => navigate('showroom')}
              className="font-mono text-xs uppercase tracking-widest text-zinc-400 hover:text-white flex items-center gap-1.5"
            >
              <span>View Full Collection</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {trending.map((p) => (
              <ProductCard key={p.id} product={p} badge="TRENDING" />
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

      {/* 4. INTERACTIVE 3D SHOE SHOWROOM */}
      <section className="reveal-section py-20 border-t border-white/[0.06] lab-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="font-mono text-xs text-[#FF5500] uppercase tracking-widest mb-2">
                360° Real-Time Inspection
              </p>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white">
                INTERACTIVE 3D SHOWROOM
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {products.slice(0, 4).map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setShowroomProductId(p.id);
                    setShowroomColorIdx(0);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-mono border transition-all ${
                    showroomProduct.id === p.id
                      ? 'bg-[#FF5500] text-black border-[#FF5500] font-bold'
                      : 'bg-white/5 text-zinc-300 border-white/10 hover:border-white/30'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-3xl border border-white/10 bg-[#0B0B10] overflow-hidden">
            <div className="lg:col-span-8 h-[400px] sm:h-[480px] relative">
              <RealisticShoeStage
                image={showroomProduct.fallbackImage}
                angleImages={showroomProduct.angleImages}
                name={showroomProduct.name}
                config={activeShowroomConfig}
                defaultConfig={showroomProduct.defaultConfig}
                silhouette={showroomProduct.silhouette}
                angle={showroomAngle}
                onAngleChange={setShowroomAngle}
                accentColor={activeShowroomConfig.sole}
              />
              <div className="absolute bottom-4 left-4 flex gap-2">
                {(['hero', 'side', 'top', 'heel', 'sole'] as CameraAngle[]).map((ang) => (
                  <button
                    key={ang}
                    onClick={() => setShowroomAngle(ang)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-mono uppercase border ${
                      showroomAngle === ang
                        ? 'bg-white text-black border-white font-semibold'
                        : 'bg-black/70 text-zinc-300 border-white/15'
                    }`}
                  >
                    {ang}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 p-6 sm:p-8 border-t lg:border-t-0 lg:border-l border-white/10 flex flex-col justify-between bg-[#0F0F15]">
              <div>
                <span className="font-mono text-[11px] text-[#B6FF00] uppercase tracking-widest">
                  {showroomProduct.categoryName}
                </span>
                <h3 className="font-display font-bold text-2xl text-white mt-1">
                  {showroomProduct.name}
                </h3>
                <p className="font-mono text-xl text-[#FF5500] font-semibold mt-2">
                  {formatInr(showroomProduct.priceInr)}
                </p>
                <p className="text-sm text-zinc-400 mt-3 leading-relaxed">
                  {showroomProduct.description}
                </p>

                {/* Colorway Switcher */}
                <div className="mt-6">
                  <p className="font-mono text-[11px] text-zinc-400 uppercase mb-2.5">
                    Colorway: {showroomProduct.colorways[showroomColorIdx]?.name || 'Factory Spec'}
                  </p>
                  <div className="flex items-center gap-2.5">
                    {showroomProduct.colorways.map((cw, idx) => (
                      <button
                        key={idx}
                        onClick={() => setShowroomColorIdx(idx)}
                        className={`w-8 h-8 rounded-full border-2 transition-transform ${
                          showroomColorIdx === idx
                            ? 'border-white scale-110'
                            : 'border-white/20 hover:scale-105'
                        }`}
                        style={{
                          background: `linear-gradient(135deg, ${cw.config.upper} 50%, ${cw.config.sole} 50%)`,
                        }}
                        title={cw.name}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-8 space-y-2.5">
                <button
                  onClick={() => navigate('product', showroomProduct.id)}
                  className="w-full py-3.5 rounded-xl bg-white text-black font-grotesk font-bold text-sm hover:bg-zinc-200 transition-colors"
                >
                  VIEW PRODUCT DETAILS
                </button>
                <button
                  onClick={() => openCustomizerFor(showroomProduct.id)}
                  className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-mono text-xs uppercase tracking-wider"
                >
                  CUSTOMISE THIS MODEL IN 3D
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. CUSTOMISE YOUR SNEAKER BANNER */}
      <section className="reveal-section py-20 border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-gradient-to-r from-[#121218] via-[#171210] to-[#0E0E13] p-8 sm:p-14 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="max-w-xl">
              <span className="font-mono text-xs text-[#B6FF00] uppercase tracking-widest">
                AEROX BESPOKE LAB
              </span>
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-white mt-2 leading-tight">
                DESIGN YOUR OWN <br />
                <span className="text-[#FF5500]">1-OF-1 SNEAKER.</span>
              </h2>
              <p className="text-sm sm:text-base text-zinc-400 mt-4 leading-relaxed">
                Swap upper materials between Carbon Mesh, Matte Leather, and 4D Knit. Tune sole,
                laces, heel counter, side wings, and logo in real time.
              </p>
            </div>
            <MagneticButton
              onClick={() => openCustomizerFor(products[0].id)}
              className="px-8 py-4 rounded-xl bg-[#B6FF00] hover:bg-[#c8ff3b] text-black font-grotesk font-bold text-sm tracking-wider uppercase shrink-0 shadow-[0_0_30px_rgba(182,255,0,0.3)]"
            >
              LAUNCH 3D CUSTOM STUDIO →
            </MagneticButton>
          </div>
        </div>
      </section>

      {/* 6. LIMITED EDITION DROPS */}
      <section className="reveal-section py-20 bg-[#0A0A0E] border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-3xl border border-[#B6FF00]/25 bg-gradient-to-br from-[#0F110D] to-[#09090C] p-6 sm:p-10">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B6FF00]/10 border border-[#B6FF00]/30 font-mono text-[11px] text-[#B6FF00] uppercase mb-4">
                <Timer className="w-3.5 h-3.5" />
                <span>LIMITED EDITION DROP • 500 PAIRS WORLDWIDE</span>
              </div>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white">
                {limitedDrop.name}
              </h2>
              <p className="text-zinc-400 text-sm mt-3 max-w-md leading-relaxed">
                {limitedDrop.description}
              </p>

              <div className="flex items-center gap-3 mt-6">
                {[
                  { label: 'DAYS', val: timeLeft.d },
                  { label: 'HRS', val: timeLeft.h },
                  { label: 'MIN', val: timeLeft.m },
                  { label: 'SEC', val: timeLeft.s },
                ].map((t) => (
                  <div
                    key={t.label}
                    className="w-16 py-2.5 rounded-xl bg-black/60 border border-white/10 text-center"
                  >
                    <div className="font-mono font-bold text-xl text-white">
                      {String(t.val).padStart(2, '0')}
                    </div>
                    <div className="font-mono text-[9px] text-zinc-500">{t.label}</div>
                  </div>
                ))}
              </div>

              <div className="mt-7 flex items-center gap-4">
                <button
                  onClick={() => navigate('product', limitedDrop.id)}
                  className="px-6 py-3.5 rounded-xl bg-[#FF5500] text-black font-grotesk font-bold text-sm"
                >
                  CLAIM PAIR — {formatInr(limitedDrop.priceInr)}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 h-[320px] sm:h-[380px]">
              <RealisticShoeStage
                image={limitedDrop.fallbackImage}
                name={limitedDrop.name}
                config={limitedDrop.defaultConfig}
                defaultConfig={limitedDrop.defaultConfig}
                silhouette="collab"
                autoFloat={true}
                accentColor="#B6FF00"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 7. BEST SELLERS */}
      <section className="reveal-section py-20 border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="font-mono text-xs text-[#FF5500] uppercase tracking-widest mb-2">
                Community Proven
              </p>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white">
                BEST SELLERS
              </h2>
            </div>
            <button
              onClick={() => navigate('showroom')}
              className="font-mono text-xs uppercase tracking-widest text-zinc-400 hover:text-white"
            >
              Shop All →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {bestSellers.map((p) => (
              <ProductCard key={p.id} product={p} badge="BEST SELLER" />
            ))}
          </div>
        </div>
      </section>

      {/* 8. BRAND STORY */}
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

      {/* 9. CUSTOMER REVIEWS */}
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

      {/* 10. NEWSLETTER SUBSCRIPTION */}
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
