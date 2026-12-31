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

/**
 * Smooth monotonic luminance-preserving recolor shader.
 * Preserves authentic 3D form, brushed metal grain, mesh weave, and rubber shadows
 * without posterized ink-blots or blown highlights.
 */
function recolorShade(
  origR: number,
  origG: number,
  origB: number,
  origLum: number,
  baseLum: number,
  targetRgb: [number, number, number],
  alpha: number,
  materialBoost = 1.0
): [number, number, number] {
  if (alpha <= 0.004) return [origR, origG, origB];

  const tLum = (0.299 * targetRgb[0] + 0.587 * targetRgb[1] + 0.114 * targetRgb[2]) / 255;
  const rawRatio = (origLum / Math.max(0.08, baseLum)) * materialBoost;
  const ratio =
    rawRatio <= 1 ? Math.pow(clamp01(rawRatio), 0.9) : 1 + Math.min(0.6, (rawRatio - 1) * 0.55);

  let tr: number;
  let tg: number;
  let tb: number;

  if (tLum < 0.18) {
    // Rich satin carbon black
    const body = Math.min(1.3, 0.24 + ratio * 0.72);
    const spec = clamp01((ratio - 1.05) * 0.4);
    tr = Math.min(255, targetRgb[0] * body + 210 * spec * 0.2);
    tg = Math.min(255, targetRgb[1] * body + 210 * spec * 0.2);
    tb = Math.min(255, targetRgb[2] * body + 210 * spec * 0.2);
  } else if (tLum > 0.78) {
    // Clean crisp chalk white / brushed silver (bright enough for dark-to-white upper dye)
    const shade = baseLum < 0.3 ? clamp01(0.46 + ratio * 0.42) : clamp01(0.28 + origLum * 0.92 * materialBoost);
    tr = Math.min(255, targetRgb[0] * shade);
    tg = Math.min(255, targetRgb[1] * shade);
    tb = Math.min(255, targetRgb[2] * shade);
  } else {
    // Smooth anodized / factory-dyed pigment (zero blotches!)
    const body = clamp01(0.14 + ratio * 0.84);
    const spec = clamp01((ratio - 1.1) * 0.48) * 0.36;
    tr = Math.min(255, targetRgb[0] * body + (255 - targetRgb[0]) * spec);
    tg = Math.min(255, targetRgb[1] * body + (255 - targetRgb[1]) * spec);
    tb = Math.min(255, targetRgb[2] * body + (255 - targetRgb[2]) * spec);
  }

  return [
    Math.round(origR + (tr - origR) * alpha),
    Math.round(origG + (tg - origG) * alpha),
    Math.round(origB + (tb - origB) * alpha),
  ];
}

function getMaterialBoost(material: ShoeMaterial): number {
  switch (material) {
    case 'carbon-mesh':
      return 1.03;
    case 'matte-leather':
      return 0.95;
    case 'engineered-knit':
      return 1.0;
    case 'ballistic-nylon':
      return 1.06;
  }
}

/**
 * Separable box blur on a Float32Array mask for clean anti-aliased transitions.
 */
