import React from 'react';
import { ShoeColorConfig, ShoeSilhouette } from '../../types';

interface ShoeThumbnail3DProps {
  config: ShoeColorConfig;
  silhouette?: ShoeSilhouette;
  fallbackImage?: string;
  angle?: 'card' | 'side' | 'top' | 'heel' | 'sole';
  className?: string;
}

/**
 * Displays real, photorealistic retail sneaker photography blended seamlessly
 * into the dark studio surface — zero plastic CG rendering, instant load.
 */
export const ShoeThumbnail3D: React.FC<ShoeThumbnail3DProps> = ({
  config,
  fallbackImage,
  className = 'w-full h-48',
}) => {
  const src = fallbackImage || '/images/shoes/nx-700.jpg';

  return (
    <div
      className={`relative ${className} overflow-hidden rounded-xl flex items-center justify-center bg-[#09090C]`}
    >
      {/* Subtle colorway rim glow */}
      <div
        className="pointer-events-none absolute w-[68%] h-[50%] rounded-full blur-2xl opacity-20"
        style={{ backgroundColor: config.sole }}
      />

      <img
        src={src}
        alt="AEROX LAB authentic sneaker"
        loading="lazy"
        draggable={false}
        className="relative z-10 w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
      />
      <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-[#0D0D12]/80 via-transparent to-[#0D0D12]/20" />
    </div>
  );
};
