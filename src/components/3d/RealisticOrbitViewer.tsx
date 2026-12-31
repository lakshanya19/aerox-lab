import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Compass,
} from 'lucide-react';
import { ShoeColorConfig } from '../../types';
import { PhotoRecolorCanvas } from './PhotoRecolorCanvas';

export interface OrbitAngleImages {
  side?: string;
  front?: string;
  front34?: string;
  medial?: string;
  back34?: string;
  top?: string;
  heel?: string;
  sole?: string;
}

interface RealisticOrbitViewerProps {
  image?: string;
  angleImages?: OrbitAngleImages;
  name: string;
  config: ShoeColorConfig;
  defaultConfig?: ShoeColorConfig;
  accentColor?: string;
  onExitOrbit?: () => void;
  showCallouts?: boolean;
  activePart?: string | null;
  onSelectPart?: (part: string) => void;
  className?: string;
}

interface TurntableFrame {
  azimuth: number;
  src: string;
  label: string;
  mirrored?: boolean;
  isPrimary?: boolean;
}

function normalizeDeg(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

function angularDist(a: number, b: number): number {
  const d = Math.abs(normalizeDeg(a) - normalizeDeg(b));
  return d > 180 ? 360 - d : d;
}

export const RealisticOrbitViewer: React.FC<RealisticOrbitViewerProps> = ({
  image,
  angleImages,
  name,
  config,
  defaultConfig,
  accentColor = '#FF5500',
  onExitOrbit,
  showCallouts = false,
  activePart = null,
  onSelectPart,
  className = 'w-full h-full',
}) => {
  const [azimuth, setAzimuth] = useState(0); // 0..360°
  const [pitch, setPitch] = useState(0); // -38 (sole) .. +38 (top)
  const [zoom, setZoom] = useState(1);
  const [autoSpin, setAutoSpin] = useState(true);
  const [dragging, setDragging] = useState(false);

  const dragRef = useRef({ x: 0, y: 0, az: 0, pt: 0, lastX: 0, lastTime: 0, vel: 0 });
  const velRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  // Build ordered 360° photorealistic turntable frames from available studio shots
  const frames = useMemo<TurntableFrame[]>(() => {
    const primary = angleImages?.side || image;
    if (!primary) return [];

    const hasMulti = Boolean(
      angleImages?.front || angleImages?.medial || angleImages?.heel || angleImages?.back34
    );

    if (hasMulti) {
      const list: TurntableFrame[] = [
        { azimuth: 0, src: primary, label: 'LATERAL', isPrimary: true },
      ];
      if (angleImages?.front) {
        list.push({ azimuth: 72, src: angleImages.front, label: 'FRONT' });
      }
      if (angleImages?.front34) {
        list.push({ azimuth: 115, src: angleImages.front34, label: 'FRONT 3/4' });
      }
      if (angleImages?.medial) {
        list.push({ azimuth: 180, src: angleImages.medial, label: 'MEDIAL' });
      } else {
        // Automatically include photorealistic mirrored medial side for continuous 360° orbit
        list.push({
          azimuth: angleImages?.heel ? 135 : 180,
          src: primary,
          label: 'MEDIAL',
          mirrored: true,
          isPrimary: true,
        });
      }
      if (angleImages?.heel) {
        list.push({ azimuth: 255, src: angleImages.heel, label: 'HEEL' });
      }
      if (angleImages?.back34) {
        list.push({ azimuth: 305, src: angleImages.back34, label: 'REAR 3/4' });
      }
      return list;
    }

    // Single-photo photorealistic fallback: dual-sided studio turntable (lateral + mirrored medial)
    return [
      { azimuth: 0, src: primary, label: 'LATERAL', isPrimary: true },
      { azimuth: 180, src: primary, label: 'MEDIAL', mirrored: true, isPrimary: true },
    ];
  }, [image, angleImages]);

  // Preload all turntable photographs for zero-flicker 360° scrubbing
  useEffect(() => {
    const urls = new Set<string>();
    frames.forEach((f) => urls.add(f.src));
    if (angleImages?.top) urls.add(angleImages.top);
    if (angleImages?.sole) urls.add(angleImages.sole);
    urls.forEach((url) => {
      const img = new Image();
      img.src = url;
    });
  }, [frames, angleImages]);

  // Smooth RAF loop for auto-orbit & drag inertia
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setAutoSpin(false);
    }

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!dragging) {
        if (Math.abs(velRef.current) > 0.4) {
          setAzimuth((prev) => normalizeDeg(prev + velRef.current * dt));
          velRef.current *= Math.pow(0.08, dt);
        } else if (autoSpin && Math.abs(pitch) < 24) {
          setAzimuth((prev) => normalizeDeg(prev + 22 * dt));
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [dragging, autoSpin, pitch]);

  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button, input')) return;
    setDragging(true);
    setAutoSpin(false);
    velRef.current = 0;
    dragRef.current = {
      x: e.clientX,
      y: e.clientY,
      az: azimuth,
      pt: pitch,
      lastX: e.clientX,
      lastTime: performance.now(),
      vel: 0,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    const now = performance.now();
    const dt = Math.max(0.008, (now - dragRef.current.lastTime) / 1000);
    const instantVel = ((e.clientX - dragRef.current.lastX) * 0.65) / dt;
    velRef.current = instantVel * 0.55 + velRef.current * 0.45;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastTime = now;

    setAzimuth(normalizeDeg(dragRef.current.az + dx * 0.55));
    setPitch(Math.max(-38, Math.min(38, dragRef.current.pt - dy * 0.25)));
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (!dragging) return;
    setDragging(false);
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
  };

  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    setZoom((z) => Math.max(0.75, Math.min(2.15, +(z - e.deltaY * 0.0012).toFixed(2))));
  };

  // Determine which photorealistic view is currently active
  const isTopView = pitch > 25 && Boolean(angleImages?.top);
  const isSoleView = pitch < -25 && Boolean(angleImages?.sole);

  const activeFrame = useMemo(() => {
    if (!frames.length) return null;
    let best = frames[0];
    let bestDist = angularDist(azimuth, best.azimuth);
    for (let i = 1; i < frames.length; i++) {
      const dist = angularDist(azimuth, frames[i].azimuth);
      if (dist < bestDist) {
        bestDist = dist;
        best = frames[i];
      }
    }
    return best;
  }, [frames, azimuth]);

  // Subtle 3D tilt offset relative to the nearest real photograph so orbiting feels silky & continuous
  const localDeltaAz = useMemo(() => {
    if (!activeFrame) return 0;
    let diff = normalizeDeg(azimuth - activeFrame.azimuth);
    if (diff > 180) diff -= 360;
    // Limit tilt wobble smoothly between discrete photo frames
    return Math.max(-18, Math.min(18, diff * 0.38));
  }, [azimuth, activeFrame]);

  const activeLabel = isTopView
    ? 'TOP-DOWN'
    : isSoleView
      ? 'OUTSOLE'
      : activeFrame?.label || '360° VIEW';

  // Compute dynamic glossy light sweep position from current azimuth
  const sheenPercent = ((Math.sin((azimuth * Math.PI) / 180) + 1) / 2) * 100;

  const snapTo = (targetAz: number, targetPitch = 0) => {
    setAutoSpin(false);
    velRef.current = 0;
    setAzimuth(targetAz);
    setPitch(targetPitch);
  };

  const hasColorChanges =
    defaultConfig &&
    (config.sole.toLowerCase() !== defaultConfig.sole.toLowerCase() ||
      config.upper.toLowerCase() !== defaultConfig.upper.toLowerCase() ||
      config.sidePanel.toLowerCase() !== defaultConfig.sidePanel.toLowerCase() ||
      config.laces.toLowerCase() !== defaultConfig.laces.toLowerCase() ||
      config.heel.toLowerCase() !== defaultConfig.heel.toLowerCase() ||
      config.material !== defaultConfig.material);

  const calloutBtn = (part: string) =>
    `px-2.5 py-1 rounded text-[10px] font-sans tracking-wider uppercase whitespace-nowrap border backdrop-blur-md transition-all cursor-pointer ${
      activePart === part
        ? 'bg-[#FF5500] text-black border-[#FF5500] font-medium shadow-[0_0_16px_rgba(255,85,0,0.65)]'
        : 'bg-black/75 text-zinc-100 border-white/25 hover:border-[#FF5500]'
    }`;

  return (
    <div
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onWheel={onWheel}
      style={{ perspective: '1200px' }}
      className={`relative w-full h-full overflow-hidden select-none flex flex-col justify-between bg-gradient-to-b from-[#09090D] via-[#07070A] to-[#0B0B10] ${
        dragging ? 'cursor-grabbing' : 'cursor-grab'
      } ${className}`}
    >
      {/* Dynamic Accent Rim Light */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[70%] h-[58%] rounded-full blur-[130px] opacity-28 transition-colors duration-500"
        style={{ backgroundColor: accentColor }}
      />

      {/* Top HUD Controls */}
      <div className="relative z-20 p-4 flex items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.15, +(z + 0.18).toFixed(2)))}
            className="p-2 rounded-lg glass-panel text-zinc-200 hover:text-white hover:border-[#FF5500]"
            aria-label="Zoom in"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.18).toFixed(2)))}
            className="p-2 rounded-lg glass-panel text-zinc-200 hover:text-white hover:border-[#FF5500]"
            aria-label="Zoom out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="px-2.5 py-1.5 rounded-lg glass-panel font-sans text-[10px] text-zinc-200">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setAutoSpin((s) => !s)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg glass-panel text-[10px] font-sans border transition-colors ${
              autoSpin ? 'border-[#B6FF00]/60 text-[#B6FF00]' : 'border-white/10 text-zinc-300'
            }`}
            title={autoSpin ? 'Pause 360° Turntable' : 'Play 360° Turntable'}
          >
            {autoSpin ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span className="hidden sm:inline">{autoSpin ? 'SPINNING' : 'PAUSED'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setAzimuth(0);
              setPitch(0);
              velRef.current = 0;
            }}
            className="p-2 rounded-lg glass-panel text-zinc-300 hover:text-white"
            aria-label="Reset orbit"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg glass-panel font-sans text-[10px] text-[#B6FF00]">
            <Compass className="w-3.5 h-3.5" />
            <span>
              {String(Math.round(azimuth)).padStart(3, '0')}° • {activeLabel}
            </span>
          </div>
          {onExitOrbit && (
            <button
              type="button"
              onClick={onExitOrbit}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass-panel-bright text-[11px] font-sans text-white hover:border-[#FF5500]"
            >
              <Camera className="w-3.5 h-3.5 text-[#FF5500]" />
              <span>STUDIO VIEW</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Photorealistic 360° Orbit Stage */}
      <div className="relative flex-1 flex items-center justify-center min-h-[280px]">
        {/* Real 3D Rotating Turntable Floor Ring */}
        <div
          className="pointer-events-none absolute bottom-[6%] left-1/2 -translate-x-1/2 w-[78%] max-w-[520px] aspect-square flex items-center justify-center"
          style={{
            transform: `translateX(-50%) rotateX(74deg) rotateZ(${-azimuth}deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          <div
            className="w-full h-full rounded-full border border-white/15 relative"
            style={{
              boxShadow: `0 0 60px ${accentColor}22, inset 0 0 50px ${accentColor}15`,
            }}
          >
            {/* Cardinal degree tick markers pinned accurately to the ring edge at every screen size */}
            {Array.from({ length: 24 }).map((_, i) => (
              <div
                key={i}
                className="absolute inset-0 flex justify-center"
                style={{ transform: `rotate(${i * 15}deg)` }}
              >
                <span
                  className="block w-[1.5px] rounded-full"
                  style={{
                    height: i % 6 === 0 ? '14px' : '7px',
                    backgroundColor: i === 0 ? accentColor : 'rgba(255,255,255,0.28)',
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Sneaker Photography Layer */}
        <div
          className={`relative z-10 w-[86%] max-w-[600px] aspect-[4/3] flex items-center justify-center transition-transform ${
            dragging ? 'duration-0' : 'duration-200 ease-out'
          }`}
          style={{
            transform: `scale(${zoom}) rotateY(${localDeltaAz}deg) rotateX(${isTopView || isSoleView ? 0 : pitch * 0.45}deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          {isTopView && angleImages?.top ? (
            <img
              key="orbit-top"
              src={angleImages.top}
              alt={`${name} top-down view`}
              draggable={false}
              className="w-full h-full object-contain transition-opacity duration-300"
              style={{
                maskImage: 'radial-gradient(ellipse 84% 80% at 50% 50%, black 58%, transparent 98%)',
                WebkitMaskImage:
                  'radial-gradient(ellipse 84% 80% at 50% 50%, black 58%, transparent 98%)',
              }}
            />
          ) : isSoleView && angleImages?.sole ? (
            <img
              key="orbit-sole"
              src={angleImages.sole}
              alt={`${name} outsole view`}
              draggable={false}
              className="w-full h-full object-contain transition-opacity duration-300"
              style={{
                maskImage: 'radial-gradient(ellipse 84% 80% at 50% 50%, black 58%, transparent 98%)',
                WebkitMaskImage:
                  'radial-gradient(ellipse 84% 80% at 50% 50%, black 58%, transparent 98%)',
              }}
            />
          ) : activeFrame ? (
            <div
              className="relative w-full h-full"
              style={{
                transform: activeFrame.mirrored ? 'scaleX(-1)' : undefined,
              }}
            >
              {activeFrame.isPrimary && hasColorChanges ? (
                <PhotoRecolorCanvas
                  src={activeFrame.src}
                  config={config}
                  defaultConfig={defaultConfig}
                  alt={`${name} ${activeFrame.label}`}
                  className="w-full h-full"
                />
              ) : (
                <img
                  src={activeFrame.src}
                  alt={`${name} ${activeFrame.label}`}
                  draggable={false}
                  className="w-full h-full object-contain transition-opacity duration-300"
                  style={{
                    maskImage:
                      'radial-gradient(ellipse 86% 80% at 50% 50%, black 58%, transparent 98%)',
                    WebkitMaskImage:
                      'radial-gradient(ellipse 86% 80% at 50% 50%, black 58%, transparent 98%)',
                  }}
                />
              )}
            </div>
          ) : null}

          {/* Dynamic Glossy Studio Light Sweep */}
          <div
            className="pointer-events-none absolute inset-0 rounded-full opacity-20 mix-blend-screen transition-all duration-150"
            style={{
              background: `radial-gradient(circle at ${sheenPercent}% 35%, rgba(255,255,255,0.45), transparent 52%)`,
            }}
          />

          {/* Interactive Callout Tags on Primary Angle */}
          {showCallouts && activeFrame?.isPrimary && !activeFrame.mirrored && !isTopView && !isSoleView && (
            <>
              <button
                type="button"
                onClick={() => onSelectPart?.('upper')}
                className={`absolute top-[19%] left-[25%] ${calloutBtn('upper')}`}
              >
                01 // UPPER
              </button>
              <button
                type="button"
                onClick={() => onSelectPart?.('laces')}
                className={`absolute top-[37%] left-[8%] ${calloutBtn('laces')}`}
              >
                02 // LACES
              </button>
              <button
                type="button"
                onClick={() => onSelectPart?.('sidePanel')}
                className={`absolute top-[52%] left-[12%] ${calloutBtn('sidePanel')}`}
              >
                03 // SIDE PANEL
              </button>
              <button
                type="button"
                onClick={() => onSelectPart?.('heel')}
                className={`absolute top-[22%] right-[6%] ${calloutBtn('heel')}`}
              >
                04 // HEEL
              </button>
              <button
                type="button"
                onClick={() => onSelectPart?.('sole')}
                className={`absolute bottom-[18%] right-[12%] ${calloutBtn('sole')}`}
              >
                05 // SOLE
              </button>
            </>
          )}
        </div>
      </div>

      {/* Bottom 360° Scrub Slider & Angle Snap Pills */}
      <div className="relative z-20 px-4 pb-3 pt-2 flex flex-col gap-2 bg-gradient-to-t from-black/80 to-transparent">
        <div className="flex items-center gap-3">
          <span className="font-sans text-[10px] text-zinc-400 w-10">0°</span>
          <input
            type="range"
            min={0}
            max={359}
            value={Math.round(azimuth)}
            onChange={(e) => {
              setAutoSpin(false);
              setPitch(0);
              setAzimuth(Number(e.target.value));
            }}
            aria-label="360 degree orbit rotation"
            className="flex-1 accent-[#FF5500] h-1 bg-white/15 rounded-full cursor-pointer"
          />
          <span className="font-sans text-[10px] text-zinc-400 w-10 text-right">360°</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {frames.map((f) => {
              const selected = !isTopView && !isSoleView && activeFrame?.azimuth === f.azimuth;
              return (
                <button
                  key={`${f.label}-${f.azimuth}`}
                  type="button"
                  onClick={() => snapTo(f.azimuth, 0)}
                  className={`px-2.5 py-1 rounded-lg font-sans text-[10px] border transition-colors ${
                    selected
                      ? 'bg-[#FF5500] text-black border-[#FF5500] font-medium'
                      : 'bg-white/5 text-zinc-300 border-white/10 hover:border-white/30'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
            {angleImages?.top && (
              <button
                type="button"
                onClick={() => snapTo(azimuth, 32)}
                className={`px-2.5 py-1 rounded-lg font-sans text-[10px] border transition-colors ${
                  isTopView
                    ? 'bg-[#FF5500] text-black border-[#FF5500] font-medium'
                    : 'bg-white/5 text-zinc-300 border-white/10 hover:border-white/30'
                }`}
              >
                TOP
              </button>
            )}
            {angleImages?.sole && (
              <button
                type="button"
                onClick={() => snapTo(azimuth, -32)}
                className={`px-2.5 py-1 rounded-lg font-sans text-[10px] border transition-colors ${
                  isSoleView
                    ? 'bg-[#FF5500] text-black border-[#FF5500] font-medium'
                    : 'bg-white/5 text-zinc-300 border-white/10 hover:border-white/30'
                }`}
              >
                SOLE
              </button>
            )}
          </div>
          <span className="font-sans text-[9px] text-zinc-500 uppercase tracking-wider">
            REALISTIC 360° PHOTO ORBIT • DRAG TO SPIN
          </span>
        </div>
      </div>
    </div>
  );
};
