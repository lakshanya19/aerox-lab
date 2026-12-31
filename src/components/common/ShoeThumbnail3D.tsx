import React from 'react';
import { ShoeColorConfig, ShoeSilhouette } from '../../types';

interface ShoeThumbnail3DProps {
  config: ShoeColorConfig;
  silhouette?: ShoeSilhouette;
  fallbackImage?: string;
  angle?: 'card' | 'side' | 'top' | 'heel' | 'sole';
  className?: string;
  contactShadow?: boolean;
}

const toPngCutout = (src: string) =>
  src.replace(/^(\/images\/shoes\/(?:nx-700|vx-9|kinetix-hi|zero-g|obsidian-x|stratos-gt|nx-700-top|nx-700-heel|nx-700-sole|roll-neck))\.jpg$/i, '$1.png');

/**
 * Displays transparent product cut-outs directly on the page background —
 * no box, background, border, or rounded corners — with a soft contact shadow.
 */
export const ShoeThumbnail3D: React.FC<ShoeThumbnail3DProps> = ({
  fallbackImage,
  className = 'w-full h-48',
  contactShadow = true,
}) => {
  const src = toPngCutout(fallbackImage || '/images/shoes/nx-700.png');

  return (
    <div className={`relative ${className} flex flex-col items-center justify-end pb-2`}>
      <img
        src={src}
        alt="AEROX LAB sneaker"
        loading="lazy"
        draggable={false}
        className="relative z-10 max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-500 group-hover:scale-105"
      />
      {contactShadow && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 w-[68%] h-[10px]"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(11,11,11,0.18) 0%, rgba(11,11,11,0.06) 45%, rgba(11,11,11,0) 75%)',
          }}
        />
      )}
    </div>
  );
};
