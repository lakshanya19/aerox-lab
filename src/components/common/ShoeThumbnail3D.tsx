import React from 'react';
import { ShoeColorConfig, ShoeSilhouette } from '../../types';

interface ShoeThumbnail3DProps {
  config: ShoeColorConfig;
  silhouette?: ShoeSilhouette;
  fallbackImage?: string;
  className?: string;
}

/**
 * Renders photorealistic studio sneaker photography when available,
 * with a clean studio fallback if a custom product has no uploaded image yet.
 */
export const ShoeThumbnail3D: React.FC<ShoeThumbnail3DProps> = ({
  fallbackImage,
  className = 'w-full h-48',
}) => {
  if (fallbackImage) {
    return (
      <div className={`relative ${className} overflow-hidden rounded-xl bg-[#0D0D12]`}>
        <img
          src={fallbackImage}
          alt="AEROX LAB sneaker"
          className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0D12]/80 via-transparent to-[#0D0D12]/25" />
      </div>
    );
  }

  return (
    <div
      className={`${className} rounded-xl bg-gradient-to-br from-[#14141A] to-[#09090C] border border-white/5 flex items-center justify-center`}
    >
      <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
        3D STUDIO ASSET
      </span>
    </div>
  );
};
