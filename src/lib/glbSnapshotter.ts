import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ShoeColorConfig } from '../types';
import { getMaterialTuning, recolorGlbTexture, TextureSource } from './glbTexture';

const GLB_URL = '/models/aerox-shoe.glb';

const snapshotCache = new Map<string, string>();
let initPromise: Promise<SnapshotContext> | null = null;
let renderQueue: Promise<void> = Promise.resolve();

interface SnapshotContext {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  rimLight: THREE.DirectionalLight;
  shoeMat: THREE.MeshStandardMaterial;
  srcTex: TextureSource;
  canvasTex: THREE.CanvasTexture;
}

function getCacheKey(config: ShoeColorConfig, angle: 'card' | 'side' | 'top' | 'heel' | 'sole') {
  return `${angle}|${config.upper}|${config.sole}|${config.laces}|${config.logo}|${config.heel}|${config.sidePanel}|${config.material}`;
}

function initContext(): Promise<SnapshotContext> {
  if (initPromise) return initPromise;

  initPromise = new Promise((resolve, reject) => {
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(512, 384);
    renderer.setPixelRatio(1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const ambient = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambient);

    const key = new THREE.DirectionalLight(0xffffff, 2.1);
    key.position.set(4, 6, 4);
    scene.add(key);

    const rimLight = new THREE.DirectionalLight(0xff5500, 1.4);
    rimLight.position.set(-5, 2.5, -3);
    scene.add(rimLight);

    const fill = new THREE.PointLight(0xcbd5e1, 0.8);
    fill.position.set(0, -3, 2);
    scene.add(fill);

    const camera = new THREE.PerspectiveCamera(35, 512 / 384, 0.05, 30);

    const loader = new GLTFLoader();
    loader.load(
      GLB_URL,
      (gltf) => {
        let shoeMat: THREE.MeshStandardMaterial | null = null;
        gltf.scene.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            const cloned = (mesh.material as THREE.MeshStandardMaterial).clone();
            mesh.material = cloned;
            shoeMat = cloned;
          }
        });

        const box = new THREE.Box3().setFromObject(gltf.scene);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxAxis = Math.max(size.x, size.y, size.z) || 1;
        const normScale = 2.0 / maxAxis;
        gltf.scene.position.sub(center).multiplyScalar(normScale);
        gltf.scene.scale.setScalar(normScale);
        scene.add(gltf.scene);

        const mat = shoeMat as THREE.MeshStandardMaterial | null;
        if (!mat || !mat.map?.image) {
          reject(new Error('GLB material or diffuse map missing'));
          return;
        }

        const img = mat.map.image as HTMLImageElement | ImageBitmap;
        const iw = 'width' in img ? img.width : 512;
        const ih = 'height' in img ? img.height : 512;
        const scale = Math.min(1, 512 / Math.max(iw, ih));
        const w = Math.round(iw * scale);
        const h = Math.round(ih * scale);

        const off = document.createElement('canvas');
        off.width = w;
        off.height = h;
        const ctx = off.getContext('2d', { willReadFrequently: true })!;
        ctx.drawImage(img as CanvasImageSource, 0, 0, w, h);
        const srcTex: TextureSource = { data: ctx.getImageData(0, 0, w, h), w, h };

        const placeholder = document.createElement('canvas');
        placeholder.width = w;
        placeholder.height = h;
        const canvasTex = new THREE.CanvasTexture(placeholder);
        canvasTex.colorSpace = THREE.SRGBColorSpace;
        canvasTex.flipY = false;
        mat.map = canvasTex;
        mat.needsUpdate = true;

        resolve({ renderer, scene, camera, rimLight, shoeMat: mat, srcTex, canvasTex });
      },
      undefined,
      (err) => {
        initPromise = null;
        reject(err);
      }
    );
  });

  return initPromise;
}

const SNAPSHOT_CAMERAS: Record<'card' | 'side' | 'top' | 'heel' | 'sole', [number, number, number]> = {
  card: [1.65, 0.72, 2.35],
  side: [0.05, 0.25, 3.05],
  top: [0.05, 3.25, 0.7],
  heel: [-3.0, 0.65, 0.15],
  sole: [0.15, -2.95, 0.95],
};

/**
 * Generates (and caches) a studio-lit PNG snapshot straight from aerox-shoe.glb
 * for any colorway & material — keeping every product card, cart item, and wishlist
 * item 100% identical to the Hero and 360° interactive viewer.
 */
export function renderGlbSnapshot(
  config: ShoeColorConfig,
  angle: 'card' | 'side' | 'top' | 'heel' | 'sole' = 'card'
): Promise<string> {
  const key = getCacheKey(config, angle);
  const cached = snapshotCache.get(key);
  if (cached) return Promise.resolve(cached);

  return new Promise((resolve, reject) => {
    renderQueue = renderQueue
      .then(async () => {
        const again = snapshotCache.get(key);
        if (again) {
          resolve(again);
          return;
        }
        const ctx = await initContext();
        const recolored = recolorGlbTexture(ctx.srcTex, config);
        ctx.canvasTex.image = recolored;
        ctx.canvasTex.needsUpdate = true;

        const tuning = getMaterialTuning(config.material);
        ctx.shoeMat.roughness = tuning.roughness;
        ctx.shoeMat.metalness = tuning.metalness;
        ctx.shoeMat.envMapIntensity = tuning.envIntensity;
        ctx.shoeMat.needsUpdate = true;

        ctx.rimLight.color.set(config.sole || '#FF5500');
        const cam = SNAPSHOT_CAMERAS[angle];
        ctx.camera.position.set(cam[0], cam[1], cam[2]);
        ctx.camera.lookAt(0, -0.02, 0);

        ctx.renderer.render(ctx.scene, ctx.camera);
        const url = ctx.renderer.domElement.toDataURL('image/webp', 0.86);
        snapshotCache.set(key, url);
        resolve(url);
      })
      .catch(reject);
  });
}
