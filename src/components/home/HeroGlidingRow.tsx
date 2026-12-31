import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Product } from '../../types';
import { HotspotSelection, LOOK_HOTSPOTS, LookHotspot } from '../../data/lookHotspots';

export interface HeroLookMeta {
  src: string;
  width: number;
  height: number;
}

export const HERO_MODEL_META: Record<string, HeroLookMeta> = {
  'prod-nx700': { src: '/images/shoes/model-nx-700.png', width: 369, height: 754 },
  'prod-vx9': { src: '/images/shoes/model-vx-9.png', width: 806, height: 753 },
  'prod-kinetix-hi': { src: '/images/shoes/model-kinetix-hi.png', width: 445, height: 759 },
  'prod-zero-g': { src: '/images/shoes/model-zero-g.png', width: 328, height: 783 },
  'prod-obsidian-x': { src: '/images/shoes/model-obsidian-x.png', width: 563, height: 779 },
  'prod-stratos-gt': { src: '/images/shoes/model-stratos-gt.png', width: 570, height: 770 },
};

const toHeroCutout = (src: string) =>
  src.replace(/^(\/images\/shoes\/model-[a-z0-9-]+)\.jpg$/i, '$1.png');

const SETTLE_DURATION_MS = 800;
const WHEEL_LOCK_MS = 520;
const MOMENTUM_PROJECTION_MS = 260;

// Smooth deceleration ease-out quart: zero bounce, zero overshoot
const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

interface HeroGlidingRowProps {
  products: Product[];
  activeIndex: number;
  onActiveIndexChange: (idx: number) => void;
  onPanelOpacityChange: (opacity: number, committedIdx: number) => void;
  onSelectHotspot: (item: HotspotSelection) => void;
}

