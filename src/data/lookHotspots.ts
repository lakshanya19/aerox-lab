export interface HotspotSelection {
  id: string;
  name: string;
  priceValue: number;
  currency: 'INR' | 'EUR';
  priceLabel: string;
  image: string;
  width: number;
  height: number;
  isSneaker: boolean;
}

export interface LookHotspot extends HotspotSelection {
  xPct: number;
  yPct: number;
}

/**
 * Shoe-only neon red hotspot coordinates relative to each transparent model cut-out PNG
 * (verified against 10% overlay grids — pinned strictly on the foreground sneaker).
 */
export const LOOK_HOTSPOTS: Record<string, LookHotspot[]> = {
  'prod-nx700': [
    {
      id: 'prod-nx700',
      name: 'AEROX NX-700',
      priceValue: 18999,
      currency: 'INR',
      priceLabel: '₹18,999',
      image: '/images/shoes/nx-700.png',
      width: 743,
      height: 468,
      isSneaker: true,
      xPct: 28,
      yPct: 92,
    },
  ],
  'prod-vx9': [
    {
      id: 'prod-vx9',
      name: 'AEROX VX-9 MONOLITH',
      priceValue: 16499,
      currency: 'INR',
      priceLabel: '₹16,499',
      image: '/images/shoes/vx-9.png',
      width: 860,
      height: 531,
      isSneaker: true,
      xPct: 54,
      yPct: 88,
    },
  ],
  'prod-kinetix-hi': [
    {
      id: 'prod-kinetix-hi',
      name: 'KINETIX APEX HI',
      priceValue: 21499,
      currency: 'INR',
      priceLabel: '₹21,499',
      image: '/images/shoes/kinetix-hi.png',
      width: 848,
      height: 633,
      isSneaker: true,
      xPct: 29,
      yPct: 90,
    },
  ],
  'prod-zero-g': [
    {
      id: 'prod-zero-g',
      name: 'AEROX ZERO-G KNIT',
      priceValue: 12999,
      currency: 'INR',
      priceLabel: '₹12,999',
      image: '/images/shoes/zero-g.png',
      width: 864,
      height: 506,
      isSneaker: true,
      xPct: 74,
      yPct: 93,
    },
  ],
  'prod-obsidian-x': [
    {
      id: 'prod-obsidian-x',
      name: 'OBSIDIAN-X // FOUNDRY',
      priceValue: 29999,
      currency: 'INR',
      priceLabel: '₹29,999',
      image: '/images/shoes/obsidian-x.png',
      width: 866,
      height: 562,
      isSneaker: true,
      xPct: 42,
      yPct: 85,
    },
  ],
  'prod-stratos-gt': [
    {
      id: 'prod-stratos-gt',
      name: 'STRATOS GT',
      priceValue: 15499,
      currency: 'INR',
      priceLabel: '₹15,499',
      image: '/images/shoes/stratos-gt.png',
      width: 862,
      height: 474,
      isSneaker: true,
      xPct: 42,
      yPct: 90,
    },
  ],
};
