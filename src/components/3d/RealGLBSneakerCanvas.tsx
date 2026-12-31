import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Html,
  Lightformer,
  OrbitControls,
  useGLTF,
} from '@react-three/drei';
import * as THREE from 'three';
import { Pause, Play, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { ShoeColorConfig } from '../../types';
import { CameraAngle } from './SneakerCanvas';
import { getMaterialTuning, recolorGlbTexture, TextureSource } from '../../lib/glbTexture';

const GLB_URL = '/models/aerox-shoe.glb';

useGLTF.preload(GLB_URL);

const ANGLE_CAMERA_POS: Record<CameraAngle | 'front', [number, number, number]> = {
  hero: [2.05, 0.85, 2.45],
  side: [0.05, 0.25, 3.3],
  front: [3.3, 0.55, 0.15],
  top: [0.05, 3.4, 0.75],
  heel: [-3.3, 0.65, 0.15],
  sole: [0.15, -3.15, 1.0],
};

interface GLBShoeMeshProps {
  config: ShoeColorConfig;
  autoRotate: boolean;
  showCallouts?: boolean;
  activePart?: string | null;
  onSelectPart?: (part: string) => void;
}

const GLBShoeMesh: React.FC<GLBShoeMeshProps> = ({
  config,
  autoRotate,
  showCallouts = false,
  activePart = null,
  onSelectPart,
}) => {
  const gltf = useGLTF(GLB_URL);
  const groupRef = useRef<THREE.Group>(null);
  const srcTexRef = useRef<TextureSource | null>(null);
  const canvasTexRef = useRef<THREE.CanvasTexture | null>(null);

  // Clone scene & material once so multiple viewports stay completely independent
  const { clonedScene, shoeMaterial } = useMemo(() => {
    const clone = gltf.scene.clone(true);
    let targetMat: THREE.MeshStandardMaterial | null = null;

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const orig = mesh.material as THREE.MeshStandardMaterial;
        const cloned = orig.clone();
        mesh.material = cloned;
        targetMat = cloned;
      }
    });

    // Normalize & center the shoe around origin so bounding box is always crisp & predictable
    const box = new THREE.Box3().setFromObject(clone);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const maxAxis = Math.max(size.x, size.y, size.z) || 1;
    const normScale = 2.0 / maxAxis;
    clone.position.sub(center).multiplyScalar(normScale);
    clone.scale.setScalar(normScale);

    return { clonedScene: clone, shoeMaterial: targetMat as THREE.MeshStandardMaterial | null };
  }, [gltf.scene]);

  // Extract the base diffuse texture pixels once for zero-latency UV recoloring
  useEffect(() => {
    if (!shoeMaterial?.map?.image) return;
    const img = shoeMaterial.map.image as HTMLImageElement | ImageBitmap;
    const maxDim = 512;
    const iw = 'width' in img ? img.width : 1024;
    const ih = 'height' in img ? img.height : 1024;
    const scale = Math.min(1, maxDim / Math.max(iw, ih));
    const w = Math.round(iw * scale);
    const h = Math.round(ih * scale);

    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const ctx = off.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.drawImage(img as CanvasImageSource, 0, 0, w, h);
    srcTexRef.current = { data: ctx.getImageData(0, 0, w, h), w, h };

    // Apply initial recolor right away
    const recolored = recolorGlbTexture(srcTexRef.current, config);
    const tex = new THREE.CanvasTexture(recolored);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.flipY = false; // glTF UV convention!
    tex.needsUpdate = true;
    canvasTexRef.current?.dispose();
    canvasTexRef.current = tex;
    shoeMaterial.map = tex;
    shoeMaterial.needsUpdate = true;
  }, [shoeMaterial]);

  // Update texture & PBR material tuning whenever config changes
  useEffect(() => {
    if (!shoeMaterial || !srcTexRef.current) return;
    const recolored = recolorGlbTexture(srcTexRef.current, config);
    if (canvasTexRef.current) {
      canvasTexRef.current.image = recolored;
      canvasTexRef.current.needsUpdate = true;
    } else {
      const tex = new THREE.CanvasTexture(recolored);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.flipY = false;
      tex.needsUpdate = true;
      canvasTexRef.current = tex;
      shoeMaterial.map = tex;
    }

    const tuning = getMaterialTuning(config.material);
    shoeMaterial.roughness = tuning.roughness;
    shoeMaterial.metalness = tuning.metalness;
    shoeMaterial.envMapIntensity = tuning.envIntensity;
    shoeMaterial.needsUpdate = true;
  }, [config, shoeMaterial]);

  useEffect(() => {
    return () => {
      canvasTexRef.current?.dispose();
    };
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    if (autoRotate) {
      groupRef.current.rotation.y += delta * 0.42;
    }
    groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.4) * 0.04;
  });

  const calloutCls = (part: string) =>
    `px-2.5 py-1 rounded text-[10px] font-sans tracking-wider uppercase whitespace-nowrap border backdrop-blur-md transition-all cursor-pointer select-none ${
      activePart === part
        ? 'bg-[#FF5500] text-black border-[#FF5500] font-medium shadow-[0_0_16px_rgba(255,85,0,0.7)]'
        : 'bg-black/80 text-zinc-100 border-white/25 hover:border-[#FF5500]'
    }`;

  return (
    <group ref={groupRef} scale={1.0}>
      <primitive object={clonedScene} />

      {showCallouts && (
        <>
          <Html position={[0.22, 0.28, 0.36]} center distanceFactor={4.2}>
            <button onClick={() => onSelectPart?.('upper')} className={calloutCls('upper')}>
              01 // UPPER
            </button>
          </Html>
          <Html position={[0.18, 0.42, 0.06]} center distanceFactor={4.2}>
            <button onClick={() => onSelectPart?.('laces')} className={calloutCls('laces')}>
              02 // LACES
            </button>
          </Html>
          <Html position={[-0.2, 0.02, 0.42]} center distanceFactor={4.2}>
            <button onClick={() => onSelectPart?.('sidePanel')} className={calloutCls('sidePanel')}>
              03 // SIDE PANEL
            </button>
          </Html>
          <Html position={[-0.92, 0.24, 0.05]} center distanceFactor={4.2}>
            <button onClick={() => onSelectPart?.('heel')} className={calloutCls('heel')}>
              04 // HEEL
            </button>
          </Html>
          <Html position={[0.32, -0.4, 0.34]} center distanceFactor={4.2}>
            <button onClick={() => onSelectPart?.('sole')} className={calloutCls('sole')}>
              05 // SOLE
            </button>
          </Html>
        </>
      )}
    </group>
  );
};

