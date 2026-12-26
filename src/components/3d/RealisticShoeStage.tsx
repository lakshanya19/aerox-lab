import React from 'react';
import { ShoeColorConfig, ShoeSilhouette } from '../../types';
import { CameraAngle } from './SneakerCanvas';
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

/**
 * Unified 360° hyper-realistic PBR sneaker stage used across the Showroom,
 * Limited Drop, Product Detail Pages, and Customizer Studio.
 */
export const RealisticShoeStage: React.FC<RealisticShoeStageProps> = ({
  config,
  accentColor = '#FF5500',
  autoFloat = true,
  showControls = true,
  showCallouts = false,
  activePart = null,
  onSelectPart,
  angle = 'hero',
  onAngleChange,
  className = 'w-full h-full',
  fullBleed = false,
}) => {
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
    </div>
  );
};
