import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { ShoeColorConfig, ShoeSilhouette } from '../../types';
import { CameraAngle } from './SneakerCanvas';
import { PhotoRecolorCanvas } from './PhotoRecolorCanvas';
import { OrbitAngleImages } from './RealisticOrbitViewer';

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

const ANGLE_TILT: Record<CameraAngle, { rx: number; ry: number; s: number }> = {
  hero: { rx: 0, ry: 0, s: 1 },
  side: { rx: 0, ry: -6, s: 1.04 },
  top: { rx: 14, ry: 0, s: 0.98 },
  heel: { rx: 3, ry: 16, s: 1.02 },
  sole: { rx: -14, ry: -4, s: 1.02 },
};

/**
 * Monochrome studio sneaker stage: leaves product images completely untouched,
 * with clean outline controls, square buttons, zoom, reset, and drag tilt.
 */
export const RealisticShoeStage: React.FC<RealisticShoeStageProps> = ({
  image,
  angleImages,
  name,
  config,
  defaultConfig,
  mouseParallax = false,
  showControls = true,
  showCallouts = false,
  activePart = null,
  onSelectPart,
  angle = 'hero',
  onAngleChange,
  className = 'w-full h-full',
  enableRecolor = true,
}) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [zoom, setZoom] = useState(1);
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, rx: 0, ry: 0 });

  const hasDedicatedAngle = Boolean(
    angle === 'hero' ? image : angleImages?.[angle as keyof OrbitAngleImages]
  );
  const toPng = (s?: string) =>
    s?.replace(
      /^(\/images\/shoes\/(?:nx-700|vx-9|kinetix-hi|zero-g|obsidian-x|stratos-gt|nx-700-top|nx-700-heel|nx-700-sole))\.jpg$/i,
      '$1.png'
    );
  const rawActiveImage =
    (angle === 'hero' ? image : angleImages?.[angle as keyof OrbitAngleImages]) ||
    image ||
    '/images/shoes/nx-700.png';
  const activeImage = toPng(rawActiveImage) || '/images/shoes/nx-700.png';

  useEffect(() => {
    setTilt({ rx: 0, ry: 0 });
  }, [angle]);

  useEffect(() => {
    if (!mouseParallax) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const onMove = (e: MouseEvent) => {
      if (dragging) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setTilt({ rx: -ny * 5, ry: nx * 8 });
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, [mouseParallax, dragging]);

  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    setDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, rx: tilt.rx, ry: tilt.ry };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    setTilt({
      rx: Math.max(-22, Math.min(22, dragStart.current.rx - dy * 0.16)),
      ry: Math.max(-30, Math.min(30, dragStart.current.ry + dx * 0.22)),
    });
  };

  const onPointerUp = () => setDragging(false);

  const onWheel = (e: React.WheelEvent) => {
    if (!showControls) return;
    e.preventDefault();
    setZoom((z) => Math.max(0.8, Math.min(2.0, +(z - e.deltaY * 0.0012).toFixed(2))));
  };

  const isModified =
    Boolean(defaultConfig) &&
    (config.upper.toLowerCase() !== defaultConfig!.upper.toLowerCase() ||
      config.sole.toLowerCase() !== defaultConfig!.sole.toLowerCase() ||
      config.laces.toLowerCase() !== defaultConfig!.laces.toLowerCase() ||
      config.heel.toLowerCase() !== defaultConfig!.heel.toLowerCase() ||
      config.sidePanel.toLowerCase() !== defaultConfig!.sidePanel.toLowerCase() ||
      config.material !== defaultConfig!.material);

  const preset = hasDedicatedAngle && angle !== 'hero' ? { rx: 0, ry: 0, s: 1 } : ANGLE_TILT[angle];
  const finalRx = preset.rx + tilt.rx;
  const finalRy = preset.ry + tilt.ry;
  const finalScale = +(preset.s * zoom).toFixed(3);

  const calloutBtn = (part: string) =>
    `rounded-none px-2.5 py-1 text-[10px] font-sans tracking-wider uppercase whitespace-nowrap border transition-colors cursor-pointer ${
      activePart === part
        ? 'bg-[#FFFFFF] text-[#040B16] border-[#F0D58A] font-medium'
        : 'bg-[#0B1525]/90 text-[#F8FAFC] border-[#F0D58A]/35 hover:border-[#F0D58A]'
    }`;

  return (
    <div
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
      onWheel={onWheel}
      style={{ perspective: '1200px' }}
      className={`relative select-none flex items-center justify-center bg-transparent ${
        dragging ? 'cursor-grabbing' : 'cursor-grab'
      } ${className}`}
    >
      {/* Top Controls (Zoom + Reset) */}
      {showControls && (
        <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between pointer-events-none">
          <div className="flex items-center gap-1.5 pointer-events-auto">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.0, +(z + 0.16).toFixed(2)))}
              className="rounded-none p-2 bg-[#0B1525]/90 border border-[#F0D58A]/30 text-[#F8FAFC] hover:border-[#F0D58A]"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.8, +(z - 0.16).toFixed(2)))}
              className="rounded-none p-2 bg-[#0B1525]/90 border border-[#F0D58A]/30 text-[#F8FAFC] hover:border-[#F0D58A]"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="px-2.5 py-1.5 bg-[#0B1525]/90 border border-[#F0D58A]/30 font-sans text-[10px] text-[#F0D58A]">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setTilt({ rx: 0, ry: 0 });
                onAngleChange?.('hero');
              }}
              className="rounded-none p-2 bg-[#0B1525]/90 border border-[#F0D58A]/30 text-[#F8FAFC] hover:border-[#F0D58A]"
              aria-label="Reset view"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <span className="hidden sm:inline-block px-3 py-1.5 bg-[#0B1525]/90 border border-[#F0D58A]/30 font-sans text-[10px] text-[#CBD5E1] uppercase">
            {config.material.replace('-', ' ')} • {angle.toUpperCase()}
          </span>
        </div>
      )}

      <div
        className={`relative w-[94%] max-w-[720px] flex flex-col items-center justify-end pb-5 transition-transform ${
          dragging ? 'duration-0' : 'duration-300 ease-out'
        }`}
        style={{
          transform: `rotateX(${finalRx}deg) rotateY(${finalRy}deg) scale(${finalScale})`,
          transformStyle: 'preserve-3d',
        }}
      >
        {enableRecolor && isModified && (angle === 'hero' || angle === 'side') ? (
          <PhotoRecolorCanvas
            src={activeImage}
            config={config}
            defaultConfig={defaultConfig}
            alt={name}
            className="w-full aspect-[4/3] relative z-10"
          />
        ) : (
          <img
            src={activeImage}
            alt={`${name} ${angle} view`}
            draggable={false}
            className="relative z-10 max-w-full max-h-[380px] sm:max-h-[440px] w-auto h-auto object-contain mx-auto"
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 w-[62%] h-[18px]"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(11,11,11,0.20) 0%, rgba(11,11,11,0.07) 45%, rgba(11,11,11,0) 75%)',
          }}
        />

        {showCallouts && (angle === 'hero' || angle === 'side') && (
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

      {showControls && (
        <div className="pointer-events-none absolute bottom-3 right-4 font-sans text-[10px] text-[#CBD5E1] tracking-wider uppercase">
          Drag to tilt • Scroll to zoom
        </div>
      )}
    </div>
  );
};