function blurMask(mask: Float32Array, w: number, h: number, radius: number): Float32Array {
  const tmp = new Float32Array(w * h);
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sum = 0;
      let cnt = 0;
      for (let k = -radius; k <= radius; k++) {
        const nx = x + k;
        if (nx >= 0 && nx < w) {
          sum += mask[y * w + nx];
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
      for (let k = -radius; k <= radius; k++) {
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

/**
 * Morphological close (dilate then erode) on a binary-ish mask to bridge narrow dark brushed
 * streaks inside metallic side cages so the ENTIRE cage tints smoothly without torn patches!
 */
function closeMask(mask: Float32Array, w: number, h: number, r: number): Float32Array {
  const dil = new Float32Array(w * h);
  const ero = new Float32Array(w * h);
  // Dilate
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let m = 0;
      for (let dy = -r; dy <= r; dy += 1) {
        const ny = y + dy;
        if (ny < 0 || ny >= h) continue;
        const row = ny * w;
        for (let dx = -r; dx <= r; dx += 1) {
          const nx = x + dx;
          if (nx < 0 || nx >= w) continue;
          const v = mask[row + nx];
          if (v > m) m = v;
        }
      }
      dil[y * w + x] = m;
    }
  }
  // Erode
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let m = 1;
      for (let dy = -r; dy <= r; dy += 1) {
        const ny = y + dy;
        if (ny < 0 || ny >= h) continue;
        const row = ny * w;
        for (let dx = -r; dx <= r; dx += 1) {
          const nx = x + dx;
          if (nx < 0 || nx >= w) continue;
          const v = dil[row + nx];
          if (v < m) m = v;
        }
      }
      ero[y * w + x] = m;
    }
  }
  return blurMask(ero, w, h, 1);
}

interface PrecomputedMasks {
  srcData: ImageData;
  w: number;
  h: number;
  soleMask: Float32Array;
  cageMask: Float32Array;
  laceMask: Float32Array;
  heelTabMask: Float32Array;
  soleBaseLum: number;
  cageBaseLum: number;
}

