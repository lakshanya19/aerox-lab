import { ShoeColorConfig, ShoeMaterial } from '../types';

export interface TextureSource {
  data: ImageData;
  w: number;
  h: number;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
        break;
      case gn:
        h = ((bn - rn) / d + 2) / 6;
        break;
      case bn:
        h = ((rn - gn) / d + 4) / 6;
        break;
    }
  }
  return [h * 360, s, l];
}

/**
 * Photorealistic luminance-preserving pigment remap onto the GLB's scanned UV texture.
 * Preserves every stitch, mesh pore, suede fiber, and midsole pebble in 360°.
 */
function pigmentMap(
  lum: number,
  targetRgb: [number, number, number],
  boost = 1.0,
  baseRange = 0.45
): [number, number, number] {
  const targetLum = (0.299 * targetRgb[0] + 0.587 * targetRgb[1] + 0.114 * targetRgb[2]) / 255;
  const rel = Math.max(0.18, Math.min(1.45, (lum / Math.max(0.08, baseRange)) * boost));
  let r = targetRgb[0] * rel;
  let g = targetRgb[1] * rel;
  let b = targetRgb[2] * rel;

  if (targetLum < 0.18) {
    const grain = Math.pow(clamp01(lum / Math.max(0.1, baseRange)), 0.85);
    r = targetRgb[0] * 0.55 + grain * 42;
    g = targetRgb[1] * 0.55 + grain * 42;
    b = targetRgb[2] * 0.55 + grain * 42;
  }

  return [
    Math.max(0, Math.min(255, r)),
    Math.max(0, Math.min(255, g)),
    Math.max(0, Math.min(255, b)),
  ];
}

export function getMaterialTuning(material: ShoeMaterial): {
  roughness: number;
  metalness: number;
  envIntensity: number;
} {
  switch (material) {
    case 'carbon-mesh':
      return { roughness: 0.56, metalness: 0.3, envIntensity: 1.55 };
    case 'matte-leather':
      return { roughness: 0.44, metalness: 0.08, envIntensity: 1.25 };
    case 'engineered-knit':
      return { roughness: 0.92, metalness: 0.02, envIntensity: 0.95 };
    case 'ballistic-nylon':
      return { roughness: 0.66, metalness: 0.2, envIntensity: 1.4 };
  }
}

export function recolorGlbTexture(src: TextureSource, config: ShoeColorConfig): HTMLCanvasElement {
  const { w, h } = src;
  const out = new ImageData(new Uint8ClampedArray(src.data.data), w, h);
  const d = out.data;

  const upperRgb = hexToRgb(config.upper);
  const soleRgb = hexToRgb(config.sole);
  const lacesRgb = hexToRgb(config.laces);
  const logoRgb = hexToRgb(config.logo);
  const heelRgb = hexToRgb(config.heel);
  const sideRgb = hexToRgb(config.sidePanel);

  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const idx = (y * w + x) * 4;
      const r = d[idx];
      const g = d[idx + 1];
      const b = d[idx + 2];
      const [hue, sat, lum] = rgbToHsl(r, g, b);

      // 1. Tongue Logo Double-Slash Emblem
      if (nx > 0.255 && nx < 0.335 && ny > 0.275 && ny < 0.4 && sat > 0.25 && hue > 170 && hue < 235) {
        const [nr, ng, nb] = pigmentMap(lum, logoRgb, 1.35, 0.34);
        d[idx] = nr;
        d[idx + 1] = ng;
        d[idx + 2] = nb;
        continue;
      }

      // 2. MIDSOLE / OUTSOLE (white-grey pebbled foam/rubber)
      if (sat < 0.14 && lum > 0.6) {
        const [nr, ng, nb] = pigmentMap(lum, soleRgb, 1.0, 0.88);
        d[idx] = nr;
        d[idx + 1] = ng;
        d[idx + 2] = nb;
        continue;
      }

      // 3. EYELETS, LACES & TRIM (deep navy/black UV islands)
      if (hue >= 170 && hue <= 238 && sat > 0.24 && lum < 0.22) {
        const [nr, ng, nb] = pigmentMap(lum, lacesRgb, 1.15, 0.18);
        d[idx] = nr;
        d[idx + 1] = ng;
        d[idx + 2] = nb;
        continue;
      }

      // 4. UPPER KNIT MESH (vibrant blue woven mesh UV island)
      if (hue >= 170 && hue <= 238 && sat > 0.24 && lum >= 0.22) {
        const [nr, ng, nb] = pigmentMap(lum, upperRgb, 1.05, 0.42);
        d[idx] = nr;
        d[idx + 1] = ng;
        d[idx + 2] = nb;
        continue;
      }

      // 5. SUEDE HEEL & SIDE PANEL OVERLAYS (mid-dark neutral charcoal suede islands)
      if (sat < 0.18 && lum <= 0.6) {
        const isHeelIsland = nx > 0.72 && ny > 0.45;
        const target = isHeelIsland ? heelRgb : sideRgb;
        const [nr, ng, nb] = pigmentMap(lum, target, 1.05, 0.22);
        d[idx] = nr;
        d[idx + 1] = ng;
        d[idx + 2] = nb;
      }
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.putImageData(out, 0, 0);
  return canvas;
}
