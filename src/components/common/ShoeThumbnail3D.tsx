import React, { useEffect, useRef, useState } from 'react';
import { ShoeColorConfig, ShoeSilhouette } from '../../types';
import { renderGlbSnapshot } from '../../lib/glbSnapshotter';

interface ShoeThumbnail3DProps {
  config: ShoeColorConfig;
  silhouette?: ShoeSilhouette;
  fallbackImage?: string;
  angle?: 'card' | 'side' | 'top' | 'heel' | 'sole';
  className?: string;
}

/**
 * Lazy-renders a cached studio snapshot directly from the 1 MB aerox-shoe.glb
 * only when scrolled near the viewport — keeps initial Hero load instantaneous.
 */
export const ShoeThumbnail3D: React.FC<ShoeThumbnail3DProps> = ({
  config,
  angle = 'card',
  className = 'w-full h-48',
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  const key = `${angle}|${config.upper}|${config.sole}|${config.laces}|${config.logo}|${config.heel}|${config.sidePanel}|${config.material}`;

  useEffect(() => {
    const el = hostRef.current;
    if (!el || visible) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '250px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    let active = true;
    renderGlbSnapshot(config, angle)
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        // Leave clean shimmer placeholder if WebGL is unavailable
      });
    return () => {
      active = false;
    };
  }, [visible, key]);

  return (
    <div
      ref={hostRef}
      className={`relative ${className} overflow-hidden rounded-xl flex items-center justify-center bg-gradient-to-b from-[#121218] to-[#08080B]`}
    >
      <div
        className="pointer-events-none absolute w-[70%] h-[55%] rounded-full blur-2xl opacity-25 transition-colors duration-300"
        style={{ backgroundColor: config.sole }}
      />

      {dataUrl ? (
        <img
          src={dataUrl}
          alt="AEROX LAB 3D sneaker"
          loading="lazy"
          draggable={false}
          className="relative z-10 w-full h-full object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.85)] transition-transform duration-500 group-hover:scale-105 group-hover:-rotate-1"
        />
      ) : (
        <div className="relative z-10 w-6 h-6 rounded-full border-2 border-white/15 border-t-[#FF5500] animate-spin" />
      )}
    </div>
  );
};