function buildPartMasks(srcData: ImageData, w: number, h: number, srcName: string): PrecomputedMasks {
  const d = srcData.data;
  const n = w * h;
  const soleMask = new Float32Array(n);
  const rawCage = new Float32Array(n);
  const laceMask = new Float32Array(n);
  const heelTabMask = new Float32Array(n);

  const isNx700 = srcName.includes('nx-700');
  const isVx9 = srcName.includes('vx-9');
  const isKinetix = srcName.includes('kinetix-hi');
  const isZeroG = srcName.includes('zero-g');
  const isObsidian = srcName.includes('obsidian-x');
  const isStratos = srcName.includes('stratos-gt');

  let soleBaseLum = 0.42;
  const cageBaseLum = 0.54;

  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const idx = i * 4;
      if (d[idx + 3] < 4) continue;
      const nx = x / w;
      const [hue, sat, lum] = rgbToHsl(d[idx], d[idx + 1], d[idx + 2]);

      // 1. SOLE / PRIMARY ACCENT (exact hue or diagonal midsole seam!)
      if (isVx9) {
        soleMask[i] =
          (1 - smoothstep(18, 38, hueDistance(hue, 72))) *
          smoothstep(0.18, 0.34, sat) *
          smoothstep(0.07, 0.14, lum);
        soleBaseLum = 0.43;
      } else if (isZeroG) {
        // Exact diagonal upper-to-midsole seam on Zero-G (toe sits higher ~0.70, heel ~0.58)
        const seamY = nx < 0.42 ? 0.64 + (nx / 0.42) * 0.12 : 0.76 - ((nx - 0.42) / 0.58) * 0.25;
        soleMask[i] =
          smoothstep(seamY - 0.015, seamY + 0.025, ny) *
          smoothstep(0.28, 0.40, lum) *
          (1 - smoothstep(0.14, 0.22, sat));
        soleBaseLum = 0.52;
      } else if (isStratos) {
        // Diagonal cream rocker midsole seam below translucent charcoal upper
        const seamY = nx < 0.48 ? 0.56 + (nx / 0.48) * 0.16 : 0.72 - ((nx - 0.48) / 0.52) * 0.26;
        soleMask[i] =
          smoothstep(seamY - 0.02, seamY + 0.025, ny) *
          smoothstep(0.32, 0.44, lum) *
          (1 - smoothstep(0.16, 0.26, sat));
        soleBaseLum = 0.58;
      } else if (isObsidian) {
        soleMask[i] =
          (1 - smoothstep(18, 38, hueDistance(hue, 22))) *
          smoothstep(0.20, 0.35, sat) *
          smoothstep(0.05, 0.11, lum);
        soleBaseLum = 0.26;
      } else if (isKinetix) {
        soleMask[i] =
          (1 - smoothstep(20, 38, hueDistance(hue, 12))) *
          smoothstep(0.20, 0.36, sat) *
          smoothstep(0.07, 0.14, lum);
        soleBaseLum = 0.36;
      } else if (isNx700) {
        soleMask[i] =
          (1 - smoothstep(22, 42, hueDistance(hue, 16))) *
          smoothstep(0.14, 0.28, sat) *
          smoothstep(0.05, 0.12, lum);
        soleBaseLum = 0.41;
      }

      if (soleMask[i] > 0.3) continue;

      // 2. STRATOS ORANGE LACES
      if (isStratos) {
        laceMask[i] =
          (1 - smoothstep(18, 36, hueDistance(hue, 15))) *
          smoothstep(0.28, 0.48, sat) *
          (1 - smoothstep(0.55, 0.62, ny));
        if (laceMask[i] > 0.3) continue;
      }

      // 3. ZERO-G ORANGE HEEL PULL TAB
      if (isZeroG) {
        heelTabMask[i] =
          smoothstep(0.81, 0.84, nx) *
          (1 - smoothstep(0.26, 0.31, ny)) *
          (1 - smoothstep(18, 36, hueDistance(hue, 12))) *
          smoothstep(0.26, 0.46, sat);
        if (heelTabMask[i] > 0.3) continue;
      }

      // 4. METALLIC CAGE SEED (broadened threshold + closed morphologically so ZERO torn grey streaks!)
      if (isNx700) {
        const zone =
          smoothstep(0.39, 0.42, nx) *
          (1 - smoothstep(0.86, 0.89, nx)) *
          smoothstep(0.22, 0.27, ny) *
          (1 - smoothstep(0.73, 0.77, ny));
        if (zone > 0.1 && lum > 0.33 && sat < 0.14) rawCage[i] = zone;
      } else if (isKinetix) {
        const zone =
          smoothstep(0.62, 0.66, nx) *
          smoothstep(0.11, 0.16, ny) *
          (1 - smoothstep(0.68, 0.73, ny));
        if (zone > 0.1 && lum > 0.29 && sat < 0.14) rawCage[i] = zone;
      } else if (isObsidian) {
        // Tightened below top collar so zero lime reflection bleeds onto collar fabric!
        const zone =
          smoothstep(0.65, 0.70, nx) *
          smoothstep(0.25, 0.31, ny) *
          (1 - smoothstep(0.72, 0.78, ny));
        if (zone > 0.1 && lum > 0.31 && sat < 0.14) rawCage[i] = zone;
      } else if (isStratos) {
        const zone =
          smoothstep(0.16, 0.22, nx) *
          (1 - smoothstep(0.86, 0.92, nx)) *
          smoothstep(0.42, 0.48, ny) *
          (1 - smoothstep(0.64, 0.70, ny));
        if (zone > 0.1 && lum > 0.35 && sat < 0.16) rawCage[i] = zone;
      }
    }
  }

  // Close narrow brushed-metal streaks inside the cage mask so it reads as ONE solid anodized piece!
  const needsClose = isNx700 || isKinetix || isObsidian;
  const closedCage = needsClose ? closeMask(rawCage, w, h, 2) : blurMask(rawCage, w, h, 1);

  // Never let dilated cage mask bleed over the sole mask or outside the transparent shoe!
  for (let i = 0; i < n; i++) {
    if (d[i * 4 + 3] < 4 || soleMask[i] > 0.45) {
      closedCage[i] = 0;
    } else if (closedCage[i] > 0.01) {
      // Also avoid covering pure black mesh holes visible through the NX-700 / Obsidian cage cutouts!
      const [, , lum] = rgbToHsl(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
      if (lum < 0.20) closedCage[i] = 0;
    }
  }

  return {
    srcData,
    w,
    h,
    soleMask,
    cageMask: closedCage,
    laceMask,
    heelTabMask,
    soleBaseLum,
    cageBaseLum,
  };
}

