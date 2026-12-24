import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { ShoeColorConfig, ShoeSilhouette } from '../../types';
import { getMaterialBumpTexture, getMaterialProps } from './materials';

interface SneakerModelProps {
  config: ShoeColorConfig;
  silhouette?: ShoeSilhouette;
  autoRotate?: boolean;
  rotateSpeed?: number;
  floatIntensity?: number;
  showCallouts?: boolean;
  activePart?: string | null;
  onSelectPart?: (part: string) => void;
  scale?: number;
}

function createExtrudedProfile(points: [number, number][], depth: number, bevel = 0.04) {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    shape.lineTo(points[i][0], points[i][1]);
  }
  shape.closePath();
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 2,
    bevelSize: bevel,
    bevelThickness: bevel,
  });
  geom.center();
  return geom;
}

export const SneakerModel: React.FC<SneakerModelProps> = ({
  config,
  silhouette = 'runner',
  autoRotate = false,
  rotateSpeed = 0.35,
  floatIntensity = 0.08,
  showCallouts = false,
  activePart = null,
  onSelectPart,
  scale = 1,
}) => {
  const groupRef = useRef<THREE.Group>(null);

  const bumpTex = useMemo(() => getMaterialBumpTexture(config.material), [config.material]);
  const matProps = useMemo(() => getMaterialProps(config.material), [config.material]);

  // Silhouette proportions
  const collarHeight =
    silhouette === 'court' ? 0.34 : silhouette === 'street' ? 0.16 : silhouette === 'minimal' ? 0.04 : 0.1;
  const soleChunkiness = silhouette === 'street' ? 1.24 : silhouette === 'minimal' ? 0.78 : 1;

  // Sculpted midsole profile
  const midsoleGeo = useMemo(
    () =>
      createExtrudedProfile(
        [
          [-1.38, -0.18],
          [-0.95, -0.24],
          [-0.2, -0.22],
          [0.4, -0.16],
          [1.08, -0.25],
          [1.42, -0.14],
          [1.48, 0.08],
          [1.15, 0.16],
          [0.35, 0.12],
          [-0.35, 0.14],
          [-1.1, 0.24],
          [-1.44, 0.12],
        ],
        0.74,
        0.06
      ),
    []
  );

  // Sculpted upper body profile
  const upperGeo = useMemo(
    () =>
      createExtrudedProfile(
        [
          [-1.25, 0.0],
          [1.28, 0.0],
          [1.36, 0.14],
          [1.05, 0.34],
          [0.42, 0.56],
          [-0.18, 0.88 + collarHeight * 0.6],
          [-0.78, 0.82 + collarHeight],
          [-1.18, 0.65 + collarHeight * 0.7],
          [-1.32, 0.25],
        ],
        0.64,
        0.08
      ),
    [collarHeight]
  );

  // Side aero-wing panel
  const sideWingGeo = useMemo(
    () =>
      createExtrudedProfile(
        [
          [-0.75, 0.02],
          [0.48, 0.02],
          [0.65, 0.26],
          [0.12, 0.44],
          [-0.55, 0.42],
          [-0.85, 0.2],
        ],
        0.06,
        0.025
      ),
    []
  );

  // Heel exo-stabilizer
  const heelCageGeo = useMemo(
    () =>
      createExtrudedProfile(
        [
          [-0.35, 0.0],
          [0.3, 0.0],
          [0.24, 0.55 + collarHeight * 0.5],
          [-0.22, 0.62 + collarHeight * 0.5],
          [-0.38, 0.25],
        ],
        0.72,
        0.03
      ),
    [collarHeight]
  );

  // 3D Criss-Cross Laces
  const laceCurves = useMemo(() => {
    const curves: THREE.TubeGeometry[] = [];
    const pairs = 5;
    for (let i = 0; i < pairs; i++) {
      const t = i / (pairs - 1);
      const x1 = 0.02 + t * 0.58;
      const y1 = 0.72 - t * 0.3;
      const x2 = x1 + 0.08;
      const y2 = y1 - 0.04;

      const c1 = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x1, y1, -0.22),
        new THREE.Vector3((x1 + x2) / 2, (y1 + y2) / 2 + 0.045, 0),
        new THREE.Vector3(x2, y2, 0.22),
      ]);
      const c2 = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x1, y1, 0.22),
        new THREE.Vector3((x1 + x2) / 2, (y1 + y2) / 2 + 0.045, 0),
        new THREE.Vector3(x2, y2, -0.22),
      ]);
      curves.push(new THREE.TubeGeometry(c1, 14, 0.018, 8, false));
      curves.push(new THREE.TubeGeometry(c2, 14, 0.018, 8, false));
    }
    return curves;
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    if (autoRotate) {
      groupRef.current.rotation.y += delta * rotateSpeed;
    }
    if (floatIntensity > 0) {
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.6) * floatIntensity;
    }
  });

  const calloutStyle = (part: string) =>
    `px-2.5 py-1 rounded text-[10px] font-mono tracking-wider uppercase whitespace-nowrap border transition-all cursor-pointer select-none ${
      activePart === part
        ? 'bg-[#FF5500] text-black border-[#FF5500] font-semibold shadow-[0_0_16px_rgba(255,85,0,0.6)]'
        : 'bg-black/80 text-zinc-200 border-white/20 hover:border-[#FF5500]'
    }`;

  return (
    <group ref={groupRef} scale={scale} rotation={[0.06, -0.45, 0.04]}>
      {/* UPPER BODY */}
      <mesh
        geometry={upperGeo}
        position={[0.02, 0.24, 0]}
        castShadow
        receiveShadow
        onClick={(e) => {
          if (onSelectPart) {
            e.stopPropagation();
            onSelectPart('upper');
          }
        }}
      >
        <meshStandardMaterial
          color={config.upper}
          bumpMap={bumpTex}
          bumpScale={matProps.bumpScale}
          roughness={matProps.roughness}
          metalness={matProps.metalness}
        />
      </mesh>

      {/* TOE CAP GUARD */}
      <mesh position={[1.18, 0.08, 0]} rotation={[0, 0, -0.18]} scale={[0.42, 0.22, 0.72]} castShadow>
        <sphereGeometry args={[0.55, 24, 16]} />
        <meshStandardMaterial color={config.upper} roughness={0.45} metalness={0.2} />
      </mesh>

      {/* PADDED TONGUE */}
      <mesh position={[0.1, 0.62 + collarHeight * 0.25, 0]} rotation={[0, 0, -0.52]} castShadow>
        <boxGeometry args={[0.58, 0.16, 0.44]} />
        <meshStandardMaterial
          color={config.upper}
          bumpMap={bumpTex}
          bumpScale={matProps.bumpScale}
          roughness={0.7}
        />
      </mesh>

      {/* ANKLE COLLAR LINING */}
      <mesh position={[-0.68, 0.66 + collarHeight * 0.6, 0]} rotation={[0, 0, 0.18]} castShadow>
        <torusGeometry args={[0.31, 0.09, 14, 28]} />
        <meshStandardMaterial color="#111115" roughness={0.85} />
      </mesh>

      {/* MIDSOLE & ROCKER */}
      <group scale={[1, soleChunkiness, 1]} position={[0, -0.16, 0]}>
        <mesh
          geometry={midsoleGeo}
          castShadow
          receiveShadow
          onClick={(e) => {
            if (onSelectPart) {
              e.stopPropagation();
              onSelectPart('sole');
            }
          }}
        >
          <meshStandardMaterial color={config.sole} roughness={0.35} metalness={0.12} />
        </mesh>

        {/* TRANSLUCENT HEEL NITROGEN POD */}
        <mesh position={[-0.78, -0.02, 0]} castShadow>
          <boxGeometry args={[0.62, 0.16, 0.82]} />
          <meshPhysicalMaterial
            color={config.sole}
            emissive={config.sole}
            emissiveIntensity={0.28}
            roughness={0.12}
            metalness={0.1}
            transmission={0.35}
            thickness={0.4}
          />
        </mesh>

        {/* OUTSOLE RUBBER TREAD LUGS */}
        {[-1.1, -0.65, -0.2, 0.25, 0.7, 1.12].map((x, idx) => (
          <mesh key={idx} position={[x, -0.25, 0]} castShadow>
            <boxGeometry args={[0.28, 0.06, 0.76]} />
            <meshStandardMaterial color="#0b0b0e" roughness={0.9} />
          </mesh>
        ))}

        {/* CARBON SHANK PLATE */}
        <mesh position={[0.05, -0.18, 0]}>
          <boxGeometry args={[0.7, 0.05, 0.52]} />
          <meshStandardMaterial color="#1f2026" roughness={0.22} metalness={0.75} />
        </mesh>
      </group>

      {/* SIDE PANEL EXO-WINGS (LATERAL & MEDIAL) */}
      {[0.38, -0.38].map((z, idx) => (
        <mesh
          key={idx}
          geometry={sideWingGeo}
          position={[0.05, 0.14, z]}
          castShadow
          onClick={(e) => {
            if (onSelectPart) {
              e.stopPropagation();
              onSelectPart('sidePanel');
            }
          }}
        >
          <meshStandardMaterial
            color={config.sidePanel}
            roughness={0.24}
            metalness={0.72}
          />
        </mesh>
      ))}

      {/* HEEL COUNTER & PULL TAB */}
      <mesh
        geometry={heelCageGeo}
        position={[-1.08, 0.14, 0]}
        castShadow
        onClick={(e) => {
          if (onSelectPart) {
            e.stopPropagation();
            onSelectPart('heel');
          }
        }}
      >
        <meshStandardMaterial color={config.heel} roughness={0.28} metalness={0.62} />
      </mesh>

      {/* HEEL PULL LOOP */}
      <mesh position={[-1.18, 0.72 + collarHeight * 0.75, 0]} rotation={[0, 0, 0.4]}>
        <torusGeometry args={[0.09, 0.024, 10, 20]} />
        <meshStandardMaterial color={config.heel} roughness={0.35} metalness={0.4} />
      </mesh>

      {/* COLLAB EXPOSED TITANIUM STRUTS */}
      {silhouette === 'collab' &&
        [0.42, -0.42].map((z, idx) => (
          <mesh key={idx} position={[-0.78, 0.34, z]} rotation={[0, 0, 0.52]}>
            <cylinderGeometry args={[0.022, 0.022, 0.68, 12]} />
            <meshStandardMaterial color="#e4e4e7" metalness={0.92} roughness={0.15} />
          </mesh>
        ))}

      {/* 3D LACES */}
      <group
        onClick={(e) => {
          if (onSelectPart) {
            e.stopPropagation();
            onSelectPart('laces');
          }
        }}
      >
        {laceCurves.map((geo, idx) => (
          <mesh key={idx} geometry={geo} castShadow>
            <meshStandardMaterial color={config.laces} roughness={0.6} metalness={0.1} />
          </mesh>
        ))}
      </group>

      {/* AEROX BLADE LOGO (BOTH SIDES + TONGUE) */}
      {[0.44, -0.44].map((z, idx) => (
        <group
          key={idx}
          position={[0.12, 0.25, z]}
          rotation={[0, 0, -0.22]}
          onClick={(e) => {
            if (onSelectPart) {
              e.stopPropagation();
              onSelectPart('logo');
            }
          }}
        >
          <mesh>
            <boxGeometry args={[0.62, 0.075, 0.025]} />
            <meshStandardMaterial
              color={config.logo}
              emissive={config.logo}
              emissiveIntensity={0.18}
              roughness={0.2}
              metalness={0.8}
            />
          </mesh>
          <mesh position={[0.18, 0.065, 0]} rotation={[0, 0, 0.48]}>
            <boxGeometry args={[0.24, 0.055, 0.025]} />
            <meshStandardMaterial
              color={config.logo}
              emissive={config.logo}
              emissiveIntensity={0.18}
              roughness={0.2}
              metalness={0.8}
            />
          </mesh>
        </group>
      ))}

      {/* TONGUE BADGE LOGO */}
      <mesh position={[0.22, 0.72 + collarHeight * 0.25, 0]} rotation={[0, 0, -0.52]}>
        <boxGeometry args={[0.14, 0.04, 0.24]} />
        <meshStandardMaterial color={config.logo} metalness={0.85} roughness={0.2} />
      </mesh>

      {/* INTERACTIVE CALLOUT TAGS */}
      {showCallouts && (
        <>
          <Html position={[0.45, 0.82, 0.2]} center distanceFactor={5}>
            <button onClick={() => onSelectPart?.('upper')} className={calloutStyle('upper')}>
              01 // UPPER
            </button>
          </Html>
          <Html position={[0.42, 0.56, 0.36]} center distanceFactor={5}>
            <button onClick={() => onSelectPart?.('laces')} className={calloutStyle('laces')}>
              02 // LACES
            </button>
          </Html>
          <Html position={[0.05, 0.25, 0.52]} center distanceFactor={5}>
            <button onClick={() => onSelectPart?.('sidePanel')} className={calloutStyle('sidePanel')}>
              03 // SIDE PANEL
            </button>
          </Html>
          <Html position={[-1.24, 0.56, 0.2]} center distanceFactor={5}>
            <button onClick={() => onSelectPart?.('heel')} className={calloutStyle('heel')}>
              04 // HEEL
            </button>
          </Html>
          <Html position={[0.4, -0.35, 0.44]} center distanceFactor={5}>
            <button onClick={() => onSelectPart?.('sole')} className={calloutStyle('sole')}>
              05 // SOLE
            </button>
          </Html>
        </>
      )}
    </group>
  );
};