interface CameraControllerProps {
  targetAngle: CameraAngle | 'front';
  zoomDistance: number;
  resetCounter: number;
}

const CameraController: React.FC<CameraControllerProps> = ({
  targetAngle,
  zoomDistance,
  resetCounter,
}) => {
  const { camera } = useThree();
  const goalRef = useRef<THREE.Vector3 | null>(null);

  useEffect(() => {
    const base = ANGLE_CAMERA_POS[targetAngle];
    const dir = new THREE.Vector3(...base).normalize();
    goalRef.current = dir.multiplyScalar(zoomDistance);
  }, [targetAngle, zoomDistance, resetCounter]);

  useFrame((_, delta) => {
    if (!goalRef.current) return;
    camera.position.lerp(goalRef.current, Math.min(1, delta * 5.2));
    camera.lookAt(0, 0, 0);
    if (camera.position.distanceTo(goalRef.current) < 0.008) {
      goalRef.current = null;
    }
  });

  return null;
};

interface RealGLBSneakerCanvasProps {
  config: ShoeColorConfig;
  accentColor?: string;
  angle?: CameraAngle | 'front';
  onAngleChange?: (angle: CameraAngle | 'front') => void;
  autoRotateDefault?: boolean;
  showControls?: boolean;
  showCallouts?: boolean;
  activePart?: string | null;
  onSelectPart?: (part: string) => void;
  transparentBg?: boolean;
  heroMode?: boolean;
  className?: string;
}

