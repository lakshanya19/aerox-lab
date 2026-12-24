import React, { useEffect, useRef, useState } from 'react';
import { ShoeColorConfig, ShoeMaterial } from '../../types';

interface PhotoRecolorCanvasProps {
  src: string;
  config: ShoeColorConfig;
  defaultConfig?: ShoeColorConfig;
  isHeroAngle?: boolean;
  className?: string;
  alt?: string;
  showTextureOverlay?: boolean;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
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

function hueDistance(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

function rotatedEllipseFalloff(
  x: number,
  y: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  angleRad: number
): number {
  const dx = x - cx;
  const dy = y - cy;
  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);
  const u = (dx * cos + dy * sin) / rx;
  const v = (-dx * sin + dy * cos) / ry;
  const dist = Math.sqrt(u * u + v * v);
  // Smooth feathered falloff from inner 0.62 to outer 1.0 (zero hard edges!)
  return 1 - smoothstep(0.55, 1.0, dist);
}

/**
 * Photorealistic luminance-preserving tint that keeps specular highlights,
 * micro-shadows, and material depth intact without looking flat or neon.
 */
function shadeColor(
  origR: number,
  origG: number,
  origB: number,
  targetRgb: [number, number, number],
  alpha: number,
  contrastScale = 1.0
): [number, number, number] {
  if (alpha <= 0.002) return [origR, origG, origB];

  const lum = (0.299 * origR + 0.587 * origG + 0.114 * origB) / 255;
  const targetLum = (0.299 * targetRgb[0] + 0.587 * targetRgb[1] + 0.114 * targetRgb[2]) / 255;

  // Natural curve: deep crevices stay dark, midtones carry rich pigment, peaks stay crisp
  let r: number;
  let g: number;
  let b: number;

  if (targetLum < 0.2) {
    // Painting a part dark obsidian/black
    const k = Math.pow(lum, 1.08) * 1.15 * contrastScale;
    r = Math.min(255, targetRgb[0] * 0.45 + 255 * k * 0.32);
    g = Math.min(255, targetRgb[1] * 0.45 + 255 * k * 0.32);
    b = Math.min(255, targetRgb[2] * 0.45 + 255 * k * 0.32);
  } else {
    // Painting with vibrant color or silver/white while preserving 3D form
    const form = Math.pow(clamp01(lum * 1.48 * contrastScale), 0.92);
    const desatMix = targetLum > 0.72 ? 0.12 : 0.0; // subtle studio neutrality on white
    r = targetRgb[0] * (form * 0.92 + 0.06) + desatMix * 30;
    g = targetRgb[1] * (form * 0.92 + 0.06) + desatMix * 30;
    b = targetRgb[2] * (form * 0.92 + 0.06) + desatMix * 30;

    // Gentle glossy rim highlight preservation on brightest edges
    if (lum > 0.72) {
      const spec = smoothstep(0.72, 0.98, lum) * 0.55;
      r = r + (255 - r) * spec;
      g = g + (255 - g) * spec;
      b = b + (255 - b) * spec;
    }
  }

  return [
    Math.max(0, Math.min(255, origR + (r - origR) * alpha)),
    Math.max(0, Math.min(255, origG + (g - origG) * alpha)),
    Math.max(0, Math.min(255, origB + (b - origB) * alpha)),
  ];
}

function getMaterialProfile(material: ShoeMaterial): { contrast: number; sheen: number } {
  switch (material) {
    case 'carbon-mesh':
      return { contrast: 1.06, sheen: 1.05 };
    case 'matte-leather':
      return { contrast: 0.94, sheen: 0.88 };
    case 'engineered-knit':
      return { contrast: 1.02, sheen: 0.95 };
    case 'ballistic-nylon':
      return { contrast: 1.12, sheen: 1.1 };
  }
}

interface BufferCache {
  srcData: ImageData;
  fgMask: Float32Array; // 0 = studio background, 1 = sneaker foreground (feathered)
  w: number;
  h: number;
}

/**
 * Builds a clean, feathered foreground sneaker mask by sampling the horizontal
 * background luminance gradient from the left/right studio margins and flood-filling
 * exterior pixels so dark background noise/grain is NEVER recolored.
 */
function buildForegroundMask(srcData: ImageData, w: number, h: number): Float32Array {
  const d = srcData.data;
  const lumArr = new Float32Array(w * h);
  const satArr = new Float32Array(w * h);

  for (let i = 0; i < w * h; i++) {
    const r = d[i * 4];
    const g = d[i * 4 + 1];
    const b = d[i * 4 + 2];
    const [, s, l] = rgbToHsl(r, g, b);
    lumArr[i] = l;
    satArr[i] = s;
  }

  // Row-wise average background luminance from outer 5% left & right margins
  const bgLumRow = new Float32Array(h);
  const margin = Math.max(4, Math.floor(w * 0.05));
  for (let y = 0; y < h; y++) {
    let sum = 0;
    let count = 0;
    for (let x = 0; x < margin; x++) {
      sum += lumArr[y * w + x];
      count++;
    }
    for (let x = w - margin; x < w; x++) {
      sum += lumArr[y * w + x];
      count++;
    }
    bgLumRow[y] = sum / count;
  }

  // Raw background candidate: very close to row background gradient, low saturation,
  // and NOT located in the bright studio floor band? Actually flood-fill handles edges cleanly!
  const visited = new Uint8Array(w * h);
  const isBg = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const tryPush = (x: number, y: number) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const idx = y * w + x;
    if (visited[idx]) return;
    const diff = Math.abs(lumArr[idx] - bgLumRow[y]);
    // Background pixels are close to studio gradient and desaturated
    const satOk = satArr[idx] < 0.16;
    const tol = y > h * 0.7 ? 0.095 : 0.065;
    if (diff < tol && satOk) {
      visited[idx] = 1;
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  // Seed flood-fill from all 4 outer edges
  for (let x = 0; x < w; x++) {
    tryPush(x, 0);
    tryPush(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    tryPush(0, y);
    tryPush(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % w;
    const y = (idx - x) / w;
    tryPush(x - 1, y);
    tryPush(x + 1, y);
    tryPush(x, y - 1);
    tryPush(x, y + 1);
  }

  // Build foreground mask (1 = shoe, 0 = background) and feather slightly with box blur
  const rawFg = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const y = Math.floor(i / w);
    // Exclude studio floor reflection area cleanly from fabric recoloring
    if (y > h * 0.74 && satArr[i] < 0.22) {
      rawFg[i] = 0;
    } else {
      rawFg[i] = isBg[i] ? 0 : 1;
    }
  }

  // 2-pass lightweight box blur (radius 2) to eliminate any jagged edge aliasing
  const tmp = new Float32Array(w * h);
  const out = new Float32Array(w * h);
  const rad = 2;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sum = 0;
      let cnt = 0;
      for (let k = -rad; k <= rad; k++) {
        const nx = x + k;
        if (nx >= 0 && nx < w) {
          sum += rawFg[y * w + nx];
          cnt++;
        }
      }
      tmp[y * w + x] = sum / cnt;
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sum = 0;
      let cnt = 0;
      for (let k = -rad; k <= rad; k++) {
        const ny = y + k;
        if (ny >= 0 && ny < h) {
          sum += tmp[ny * w + x];
          cnt++;
        }
      }
      out[y * w + x] = sum / cnt;
    }
  }

  return out;
}

export const PhotoRecolorCanvas: React.FC<PhotoRecolorCanvasProps> = ({
  src,
  config,
  defaultConfig,
  className = '',
  alt = 'AEROX LAB sneaker',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cacheRef = useRef<BufferCache | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      const maxW = 900;
      const scale = Math.min(1, maxW / img.naturalWidth);
      const w = Math.round(img.naturalWidth * scale);
      const h = Math.round(img.naturalHeight * scale);

      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const ctx = off.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, w, h);
      const srcData = ctx.getImageData(0, 0, w, h);
      const fgMask = buildForegroundMask(srcData, w, h);

      cacheRef.current = { srcData, fgMask, w, h };

      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width = w;
        canvas.height = h;
      }
      setLoadedSrc(src);
    };
    img.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

  useEffect(() => {
    const cache = cacheRef.current;
    const canvas = canvasRef.current;
    if (!cache || !canvas || loadedSrc !== src) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { srcData, fgMask, w, h } = cache;
    const out = new ImageData(new Uint8ClampedArray(srcData.data), w, h);
    const d = out.data;

    const defSole = (defaultConfig?.sole || '#FF5500').toLowerCase();
    const defUpper = (defaultConfig?.upper || '#18181D').toLowerCase();
    const defSide = (defaultConfig?.sidePanel || '#C9CDD4').toLowerCase();
    const defLaces = (defaultConfig?.laces || '#141418').toLowerCase();
    const defHeel = (defaultConfig?.heel || '#18181D').toLowerCase();

    const changeSole = config.sole.toLowerCase() !== defSole;
    const changeUpper = config.upper.toLowerCase() !== defUpper;
    const changeSide = config.sidePanel.toLowerCase() !== defSide;
    const changeLaces = config.laces.toLowerCase() !== defLaces;
    const changeHeel = config.heel.toLowerCase() !== defHeel;

    const soleRgb = hexToRgb(config.sole);
    const upperRgb = hexToRgb(config.upper);
    const sideRgb = hexToRgb(config.sidePanel);
    const lacesRgb = hexToRgb(config.laces);
    const heelRgb = hexToRgb(config.heel);
    const mat = getMaterialProfile(config.material);

    // Detect image accent signature so recoloring works accurately across ALL 6 shoes
    const isLimeShoe = src.includes('vx-9') || defSole === '#b6ff00';
    const isNeutralShoe = src.includes('zero-g');
    const isNx700 = src.includes('nx-700');

    for (let y = 0; y < h; y++) {
      const ny = y / h;
      for (let x = 0; x < w; x++) {
        const nx = x / w;
        const pIdx = y * w + x;
        const idx = pIdx * 4;
        const fg = fgMask[pIdx];

        let r = d[idx];
        let g = d[idx + 1];
        let b = d[idx + 2];
        const [hue, sat, lum] = rgbToHsl(r, g, b);

        // 1. SOLE / VIBRANT ACCENT ZONE (smooth hue/saturation mask — zero jagged specks!)
        if (changeSole && ny < 0.78) {
          let accentAlpha = 0;
          if (isLimeShoe) {
            const hMatch = 1 - smoothstep(18, 42, hueDistance(hue, 78));
            const sMatch = smoothstep(0.24, 0.44, sat);
            const lMatch = smoothstep(0.08, 0.16, lum);
            accentAlpha = hMatch * sMatch * lMatch;
          } else if (isNeutralShoe) {
            // Minimalist silver midsole recolor strictly on lower band
            const inSoleBand = smoothstep(0.56, 0.61, ny) * (1 - smoothstep(0.75, 0.80, ny));
            accentAlpha = fg * inSoleBand * smoothstep(0.32, 0.48, lum) * (1 - smoothstep(0.18, 0.30, sat));
          } else {
            // Orange-accented shoes (NX-700, Kinetix, Obsidian-X, Stratos GT)
            const hMatch = 1 - smoothstep(22, 46, hueDistance(hue, 20));
            const sMatch = smoothstep(0.25, 0.46, sat);
            const lMatch = smoothstep(0.08, 0.17, lum);
            accentAlpha = hMatch * sMatch * lMatch;
          }

          if (accentAlpha > 0.01) {
            [r, g, b] = shadeColor(r, g, b, soleRgb, accentAlpha * 0.94, 1.05);
            d[idx] = r;
            d[idx + 1] = g;
            d[idx + 2] = b;
            continue;
          }
        }

        // Everything below strictly requires being INSIDE the clean feathered shoe foreground mask!
        if (fg < 0.04) continue;

        // Protect already-recolored or original bright accent pixels from getting overwritten by fabric tint
        const isExistingAccent =
          (isLimeShoe && hueDistance(hue, 78) < 35 && sat > 0.25) ||
          (!isLimeShoe && !isNeutralShoe && hueDistance(hue, 20) < 36 && sat > 0.26);
        if (isExistingAccent) continue;

        // 2. SIDE PANEL / METALLIC CAGE (bright neutral desaturated metal, soft feathered ellipse)
        if (changeSide) {
          const cageWeight = isNx700
            ? rotatedEllipseFalloff(nx, ny, 0.57, 0.46, 0.21, 0.14, -0.18)
            : rotatedEllipseFalloff(nx, ny, 0.52, 0.48, 0.24, 0.16, -0.1);
          const metalAlpha =
            fg * cageWeight * smoothstep(0.32, 0.48, lum) * (1 - smoothstep(0.14, 0.26, sat));
          if (metalAlpha > 0.01) {
            [r, g, b] = shadeColor(r, g, b, sideRgb, metalAlpha * 0.9, mat.sheen);
            d[idx] = r;
            d[idx + 1] = g;
            d[idx + 2] = b;
            continue;
          }
        }

        // 3. LACES ZONE (smooth rotated ellipse along the diagonal instep — ZERO rectangle box!)
        if (changeLaces) {
          const laceWeight = isNx700
            ? rotatedEllipseFalloff(nx, ny, 0.435, 0.39, 0.095, 0.085, -0.78)
            : rotatedEllipseFalloff(nx, ny, 0.45, 0.39, 0.11, 0.09, -0.72);
          const laceAlpha =
            fg * laceWeight * smoothstep(0.12, 0.2, lum) * (1 - smoothstep(0.22, 0.34, sat));
          if (laceAlpha > 0.01) {
            [r, g, b] = shadeColor(r, g, b, lacesRgb, laceAlpha * 0.88, 1.12);
            d[idx] = r;
            d[idx + 1] = g;
            d[idx + 2] = b;
            continue;
          }
        }

        // 4. HEEL COUNTER ZONE (soft feathered ellipse at rear collar/heel)
        if (changeHeel) {
          const heelWeight = rotatedEllipseFalloff(nx, ny, 0.725, 0.41, 0.095, 0.15, 0.12);
          const heelAlpha =
            fg * heelWeight * smoothstep(0.08, 0.16, lum) * (1 - smoothstep(0.2, 0.32, sat));
          if (heelAlpha > 0.01) {
            [r, g, b] = shadeColor(r, g, b, heelRgb, heelAlpha * 0.85, 1.08);
            d[idx] = r;
            d[idx + 1] = g;
            d[idx + 2] = b;
            continue;
          }
        }

        // 5. UPPER FABRIC / MATERIAL (strictly inside sneaker mask, subtle real-world micro-texture)
        if (ny < 0.68 && sat < 0.22 && lum > 0.09 && lum < 0.42) {
          let texMod = 1.0;
          if (config.material === 'carbon-mesh') {
            texMod = ((x >> 2) + (y >> 2)) % 2 === 0 ? 1.07 : 0.93;
          } else if (config.material === 'engineered-knit') {
            texMod = Math.sin(y * 0.85 + Math.sin(x * 0.25)) * 0.08 + 1.0;
          } else if (config.material === 'ballistic-nylon') {
            texMod = x % 7 === 0 || y % 7 === 0 ? 1.11 : 0.96;
          } else if (config.material === 'matte-leather') {
            texMod = 0.96 + Math.sin(x * 1.4 + y * 1.9) * 0.02;
          }

          if (changeUpper) {
            [r, g, b] = shadeColor(r, g, b, upperRgb, fg * 0.82, mat.contrast * texMod);
            d[idx] = r;
            d[idx + 1] = g;
            d[idx + 2] = b;
          } else {
            const gain = mat.contrast * texMod;
            d[idx] = Math.min(255, Math.max(0, r + (r * gain - r) * fg));
            d[idx + 1] = Math.min(255, Math.max(0, g + (g * gain - g) * fg));
            d[idx + 2] = Math.min(255, Math.max(0, b + (b * gain - b) * fg));
          }
        }
      }
    }

    ctx.putImageData(out, 0, 0);
  }, [src, loadedSrc, config, defaultConfig]);

  return (
    <div className={`relative ${className}`}>
      {/* Soft dynamic floor glow reflecting the chosen sole color (replaces speckled canvas reflection!) */}
      <div
        className="pointer-events-none absolute left-[24%] right-[22%] bottom-[13%] h-[10%] rounded-full blur-2xl opacity-35 transition-colors duration-500"
        style={{ backgroundColor: config.sole }}
      />

      <canvas
        ref={canvasRef}
        aria-label={alt}
        className="relative z-10 w-full h-full object-contain transition-opacity duration-300"
        style={{
          maskImage:
            'radial-gradient(ellipse 84% 78% at 50% 50%, black 56%, rgba(0,0,0,0.85) 72%, transparent 98%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 84% 78% at 50% 50%, black 56%, rgba(0,0,0,0.85) 72%, transparent 98%)',
        }}
      />

      {/* Dynamic Tongue Crest AEROX Logo Accent on NX-700 */}
      {src.includes('nx-700') && (
        <div
          className="pointer-events-none absolute z-20 top-[28.5%] left-[51%] w-[3.6%] h-[1.3%] rounded-sm transition-all duration-300 opacity-90"
          style={{
            backgroundColor: config.logo,
            boxShadow: `0 0 12px ${config.logo}`,
            transform: 'rotate(-24deg) skewX(-18deg)',
          }}
          title="Logo accent"
        />
      )}
    </div>
  );
};