export const PhotoRecolorCanvas: React.FC<PhotoRecolorCanvasProps> = ({
  src,
  config,
  defaultConfig,
  className = '',
  alt = 'AEROX LAB sneaker',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cacheRef = useRef<PrecomputedMasks | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      const w = img.naturalWidth;
      const h = img.naturalHeight;

      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const ctx = off.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h);

      cacheRef.current = buildPartMasks(data, w, h, src);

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

    const { srcData, w, h, soleMask, cageMask, laceMask, heelTabMask, soleBaseLum, cageBaseLum } = cache;
    const d = srcData.data;
    const out = new Uint8ClampedArray(d);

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
    const matBoost = getMaterialBoost(config.material);
    const isObsidian = src.includes('obsidian-x');

    for (let i = 0; i < w * h; i++) {
      const idx = i * 4;
      if (d[idx + 3] < 4) continue;

      let r = d[idx];
      let g = d[idx + 1];
      let b = d[idx + 2];
      const [hue, sat, lum] = rgbToHsl(r, g, b);

      // 1. Sole / primary accent
      if (soleMask[i] > 0.01) {
        if (changeSole) {
          [r, g, b] = recolorShade(r, g, b, lum, soleBaseLum, soleRgb, soleMask[i], 1.03);
          out[idx] = r;
          out[idx + 1] = g;
          out[idx + 2] = b;
        }
        continue;
      }

      // 2. Stratos orange laces
      if (laceMask[i] > 0.01) {
        if (changeLaces) {
          [r, g, b] = recolorShade(r, g, b, lum, 0.5, lacesRgb, laceMask[i], 1.02);
          out[idx] = r;
          out[idx + 1] = g;
          out[idx + 2] = b;
        }
        continue;
      }

      // 3. Zero-G orange heel pull tab
      if (heelTabMask[i] > 0.01) {
        if (changeHeel) {
          [r, g, b] = recolorShade(r, g, b, lum, 0.42, heelRgb, heelTabMask[i], 1.03);
          out[idx] = r;
          out[idx + 1] = g;
          out[idx + 2] = b;
        }
        continue;
      }

      // 4. Solid closed metallic cage mask (zero brushed-metal blotches!)
      if (cageMask[i] > 0.01) {
        if (changeSide) {
          [r, g, b] = recolorShade(r, g, b, lum, cageBaseLum, sideRgb, cageMask[i], 1.02);
          out[idx] = r;
          out[idx + 1] = g;
          out[idx + 2] = b;
        }
        continue;
      }

      // Protect Obsidian-X neon-lime micro-stitching
      if (isObsidian && hueDistance(hue, 78) < 28 && sat > 0.2) continue;

      // 5. Full upper fabric (no artificial horizontal toe cutoff!)
      if (sat < 0.18 && lum > 0.03 && lum < 0.48) {
        if (changeUpper) {
          [r, g, b] = recolorShade(r, g, b, lum, 0.17, upperRgb, 0.9, matBoost);
          out[idx] = r;
          out[idx + 1] = g;
          out[idx + 2] = b;
        } else if (matBoost !== 1.0) {
          const factor = 1 + (matBoost - 1) * 0.55;
          out[idx] = Math.min(255, Math.max(0, Math.round(r * factor)));
          out[idx + 1] = Math.min(255, Math.max(0, Math.round(g * factor)));
          out[idx + 2] = Math.min(255, Math.max(0, Math.round(b * factor)));
        }
      }
    }

    ctx.putImageData(new ImageData(out, w, h), 0, 0);
  }, [src, loadedSrc, config, defaultConfig]);

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <canvas
        ref={canvasRef}
        aria-label={alt}
        className="max-w-full max-h-[380px] sm:max-h-[440px] w-auto h-auto object-contain"
      />
    </div>
  );
};