export const RealGLBSneakerCanvas: React.FC<RealGLBSneakerCanvasProps> = ({
  config,
  accentColor = '#FF5500',
  angle = 'hero',
  onAngleChange,
  autoRotateDefault = true,
  showControls = true,
  showCallouts = false,
  activePart = null,
  onSelectPart,
  transparentBg = false,
  heroMode = false,
  className = 'w-full h-full',
}) => {
  const [autoRotate, setAutoRotate] = useState(autoRotateDefault);
  const [localAngle, setLocalAngle] = useState<CameraAngle | 'front'>(angle);
  const [zoomDist, setZoomDist] = useState(3.3);
  const [resetCounter, setResetCounter] = useState(0);

  useEffect(() => {
    setLocalAngle(angle);
  }, [angle]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setAutoRotate(false);
    }
  }, []);

  const handleSelectAngle = (next: CameraAngle | 'front') => {
    setLocalAngle(next);
    setAutoRotate(false);
    onAngleChange?.(next);
  };

  const zoomPercent = Math.round((3.3 / zoomDist) * 100);

  return (
    <div
      className={`relative w-full h-full select-none overflow-hidden ${
        transparentBg ? '' : 'bg-gradient-to-b from-[#0A0A0F] via-[#070709] to-[#0D0D12]'
      } ${className}`}
    >
      {/* Dynamic Ambient Accent Rim Glow */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[65%] h-[55%] rounded-full blur-[130px] opacity-25 transition-colors duration-500"
        style={{ backgroundColor: accentColor }}
      />

      {/* Top HUD Controls */}
      {showControls && (
        <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between gap-2 pointer-events-none">
          <div className="flex items-center gap-1.5 pointer-events-auto">
            <button
              type="button"
              onClick={() => setZoomDist((d) => Math.max(1.5, +(d - 0.45).toFixed(2)))}
              className="p-2 rounded-lg glass-panel text-zinc-200 hover:text-white hover:border-[#FF5500]"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoomDist((d) => Math.min(6.0, +(d + 0.45).toFixed(2)))}
              className="p-2 rounded-lg glass-panel text-zinc-200 hover:text-white hover:border-[#FF5500]"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="px-2.5 py-1.5 rounded-lg glass-panel font-sans text-[10px] text-zinc-200">
              {zoomPercent}%
            </span>
            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg glass-panel text-[10px] font-sans border transition-colors ${
                autoRotate ? 'border-[#B6FF00]/60 text-[#B6FF00]' : 'border-white/10 text-zinc-300'
              }`}
            >
              {autoRotate ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span className="hidden sm:inline">{autoRotate ? '360° AUTO' : 'PAUSED'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setZoomDist(3.3);
                setLocalAngle('hero');
                setResetCounter((c) => c + 1);
              }}
              className="p-2 rounded-lg glass-panel text-zinc-300 hover:text-white"
              aria-label="Reset 3D camera"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass-panel font-sans text-[10px] text-[#B6FF00] uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-[#B6FF00] animate-pulse" />
            REAL PBR 3D SCAN • 360°
          </span>
        </div>
      )}

      {/* Minimal Hero Auto-Orbit Badge (shown only in heroMode) */}
      {heroMode && (
        <div className="absolute bottom-20 right-6 z-20 hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full glass-panel font-sans text-[10px] text-zinc-200 pointer-events-auto">
          <span className="w-1.5 h-1.5 rounded-full bg-[#B6FF00] animate-pulse" />
          <span>DRAG TO ORBIT 360°</span>
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className="ml-1 text-[#FF5500] hover:text-white"
            aria-label={autoRotate ? 'Pause spin' : 'Resume spin'}
          >
            {autoRotate ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          </button>
        </div>
      )}

      {/* Three.js Hyper-Realistic PBR Canvas */}
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center gap-3">
            <div className="w-10 h-10 rounded-full border-2 border-[#FF5500]/30 border-t-[#FF5500] animate-spin" />
            <span className="font-sans text-[11px] uppercase tracking-widest text-zinc-400">
              Loading 3D Sneaker Scan (7.8 MB)...
            </span>
          </div>
        }
      >
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: ANGLE_CAMERA_POS.hero, fov: 36, near: 0.05, far: 40 }}
          gl={{
            antialias: true,
            alpha: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.15,
          }}
        >
          {/* Studio Softbox Lighting Rig */}
          <ambientLight intensity={0.5} />
          <directionalLight position={[4, 6, 4]} intensity={2.2} castShadow />
          <directionalLight position={[-5, 3, -3]} intensity={1.3} color={accentColor} />
          <pointLight position={[0, -3, 2]} intensity={0.85} color="#cbd5e1" />

          {/* Procedural Local HDRI Softbox Environment (zero external network fetches!) */}
          <Environment resolution={256} frames={1}>
            <Lightformer form="rect" intensity={2.4} position={[0, 4, 2]} scale={[8, 4, 1]} rotation={[Math.PI / 2.2, 0, 0]} />
            <Lightformer form="rect" intensity={1.8} position={[-4, 1, 1]} scale={[5, 3, 1]} rotation={[0, Math.PI / 2, 0]} color="#e2e8f0" />
            <Lightformer form="rect" intensity={1.6} position={[4, 1, -2]} scale={[5, 3, 1]} rotation={[0, -Math.PI / 2, 0]} color={accentColor} />
            <Lightformer form="ring" intensity={1.2} position={[0, -2, 0]} scale={[6, 6, 1]} rotation={[-Math.PI / 2, 0, 0]} color="#475569" />
          </Environment>

          <GLBShoeMesh
            config={config}
            autoRotate={autoRotate}
            showCallouts={showCallouts}
            activePart={activePart}
            onSelectPart={onSelectPart}
          />

          <ContactShadows
            position={[0, -0.53, 0]}
            opacity={0.7}
            scale={4.2}
            blur={2.4}
            far={1.5}
          />

          <CameraController
            targetAngle={localAngle}
            zoomDistance={zoomDist}
            resetCounter={resetCounter}
          />

          <OrbitControls
            enablePan={false}
            enableZoom={true}
            minDistance={1.45}
            maxDistance={6.0}
            enableDamping
            dampingFactor={0.07}
            onStart={() => setAutoRotate(false)}
          />
        </Canvas>
      </Suspense>

      {/* Bottom Camera Angle Snap Bar */}
      {showControls && (
        <div className="absolute bottom-3 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="flex flex-wrap items-center gap-1.5 pointer-events-auto">
            {(['hero', 'side', 'front', 'heel', 'top', 'sole'] as const).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => handleSelectAngle(a)}
                className={`px-2.5 py-1 rounded-lg font-sans text-[10px] uppercase border transition-colors ${
                  localAngle === a
                    ? 'bg-[#FF5500] text-black border-[#FF5500] font-medium'
                    : 'bg-black/65 backdrop-blur-md text-zinc-300 border-white/15 hover:border-white/40'
                }`}
              >
                {a === 'hero' ? '3/4' : a}
              </button>
            ))}
          </div>
          <span className="font-sans text-[9px] text-zinc-500 uppercase tracking-wider">
            DRAG FULL 360° • SCROLL TO ZOOM
          </span>
        </div>
      )}
    </div>
  );
};
