import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { ShoeColorConfig, ShoeSilhouette } from '../../types';
import { SneakerModel } from './SneakerModel';

export type CameraAngle = 'hero' | 'side' | 'top' | 'heel' | 'sole';

const ANGLE_POSITIONS: Record<CameraAngle, [number, number, number]> = {
  hero: [2.8, 1.35, 3.2],
  side: [0.2, 0.45, 3.9],
  top: [0.1, 3.8, 0.8],
  heel: [-3.6, 0.8, 0.6],
  sole: [0.5, -2.8, 2.2],
};

interface CameraRigProps {
  angle: CameraAngle;
  mouseParallax?: boolean;
  zoomOffset?: number;
}

const CameraRig: React.FC<CameraRigProps> = ({ angle, mouseParallax = false, zoomOffset = 0 }) => {
  const { camera } = useThree();
  const targetVec = useRef(new THREE.Vector3(...ANGLE_POSITIONS[angle]));
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const base = ANGLE_POSITIONS[angle];
    const dir = new THREE.Vector3(...base).normalize();
    const dist = new THREE.Vector3(...base).length() + zoomOffset;
    targetVec.current.copy(dir.multiplyScalar(Math.max(2.2, Math.min(6.0, dist))));
  }, [angle, zoomOffset]);

  useEffect(() => {
    if (!mouseParallax) return;
    const onMove = (e: MouseEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, [mouseParallax]);

  useFrame((_, delta) => {
    if (mouseParallax) {
      const desired = new THREE.Vector3(
        targetVec.current.x + pointerRef.current.x * 0.9,
        targetVec.current.y - pointerRef.current.y * 0.45,
        targetVec.current.z
      );
      camera.position.lerp(desired, Math.min(1, delta * 3.5));
      camera.lookAt(0, 0.05, 0);
    } else if (angle !== 'hero') {
      camera.position.lerp(targetVec.current, Math.min(1, delta * 4.5));
      camera.lookAt(0, 0.05, 0);
    }
  });

  return null;
};

interface SneakerCanvasProps {
  config: ShoeColorConfig;
  silhouette?: ShoeSilhouette;
  angle?: CameraAngle;
  autoRotate?: boolean;
  orbitEnabled?: boolean;
  mouseParallax?: boolean;
  showCallouts?: boolean;
  activePart?: string | null;
  onSelectPart?: (part: string) => void;
  zoomOffset?: number;
  className?: string;
  fallbackImage?: string;
  accentColor?: string;
}

export const SneakerCanvas: React.FC<SneakerCanvasProps> = ({
  config,
  silhouette = 'runner',
  angle = 'hero',
  autoRotate = false,
  orbitEnabled = true,
  mouseParallax = false,
  showCallouts = false,
  activePart = null,
  onSelectPart,
  zoomOffset = 0,
  className = 'w-full h-full',
  fallbackImage,
  accentColor = '#FF5500',
}) => {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  if (webglError) {
    return (
      <div className={`${className} flex flex-col items-center justify-center bg-zinc-950/80 rounded-2xl border border-white/10 p-6`}>
        {fallbackImage ? (
          <img src={fallbackImage} alt="Sneaker preview" className="max-h-64 object-contain" />
        ) : (
          <div className="text-center">
            <p className="font-mono text-xs text-[#FF5500] uppercase tracking-widest mb-2">3D Studio Fallback</p>
            <p className="text-zinc-400 text-sm">WebGL context unavailable on this device.</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3">
            <div className="w-10 h-10 rounded-full border-2 border-[#FF5500]/30 border-t-[#FF5500] animate-spin" />
            <span className="font-mono text-[11px] uppercase tracking-widest text-zinc-400">
              Initializing 3D Lab...
            </span>
          </div>
        }
      >
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: ANGLE_POSITIONS[angle], fov: 38 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', () => setWebglError(true));
          }}
        >
          <ambientLight intensity={0.45} />
          <spotLight
            position={[5, 7, 5]}
            angle={0.45}
            penumbra={0.8}
            intensity={2.4}
            castShadow
            shadow-mapSize={[1024, 1024]}
          />
          <pointLight position={[-4, 3, -3]} intensity={1.3} color={accentColor} />
          <pointLight position={[3, -2, -4]} intensity={0.8} color="#94a3b8" />

          <Environment preset="city" />

          <SneakerModel
            config={config}
            silhouette={silhouette}
            autoRotate={autoRotate && !reducedMotion}
            floatIntensity={reducedMotion ? 0 : 0.06}
            showCallouts={showCallouts}
            activePart={activePart}
            onSelectPart={onSelectPart}
          />

          <ContactShadows
            position={[0, -0.58, 0]}
            opacity={0.65}
            scale={7}
            blur={2.2}
            far={2.5}
          />

          <CameraRig angle={angle} mouseParallax={mouseParallax && !reducedMotion} zoomOffset={zoomOffset} />

          {orbitEnabled && !mouseParallax && (
            <OrbitControls
              enablePan={false}
              enableZoom={true}
              minDistance={2.3}
              maxDistance={6.2}
              minPolarAngle={0.2}
              maxPolarAngle={Math.PI - 0.25}
            />
          )}
        </Canvas>
      </Suspense>
    </div>
  );
};
