import * as THREE from 'three';
import { ShoeMaterial } from '../../types';

const textureCache = new Map<string, THREE.CanvasTexture>();

export function getMaterialBumpTexture(material: ShoeMaterial): THREE.CanvasTexture {
  if (textureCache.has(material)) {
    return textureCache.get(material)!;
  }

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  if (material === 'carbon-mesh') {
    // 2x2 twill carbon weave
    const step = 16;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const offset = ((x / step + y / step) % 2) === 0;
        ctx.fillStyle = offset ? '#b8b8b8' : '#4a4a4a';
        ctx.fillRect(x + 1, y + 1, step - 2, step / 2 - 1);
        ctx.fillStyle = offset ? '#555555' : '#a8a8a8';
        ctx.fillRect(x + 1, y + step / 2 + 1, step - 2, step / 2 - 2);
      }
    }
  } else if (material === 'engineered-knit') {
    // Ribbed 4D knit
    for (let y = 0; y < size; y += 8) {
      for (let x = 0; x < size; x += 12) {
        ctx.fillStyle = (x / 12 + y / 8) % 2 === 0 ? '#b5b5b5' : '#585858';
        ctx.beginPath();
        ctx.ellipse(x + 6, y + 4, 4, 2.2, 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (material === 'matte-leather') {
    // Fine pebble grain
    for (let i = 0; i < 1800; i++) {
      const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const y = (Math.sin(i * 78.233) * 43758.5453) % 1;
      const px = Math.abs(x) * size;
      const py = Math.abs(y) * size;
      ctx.fillStyle = i % 2 === 0 ? '#969696' : '#6c6c6c';
      ctx.beginPath();
      ctx.arc(px, py, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Ballistic ripstop grid
    ctx.strokeStyle = '#b4b4b4';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < size; i += 16) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.needsUpdate = true;
  textureCache.set(material, tex);
  return tex;
}

export function getMaterialProps(material: ShoeMaterial): {
  roughness: number;
  metalness: number;
  bumpScale: number;
} {
  switch (material) {
    case 'carbon-mesh':
      return { roughness: 0.36, metalness: 0.25, bumpScale: 0.018 };
    case 'matte-leather':
      return { roughness: 0.68, metalness: 0.05, bumpScale: 0.012 };
    case 'engineered-knit':
      return { roughness: 0.82, metalness: 0.04, bumpScale: 0.022 };
    case 'ballistic-nylon':
      return { roughness: 0.52, metalness: 0.14, bumpScale: 0.016 };
  }
}
