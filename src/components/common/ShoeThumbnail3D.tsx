import React, { useEffect, useState } from 'react';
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
 * Renders a cached studio snapshot directly from aerox-shoe.glb matching the exact
 * colorway & material — keeping every card, cart item, wishlist item, and search
 * result 100% consistent with the Hero and interactive 360° viewer.
 */
export const ShoeThumbnail3D: React.FC<ShoeThumbnail3DProps> = ({
  config,
  angle = 'card',
  className = 'w-full h-48',
}) => {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  const key = `${angle}|${config.upper}|${config.sole}|${config.laces}|${config.logo}|${config.heel}|${config.sidePanel}|${config.material}`;

  useEffect(() => {
    let active = true;
    renderGlbSnapshot(config, angle)
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        // Leave shimmer placeholder if WebGL is unavailable
      });
    return () => {
      active = false;
    };
  }, [key]);

  return (
    <div
      className={`relative ${className} overflow-hidden rounded-xl flex items-center justify-center bg-gradient-to-b from-[#121218] to-[#08080B]`}
    >
      {/* Subtle colorway rim glow behind the 3D sneaker render */}
      <div
        className="pointer-events-none absolute w-[70%] h-[55%] rounded-full blur-2xl opacity-25 transition-colors duration-300"
        style={{ backgroundColor: config.sole }}
      />

      {dataUrl ? (
        <img
          src={dataUrl}
          alt="AEROX LAB 3D sneaker"
          draggable={false}
          className="relative z-10 w-full h-full object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.85)] transition-transform duration-500 group-hover:scale-105 group-hover:-rotate-1"
        />
      ) : (
        <div className="relative z-10 w-8 h-8 rounded-full border-2 border-[#FF5500]/30 border-t-[#FF5500] animate-spin" />
      )}
    </div>
  );
};