export const HeroGlidingRow: React.FC<HeroGlidingRowProps> = ({
  products,
  activeIndex,
  onActiveIndexChange,
  onPanelOpacityChange,
  onSelectHotspot,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const [size, setSize] = useState({ width: 1008, height: 820 });
  const [dragging, setDragging] = useState(false);
  const [displayActiveIdx, setDisplayActiveIdx] = useState(activeIndex);
  const [isSettled, setIsSettled] = useState(true);
  const [openHotspotId, setOpenHotspotId] = useState<string | null>(null);

  const prefersReducedMotion = useRef(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    prefersReducedMotion.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion.current = e.matches;
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Measure container cleanly
  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({ width: rect.width, height: rect.height });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const metas = useMemo(
    () =>
      products.map(
        (p) =>
          HERO_MODEL_META[p.id] || {
            src: toHeroCutout(p.heroModelImage || p.fallbackImage || '/images/shoes/model-nx-700.png'),
            width: 369,
            height: 754,
          }
      ),
    [products]
  );

  // Compute rendered image widths at current container height and continuous slot center coordinates
  // so neighbouring looks peek 60–100px on desktop (~80px) and ~30px on phones, or slide cleanly behind if wide.
  const layout = useMemo(() => {
    const isMobile = size.width < 1024;
    const peek = isMobile ? 30 : Math.min(100, Math.max(60, Math.round(size.width * 0.08)));
    const topPad = isMobile ? 32 : 52;
    const bottomPad = isMobile ? 30 : 40;
    const imgHeight = Math.max(240, size.height - topPad - bottomPad);

    const renderedWidths = metas.map((m) => (m.width / m.height) * imgHeight);
    const centers: number[] = [];

    for (let i = 0; i < products.length; i++) {
      if (i === 0) {
        centers.push(0);
      } else {
        const prevW = renderedWidths[i - 1];
        const currW = renderedWidths[i];
        // Pairwise spacing keeps neighbours peeking ~60–100px on desktop (~30px on phones)
        // and lets oversized neighbours glide naturally behind the centered active look.
        const balancedW = Math.min(Math.max(prevW, currW), isMobile ? 340 : 540);
        const step = Math.max(isMobile ? 220 : 380, size.width / 2 - peek + balancedW / 2);
        centers.push(centers[i - 1] + step);
      }
    }

    return { imgHeight, bottomPad, renderedWidths, centers };
  }, [metas, products.length, size.width, size.height]);

  // Helper: translateX value that places look `idx` dead center inside `containerRef`
  const targetXForIndex = useCallback(
    (idx: number) => size.width / 2 - (layout.centers[idx] ?? 0),
    [size.width, layout.centers]
  );

  const minTrackX = targetXForIndex(Math.max(0, products.length - 1));
  const maxTrackX = targetXForIndex(0);

  const currentXRef = useRef(0);
  const animRafRef = useRef<number | null>(null);
  const activeIdxRef = useRef(activeIndex);
  activeIdxRef.current = activeIndex;

  const panelOpacityRef = useRef(1);
  const lastCommittedRef = useRef(activeIndex);

  const applyTrackX = useCallback((x: number) => {
    currentXRef.current = x;
    if (trackRef.current) {
      trackRef.current.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    }
  }, []);

  const setPanelState = useCallback(
    (opacity: number, committedIdx: number) => {
      if (
        Math.abs(opacity - panelOpacityRef.current) > 0.005 ||
        committedIdx !== lastCommittedRef.current
      ) {
        panelOpacityRef.current = opacity;
        lastCommittedRef.current = committedIdx;
        onPanelOpacityChange(opacity, committedIdx);
      }
    },
    [onPanelOpacityChange]
  );

  const cancelAnim = useCallback(() => {
    if (animRafRef.current !== null) {
      cancelAnimationFrame(animRafRef.current);
      animRafRef.current = null;
    }
  }, []);

  // Snap to activeIndex cleanly on mount or container resize (no unwanted jump animation)
  useLayoutEffect(() => {
    if (!dragging && animRafRef.current === null) {
      applyTrackX(targetXForIndex(activeIdxRef.current));
    }
  }, [applyTrackX, dragging, targetXForIndex]);

  const animateToIndex = useCallback(
    (nextIdxRaw: number, durationMs = SETTLE_DURATION_MS) => {
      const clampedIdx = Math.max(0, Math.min(products.length - 1, nextIdxRaw));
      const fromX = currentXRef.current;
      const toX = targetXForIndex(clampedIdx);
      const fromIdx = activeIdxRef.current;

      cancelAnim();
      setOpenHotspotId(null);
      setIsSettled(false);
      setDisplayActiveIdx(clampedIdx);

      if (clampedIdx !== activeIdxRef.current) {
        onActiveIndexChange(clampedIdx);
      }

      if (prefersReducedMotion.current || Math.abs(toX - fromX) < 0.5 || durationMs <= 0) {
        applyTrackX(toX);
        setPanelState(1, clampedIdx);
        setIsSettled(true);
        return;
      }

      const startTime = performance.now();
      const idxChanged = clampedIdx !== fromIdx || lastCommittedRef.current !== clampedIdx;

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / durationMs);
        const eased = easeOutQuart(t);
        const nextX = fromX + (toX - fromX) * eased;
        applyTrackX(nextX);

        if (idxChanged) {
          // Fade out old buying panel content quickly while leaving white shell stationary,
          // then swap & fade in new product content as the row approaches its resting position.
          if (t < 0.35) {
            const fadeOut = Math.max(0, 1 - t / 0.3);
            setPanelState(fadeOut, lastCommittedRef.current);
          } else {
            const fadeIn = Math.min(1, (t - 0.35) / 0.55);
            setPanelState(fadeIn, clampedIdx);
          }
        } else {
          // Settling back to same look after a short drag
          setPanelState(Math.min(1, panelOpacityRef.current + 0.12), clampedIdx);
        }

        if (t < 1) {
          animRafRef.current = requestAnimationFrame(tick);
        } else {
          animRafRef.current = null;
          applyTrackX(toX);
          setPanelState(1, clampedIdx);
          setIsSettled(true);
        }
      };

      animRafRef.current = requestAnimationFrame(tick);
    },
    [applyTrackX, cancelAnim, onActiveIndexChange, products.length, setPanelState, targetXForIndex]
  );

  // Sync if parent updates activeIndex externally
  useEffect(() => {
    if (activeIndex !== displayActiveIdx && !dragging && animRafRef.current === null) {
      animateToIndex(activeIndex);
    }
  }, [activeIndex, animateToIndex, displayActiveIdx, dragging]);

  useEffect(() => () => cancelAnim(), [cancelAnim]);

  // Nearest look center to a given track X
  const findNearestIndex = useCallback(
    (x: number) => {
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < products.length; i++) {
        const d = Math.abs(targetXForIndex(i) - x);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      return bestIdx;
    },
    [products.length, targetXForIndex]
  );

  // Pointer drag state (supports mouse + touch; yields vertical swipes on phones to native scroll)
  const dragRef = useRef<{
    active: boolean;
    lockedAxis: 'none' | 'x' | 'y';
    pointerId: number;
    startX: number;
    startY: number;
    startTrackX: number;
    lastX: number;
    lastTime: number;
    velocity: number;
  }>({
    active: false,
    lockedAxis: 'none',
    pointerId: -1,
    startX: 0,
    startY: 0,
    startTrackX: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
  });

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button[data-hotspot]')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    cancelAnim();
    setOpenHotspotId(null);
    const now = performance.now();
    dragRef.current = {
      active: true,
      lockedAxis: e.pointerType === 'mouse' ? 'x' : 'none',
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startTrackX: currentXRef.current,
      lastX: e.clientX,
      lastTime: now,
      velocity: 0,
    };
    if (e.pointerType === 'mouse') {
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragging(true);
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || e.pointerId !== d.pointerId) return;

    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;

    if (d.lockedAxis === 'none') {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        // Intentional vertical swipe on phone: yield to natural page scroll
        d.active = false;
        d.lockedAxis = 'y';
        return;
      }
      d.lockedAxis = 'x';
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore if already released
      }
      setDragging(true);
      setIsSettled(false);
    }

    if (d.lockedAxis !== 'x') return;

    const now = performance.now();
    const dt = Math.max(1, now - d.lastTime);
    const instVel = (e.clientX - d.lastX) / dt;
    // Slight velocity smoothing (px/ms)
    d.velocity = d.velocity * 0.35 + instVel * 0.65;
    d.lastX = e.clientX;
    d.lastTime = now;

    // 1:1 pointer follow clamped precisely to first and last look (no empty space beyond ends)
    const rawX = d.startTrackX + dx;
    const clampedX = Math.max(minTrackX, Math.min(maxTrackX, rawX));
    applyTrackX(clampedX);

    // Subtle real-time fade of buying panel content while dragging away from active look
    const dist = Math.abs(clampedX - targetXForIndex(lastCommittedRef.current));
    if (!prefersReducedMotion.current) {
      const fade = Math.max(0.15, 1 - dist / 240);
      setPanelState(fade, lastCommittedRef.current);
    }
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || e.pointerId !== d.pointerId) return;
    d.active = false;
    setDragging(false);

    if (d.lockedAxis !== 'x') return;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }

    if (prefersReducedMotion.current) {
      animateToIndex(findNearestIndex(currentXRef.current), 0);
      return;
    }

    // Preserve natural momentum clamped cleanly within [minTrackX, maxTrackX]
    const projectedX = Math.max(
      minTrackX,
      Math.min(maxTrackX, currentXRef.current + d.velocity * MOMENTUM_PROJECTION_MS)
    );
    const targetIdx = findNearestIndex(projectedX);
    animateToIndex(targetIdx, SETTLE_DURATION_MS);
  };

  // Non-passive wheel / trackpad listener:
  // Controls row ONLY when page is at its absolute top (window.scrollY <= 2).
  // One wheel notch or one horizontal swipe advances exactly one look.
  // Once at the last look scrolling down (or first scrolling up), normal page scrolling continues.
  const wheelLockUntilRef = useRef(0);
  const wheelIdleTimerRef = useRef<number | null>(null);
  const gestureConsumedRef = useRef(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      // Only hijack wheel when the page is at its absolute top
      if (window.scrollY > 2) return;

      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);
      const isHorizontal = absX > absY && absX > 6;
      const isVertical = absY >= absX && absY > 6;

      if (!isHorizontal && !isVertical) return;

      const dir = isHorizontal ? (e.deltaX > 0 ? 1 : -1) : e.deltaY > 0 ? 1 : -1;
      const current = activeIdxRef.current;
      const atLast = current >= products.length - 1;
      const atFirst = current <= 0;

      // Never trap the user: let vertical scroll pass through naturally at the ends
      if (isVertical && dir > 0 && atLast) return;
      if (isVertical && dir < 0 && atFirst) return;

      e.preventDefault();

      if (wheelIdleTimerRef.current) window.clearTimeout(wheelIdleTimerRef.current);
      wheelIdleTimerRef.current = window.setTimeout(() => {
        gestureConsumedRef.current = false;
      }, 140);

      const now = performance.now();
      if (gestureConsumedRef.current || now < wheelLockUntilRef.current) return;

      const next = Math.max(0, Math.min(products.length - 1, current + dir));
      if (next !== current) {
        gestureConsumedRef.current = true;
        wheelLockUntilRef.current = now + WHEEL_LOCK_MS;
        animateToIndex(next, SETTLE_DURATION_MS);
      }
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
      if (wheelIdleTimerRef.current) window.clearTimeout(wheelIdleTimerRef.current);
    };
  }, [animateToIndex, products.length]);

  // Keyboard ArrowLeft / ArrowRight navigation, Escape closes open hotspot label
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.key === 'Escape') {
        setOpenHotspotId(null);
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        animateToIndex(activeIdxRef.current + 1, SETTLE_DURATION_MS);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        animateToIndex(activeIdxRef.current - 1, SETTLE_DURATION_MS);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [animateToIndex]);

  const handleHotspotLabelClick = (item: LookHotspot) => {
    onSelectHotspot(item);
    setOpenHotspotId(null);
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      style={{ touchAction: 'pan-y' }}
      className={`relative w-full h-full overflow-hidden select-none ${
        dragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      aria-roledescription="carousel"
      aria-label="AEROX LAB looks"
    >
      {/* Continuous horizontal track: animates strictly via transform (translate3d) */}
      <div
        ref={trackRef}
        className="absolute inset-y-0 left-0 will-change-transform"
        style={{ transform: `translate3d(${targetXForIndex(activeIndex)}px, 0, 0)` }}
      >
        {products.map((p, idx) => {
          const meta = metas[idx];
          const w = layout.renderedWidths[idx];
          const center = layout.centers[idx];
          const isActive = idx === displayActiveIdx;
          const distFromActive = Math.abs(idx - displayActiveIdx);

          return (
            <div
              key={p.id}
              onClick={() => {
                if (!dragging && idx !== activeIdxRef.current) {
                  animateToIndex(idx, SETTLE_DURATION_MS);
                }
              }}
              style={{
                transform: `translate3d(${(center - w / 2).toFixed(2)}px, 0, 0)`,
                width: `${w.toFixed(2)}px`,
                height: '100%',
                zIndex: isActive ? 30 : Math.max(1, 20 - distFromActive),
                opacity: isActive ? 1 : 0.86,
                transition: prefersReducedMotion.current ? 'none' : 'opacity 400ms ease',
                paddingBottom: `${layout.bottomPad}px`,
              }}
              className="absolute bottom-0 left-0 flex flex-col items-center justify-end pointer-events-auto"
            >
              {/* Exact image-sized wrapper so percentage hotspots stay pinned to the exact garment spot at every viewport */}
              <div
                className="relative z-10 shrink-0"
                style={{
                  height: `${layout.imgHeight}px`,
                  width: `${w.toFixed(2)}px`,
                }}
              >
                <img
                  src={meta.src}
                  alt={`${p.name} worn in angled motion`}
                  width={meta.width}
                  height={meta.height}
                  draggable={false}
                  style={{
                    height: '100%',
                    width: '100%',
                    aspectRatio: `${meta.width} / ${meta.height}`,
                  }}
                  className="block object-contain object-bottom pointer-events-none select-none"
                />

                {/* Neon red hotspots — rendered ONLY on the centered active look; fade in only once completely settled */}
                {isActive &&
                  (LOOK_HOTSPOTS[p.id] || []).map((spot) => {
                    const isOpen = isSettled && !dragging && openHotspotId === spot.id;
                    const showLeft = spot.xPct > 55;
                    const visible = isSettled && !dragging;

                    return (
                      <div
                        key={spot.id}
                        style={{
                          left: `${spot.xPct}%`,
                          top: `${spot.yPct}%`,
                          opacity: visible ? 1 : 0,
                          transition: prefersReducedMotion.current
                            ? 'none'
                            : visible
                              ? 'opacity 320ms ease'
                              : 'opacity 0ms linear',
                          pointerEvents: visible ? 'auto' : 'none',
                        }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 z-30"
                        onMouseEnter={() => {
                          if (visible) setOpenHotspotId(spot.id);
                        }}
                        onMouseLeave={() => {
                          setOpenHotspotId((cur) => (cur === spot.id ? null : cur));
                        }}
                      >
                        {/* Accessible 44×44 px invisible tap area with 24 px neon red ring & 8 px neon red dot */}
                        <button
                          type="button"
                          data-hotspot="true"
                          aria-label={`${spot.name}, ${spot.priceLabel}`}
                          aria-expanded={isOpen}
                          onFocus={() => {
                            if (visible) setOpenHotspotId(spot.id);
                          }}
                          onBlur={(e) => {
                            if (!e.currentTarget.parentElement?.contains(e.relatedTarget as Node)) {
                              setOpenHotspotId((cur) => (cur === spot.id ? null : cur));
                            }
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (isOpen) {
                              handleHotspotLabelClick(spot);
                            } else {
                              setOpenHotspotId(spot.id);
                            }
                          }}
                          className="rounded-full w-11 h-11 flex items-center justify-center bg-transparent border-0 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0B0B0B] focus-visible:outline-offset-[-4px]"
                        >
                          {/* 24 px neon red ring with subtle dark 25% outline for light/dark visibility */}
                          <span
                            aria-hidden="true"
                            className="relative flex items-center justify-center w-6 h-6 rounded-full"
                            style={{
                              border: '1.5px solid #FF1F3D',
                              boxShadow: '0 0 0 1px rgba(11,11,11,0.25), 0 0 10px rgba(255,31,61,0.55)',
                            }}
                          >
                            {/* 8 px solid neon red dot */}
                            <span
                              className="block w-2 h-2 rounded-full"
                              style={{
                                backgroundColor: '#FF1F3D',
                                boxShadow: '0 0 6px rgba(255,31,61,0.85)',
                              }}
                            />
                          </span>
                        </button>

                        {/* Black label beside hotspot (auto-positioned left/right, clickable to select in buying panel) */}
                        {isOpen && (
                          <button
                            type="button"
                            data-hotspot="true"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleHotspotLabelClick(spot);
                            }}
                            onBlur={(e) => {
                              if (!e.currentTarget.parentElement?.contains(e.relatedTarget as Node)) {
                                setOpenHotspotId((cur) => (cur === spot.id ? null : cur));
                              }
                            }}
                            className={`absolute top-1/2 -translate-y-1/2 rounded-none bg-[#0B0B0B] text-[#FFFFFF] px-3 py-1.5 whitespace-nowrap text-left flex items-center gap-2.5 z-40 cursor-pointer hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFFFFF] ${
                              showLeft ? 'right-[calc(100%-6px)]' : 'left-[calc(100%-6px)]'
                            }`}
                          >
                            <span className="font-sans font-normal text-[12px] leading-none">
                              {spot.name}
                            </span>
                            <span className="font-sans font-medium tabular-nums text-[12px] leading-none text-[#FFFFFF]/85">
                              {spot.priceLabel}
                            </span>
                          </button>
                        )}
                      </div>
                    );
                  })}
              </div>
              {/* Soft grounded contact shadow beneath each look */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 -translate-x-1/2 w-[78%] max-w-[420px] h-[18px]"
                style={{
                  bottom: `${Math.max(4, layout.bottomPad - 8)}px`,
                  background:
                    'radial-gradient(ellipse at center, rgba(11,11,11,0.18) 0%, rgba(11,11,11,0.06) 45%, rgba(11,11,11,0) 75%)',
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
