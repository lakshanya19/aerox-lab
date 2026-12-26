import React, { useEffect, useRef, useState } from 'react';
import { Box, Camera, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { ShoeColorConfig, ShoeSilhouette } from '../../types';
import { CameraAngle } from './SneakerCanvas';
import { PhotoRecolorCanvas } from './PhotoRecolorCanvas';
import { OrbitAngleImages } from './RealisticOrbitViewer';
import { RealGLBSneakerCanvas } from './RealGLBSneakerCanvas';

export type AngleImages = OrbitAngleImages;

interface RealisticShoeStageProps {
  image?: string;
  angleImages?: AngleImages;
  name: string;
  config: ShoeColorConfig;
  defaultConfig?: ShoeColorConfig;
  silhouette?: ShoeSilhouette;
  accentColor?: string;
  mouseParallax?: boolean;
  autoFloat?: boolean;
  showControls?: boolean;
  showCallouts?: boolean;
  activePart?: string | null;
  onSelectPart?: (part: string) => void;
  angle?: CameraAngle;
  onAngleChange?: (angle: CameraAngle) => void;
  className?: string;
  enableRecolor?: boolean;
  fullBleed?: boolean;
}

const ANGLE_TRANSFORMS: Record<CameraAngle, { rx: number; ry: number; s: number }> = {
  hero: { rx: 0, ry: 0, s: 1 },
  side: { rx: 0, ry: -10, s: 1.05 },
  top: { rx: 18, ry: 0, s: 0.96 },
  heel: { rx: 4, ry: 22, s: 1.02 },
  sole: { rx: -20, ry: -6, s: 1.03 },
};

export const RealisticShoeStage: React.FC<RealisticShoeStageProps> = ({
  image,
  angleImages,
  name,
  config,
  defaultConfig,
  silhouette = 'runner',
  accentColor = '#FF5500',
  mouseParallax = false,
  autoFloat = true,
  showControls = true,
  showCallouts = false,
  activePart = null,
  onSelectPart,
  angle = 'hero',
  onAngleChange,
  className = 'w-full h-full',
  enableRecolor = true,
  fullBleed = false,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  // Default directly to the real scanned 360° hyper-realistic PBR GLB sneaker!
  const [mode, setMode] = useState<'photo' | '3d'>('3d');
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [zoom, setZoom] = useState(1);
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, rx: 0, ry: 0 });

  // Active photo for the selected viewing angle (uses dedicated studio shot if available!)
  const hasDedicatedAngleImage = Boolean(
    angle === 'hero' ? image : angleImages?.[angle as keyof OrbitAngleImages]
  );
  const activeImage =
    (angle === 'hero' ? image : angleImages?.[angle as keyof OrbitAngleImages]) || image;

  useEffect(() => {
    // Reset manual drag tilt when switching angles so preset view feels crisp
    setTilt({ rx: 0, ry: 0 });
  }, [angle]);

  useEffect(() => {
    if (!mouseParallax || mode !== 'photo') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const handleMove = (e: MouseEvent) => {
      if (dragging) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setTilt({ rx: -ny * 5, ry: nx * 8 });
    };

    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, [mouseParallax, mode, dragging]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (mode !== 'photo') return;
    if ((e.target as HTMLElement).closest('button')) return;
    setDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, rx: tilt.rx, ry: tilt.ry };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging || mode !== 'photo') return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    setTilt({
      rx: Math.max(-28, Math.min(28, dragStart.current.rx - dy * 0.2)),
      ry: Math.max(-42, Math.min(42, dragStart.current.ry + dx * 0.28)),
    });
  };

  const onPointerUp = () => setDragging(false);

  const onWheel = (e: React.WheelEvent) => {
    if (mode !== 'photo' || !showControls) return;
    e.preventDefault();
    setZoom((z) => {
      const next = z - e.deltaY * 0.0012;
      return Math.max(0.75, Math.min(2.1, +next.toFixed(2)));
    });
  };

  if (mode === '3d') {
    return (
      <div className={`relative ${className}`}>
        <RealGLBSneakerCanvas
          config={config}
          accentColor={accentColor}
          angle={angle}
          onAngleChange={(a) => {
            if (a !== 'front') onAngleChange?.(a);
          }}
          autoRotateDefault={autoFloat}
          showControls={showControls}
          showCallouts={showCallouts}
          activePart={activePart}
          onSelectPart={onSelectPart}
          transparentBg={fullBleed}
        />
        {showControls && image && (
          <button
            type="button"
            onClick={() => setMode('photo')}
            className="absolute top-4 right-4 z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass-panel-bright text-[11px] font-mono text-white hover:border-[#FF5500]"
          >
            <Camera className="w-3.5 h-3.5 text-[#FF5500]" />
            <span>STUDIO PHOTO</span>
          </button>
        )}
      </div>
    );
  }

  // Only apply simulated angle rotation if no dedicated photograph exists for that angle
  const anglePreset = hasDedicatedAngleImage && angle !== 'hero'
    ? { rx: 0, ry: 0, s: 1 }
    : ANGLE_TRANSFORMS[angle];

  const finalRx = anglePreset.rx + tilt.rx;
  const finalRy = anglePreset.ry + tilt.ry;
  const finalScale = +(anglePreset.s * zoom).toFixed(3);

  const calloutBtn = (part: string) =>
    `px-2.5 py-1 rounded text-[10px] font-mono tracking-wider uppercase whitespace-nowrap border backdrop-blur-md transition-all cursor-pointer ${
      activePart === part
        ? 'bg-[#FF5500] text-black border-[#FF5500] font-bold shadow-[0_0_18px_rgba(255,85,0,0.75)] scale-105'
        : 'bg-black/75 text-zinc-100 border-white/25 hover:border-[#FF5500]'
    }`;

  return (
    <div
      ref={stageRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
      onWheel={onWheel}
      style={{ perspective: '1200px' }}
      className={`relative select-none overflow-hidden flex items-center justify-center ${
        dragging ? 'cursor-grabbing' : 'cursor-grab'
      } ${className}`}
    >
      {/* Subtle Orbit Ring Graphic (matches AEROX reference screenshot) */}
      {!fullBleed && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="w-[460px] h-[460px] sm:w-[540px] sm:h-[540px] rounded-full border border-white/[0.06]" />
          <div className="absolute w-[340px] h-[340px] sm:w-[400px] sm:h-[400px] rounded-full border border-dashed border-white/[0.05]" />
        </div>
      )}

      {/* Dynamic Studio Rim Glow that updates to match chosen sole/accent color */}
      <div
        className="pointer-events-none absolute w-[68%] h-[58%] rounded-full blur-[120px] opacity-30 transition-colors duration-500"
        style={{ backgroundColor: accentColor }}
      />

      {/* Single Unified Top HUD Controls (Zoom + Reset + 3D Orbit) */}
      {showControls && (
        <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between pointer-events-none">
          <div className="flex items-center gap-1.5 pointer-events-auto">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.1, +(z + 0.18).toFixed(2)))}
              className="p-2 rounded-lg glass-panel text-zinc-200 hover:text-white hover:border-[#FF5500]"
              aria-label="Zoom in"
              title="Zoom In (+)"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.18).toFixed(2)))}
              className="p-2 rounded-lg glass-panel text-zinc-200 hover:text-white hover:border-[#FF5500]"
              aria-label="Zoom out"
              title="Zoom Out (-)"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="px-2.5 py-1.5 rounded-lg glass-panel font-mono text-[10px] text-zinc-300">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setTilt({ rx: 0, ry: 0 });
                onAngleChange?.('hero');
              }}
              className="p-2 rounded-lg glass-panel text-zinc-300 hover:text-white"
              aria-label="Reset view"
              title="Reset Zoom & Angle"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2 pointer-events-auto">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg glass-panel font-mono text-[10px] text-zinc-300 uppercase">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: config.sole }} />
              {config.material.replace('-', ' ')}
            </span>
            <button
              type="button"
              onClick={() => setMode('3d')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass-panel-bright text-[11px] font-mono text-zinc-100 hover:border-[#B6FF00]"
            >
              <Box className="w-3.5 h-3.5 text-[#B6FF00]" />
              <span>3D ORBIT</span>
            </button>
          </div>
        </div>
      )}

      {/* OUTER wrapper handles gentle floating animation so it NEVER overrides zoom/tilt/angle transforms! */}
      <div
        className={`relative w-full h-full flex items-center justify-center ${
          autoFloat && !dragging ? 'animate-[floatSlow_5s_ease-in-out_infinite]' : ''
        }`}
      >
        {/* INNER wrapper applies zoom, drag-tilt, and camera angle preset */}
        <div
          className={`relative ${fullBleed ? 'w-full h-full' : 'w-[92%] max-w-[700px]'} transition-transform ${
            dragging ? 'duration-0' : 'duration-300 ease-out'
          }`}
          style={{
            transform: `rotateX(${finalRx}deg) rotateY(${finalRy}deg) scale(${finalScale})`,
            transformStyle: 'preserve-3d',
          }}
        >
          {activeImage ? (
            enableRecolor && (angle === 'hero' || angle === 'side') ? (
              <PhotoRecolorCanvas
                src={activeImage}
                config={config}
                defaultConfig={defaultConfig}
                alt={name}
                className={fullBleed ? 'w-full h-full' : 'w-full aspect-[4/3]'}
              />
            ) : (
              <img
                src={activeImage}
                alt={`${name} ${angle} view`}
                draggable={false}
                className="w-full h-full max-h-[480px] object-contain mx-auto transition-all duration-300"
                style={{
                  maskImage:
                    'radial-gradient(ellipse 84% 80% at 50% 50%, black 58%, transparent 98%)',
                  WebkitMaskImage:
                    'radial-gradient(ellipse 84% 80% at 50% 50%, black 58%, transparent 98%)',
                }}
              />
            )
          ) : (
            <div className="h-72 flex items-center justify-center">
              <span className="font-mono text-xs text-zinc-400">NO STUDIO PHOTO UPLOADED</span>
            </div>
          )}

          {/* Interactive Callouts with leader lines — positioned precisely onto the NX-700 shoe */}
          {showCallouts && (angle === 'hero' || angle === 'side') && (
            <>
              <button
                type="button"
                onClick={() => onSelectPart?.('upper')}
                className={`absolute top-[19%] left-[25%] flex items-center gap-2 ${calloutBtn('upper')}`}
              >
                <span>01 // UPPER</span>
                <span className="hidden sm:inline-block w-8 h-px bg-white/40 border-t border-dashed border-white/60" />
              </button>

              <button
                type="button"
                onClick={() => onSelectPart?.('laces')}
                className={`absolute top-[37%] left-[8%] flex items-center gap-2 ${calloutBtn('laces')}`}
              >
                <span>02 // LACES</span>
                <span className="hidden sm:inline-block w-10 h-px border-t border-dashed border-white/50" />
              </button>

              <button
                type="button"
                onClick={() => onSelectPart?.('sidePanel')}
                className={`absolute top-[52%] left-[12%] flex items-center gap-2 ${calloutBtn('sidePanel')}`}
              >
                <span>03 // SIDE PANEL</span>
                <span className="hidden sm:inline-block w-12 h-px border-t border-dashed border-white/50" />
              </button>

              <button
                type="button"
                onClick={() => onSelectPart?.('heel')}
                className={`absolute top-[22%] right-[6%] flex items-center gap-2 ${calloutBtn('heel')}`}
              >
                <span className="hidden sm:inline-block w-8 h-px border-t border-dashed border-white/50" />
                <span>04 // HEEL</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectPart?.('sole')}
                className={`absolute bottom-[18%] right-[12%] flex items-center gap-2 ${calloutBtn('sole')}`}
              >
                <span className="hidden sm:inline-block w-8 h-px border-t border-dashed border-white/50" />
                <span>05 // SOLE</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Subtle Bottom Hint */}
      {showControls && (
        <div className="pointer-events-none absolute bottom-3 right-4 font-mono text-[10px] text-zinc-500 tracking-wider uppercase">
          DRAG TO TILT • SCROLL TO ZOOM
        </div>
      )}
    </div>
  );
};
