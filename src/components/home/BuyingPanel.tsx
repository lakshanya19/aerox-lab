import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Product } from '../../types';
import { useStore } from '../../store/useStore';
import { formatInr } from '../../utils/format';
import { HotspotSelection } from '../../data/lookHotspots';

const APPAREL_SIZES = ['XS', 'S', 'M', 'L', 'XL'] as const;
type PanelSize = (typeof APPAREL_SIZES)[number];

const PRODUCT_CUTOUT_META: Record<string, { src: string; width: number; height: number }> = {
  'prod-nx700': { src: '/images/shoes/nx-700.png', width: 743, height: 468 },
  'prod-vx9': { src: '/images/shoes/vx-9.png', width: 860, height: 531 },
  'prod-kinetix-hi': { src: '/images/shoes/kinetix-hi.png', width: 848, height: 633 },
  'prod-zero-g': { src: '/images/shoes/zero-g.png', width: 864, height: 506 },
  'prod-obsidian-x': { src: '/images/shoes/obsidian-x.png', width: 866, height: 562 },
  'prod-stratos-gt': { src: '/images/shoes/stratos-gt.png', width: 862, height: 474 },
};

const toProductCutout = (src?: string) =>
  (src || '/images/shoes/nx-700.png').replace(
    /^(\/images\/shoes\/(?:nx-700|vx-9|kinetix-hi|zero-g|obsidian-x|stratos-gt))\.jpg$/i,
    '$1.png'
  );

interface BuyingPanelProps {
  product: Product;
  selectedOverride?: HotspotSelection | null;
  forceMobileOpenTick?: number;
  contentOpacity?: number;
}

export const BuyingPanel: React.FC<BuyingPanelProps> = ({
  product,
  selectedOverride = null,
  forceMobileOpenTick = 0,
  contentOpacity = 1,
}) => {
  const { addToCart } = useStore();
  const [selectedSize, setSelectedSize] = useState<PanelSize>('M');
  const [added, setAdded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showMobileBar, setShowMobileBar] = useState(true);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => {
      // Hide mobile bottom bar once scrolled past the hero section so it doesn't follow the whole page
      setShowMobileBar(window.scrollY < window.innerHeight * 0.85);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const activeItemId = selectedOverride ? selectedOverride.id : product.id;

  useEffect(() => {
    setAdded(false);
    if (resetTimerRef.current) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
  }, [activeItemId]);

  useEffect(() => {
    if (forceMobileOpenTick > 0) {
      setMobileOpen(true);
    }
  }, [forceMobileOpenTick]);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const displayItem = selectedOverride
    ? {
        id: selectedOverride.id,
        name: selectedOverride.name,
        priceValue: selectedOverride.priceValue,
        currency: selectedOverride.currency,
        priceLabel: selectedOverride.priceLabel,
        image: selectedOverride.image,
        width: selectedOverride.width,
        height: selectedOverride.height,
        isSneaker: selectedOverride.isSneaker,
      }
    : (() => {
        const meta = PRODUCT_CUTOUT_META[product.id] || {
          src: toProductCutout(product.fallbackImage),
          width: 848,
          height: 560,
        };
        return {
          id: product.id,
          name: product.name,
          priceValue: product.priceInr,
          currency: 'INR' as const,
          priceLabel: formatInr(product.priceInr),
          image: meta.src,
          width: meta.width,
          height: meta.height,
          isSneaker: true,
        };
      })();

  const totalLabel = displayItem.priceLabel;

  const handleBuy = () => {
    addToCart(
      {
        productId: displayItem.id,
        name: displayItem.name,
        priceInr: displayItem.priceValue,
        currency: displayItem.currency === 'EUR' ? 'EUR' : undefined,
        image: displayItem.isSneaker ? undefined : displayItem.image,
        size: selectedSize,
        quantity: 1,
        config: product.defaultConfig,
        silhouette: displayItem.isSneaker ? product.silhouette : 'minimal',
      },
      false
    );

    setAdded(true);
    if (resetTimerRef.current) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => {
      setAdded(false);
      resetTimerRef.current = null;
    }, 1800);
  };

  const panelBody = (
    <div
      className="flex-1 min-h-0 flex flex-col justify-between gap-4 will-change-[opacity]"
      style={{ opacity: contentOpacity }}
    >
      <div className="flex-1 min-h-0 flex flex-col justify-center space-y-5">
        {/* 1. Product cut-out cleanly framed with top & bottom breathing room (never clipped) */}
        <div className="relative w-full h-[180px] sm:h-[200px] lg:h-auto lg:flex-1 lg:min-h-[150px] lg:max-h-[260px] flex flex-col items-center justify-center py-3">
          <img
            src={displayItem.image}
            alt={displayItem.name}
            width={displayItem.width}
            height={displayItem.height}
            draggable={false}
            style={{ aspectRatio: `${displayItem.width} / ${displayItem.height}` }}
            className="relative z-10 max-w-full max-h-full w-auto h-auto object-contain"
          />
          {displayItem.isSneaker && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 w-[62%] h-[12px]"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(11,11,11,0.18) 0%, rgba(11,11,11,0.06) 45%, rgba(11,11,11,0) 75%)',
              }}
            />
          )}
        </div>

        {/* 2. Product name (Funnel Display semibold 24px) & gold price on same line */}
        <div className="flex items-baseline justify-between gap-4 border-t border-[#F0D58A]/25 pt-4 shrink-0">
          <h2 className="font-display font-semibold tracking-[-0.02em] text-[24px] leading-tight text-[#F8FAFC]">
            {displayItem.name}
          </h2>
          <span className="font-sans font-medium tabular-nums text-[14px] text-[#F0D58A] whitespace-nowrap shrink-0">
            {displayItem.priceLabel}
          </span>
        </div>

        {/* 3. Sizes XS, S, M, L, XL — one row of equal square buttons, M selected */}
        <div className="grid grid-cols-5 gap-2 shrink-0" role="radiogroup" aria-label="Select size">
          {APPAREL_SIZES.map((sz) => {
            const active = selectedSize === sz;
            return (
              <button
                key={sz}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setSelectedSize(sz)}
                className={`rounded-none aspect-square flex items-center justify-center font-sans text-[14px] tracking-[-0.01em] border transition-colors ${
                  active
                    ? 'bg-[#FFFFFF] border-[#F0D58A] border-2 text-[#040B16] font-medium'
                    : 'bg-[#040B16]/60 border-[#FFFFFF]/20 text-[#CBD5E1] font-normal hover:border-[#F0D58A] hover:text-[#F8FAFC]'
                }`}
              >
                {sz}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Single full-width crisp white button matching reference ADD TO CART */}
      <div className="pt-2 shrink-0">
        <button
          type="button"
          onClick={handleBuy}
          className="rounded-none w-full py-4 bg-[#FFFFFF] text-[#040B16] hover:bg-[#F0D58A] font-sans font-medium tabular-nums text-[14px] tracking-[0.02em] transition-colors"
        >
          {added ? 'Added' : totalLabel}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop: Right 30% column scoped strictly to the hero section (midnight navy + warm bronze undertone) */}
      <aside
        aria-label="Buying panel"
        className="hidden lg:flex w-[30%] shrink-0 h-full theme-panel border-l border-[#F0D58A]/25 flex-col justify-between px-6 py-7 overflow-hidden"
      >
        {panelBody}
      </aside>

      {/* Mobile: Compact fixed bottom bar (visible only while viewing hero) */}
      {!mobileOpen && showMobileBar && (
        <div
          aria-label="Quick buy bar"
          className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#07111F]/95 backdrop-blur-md border-t border-[#F0D58A]/25 px-4 py-3 flex items-center justify-between gap-3"
        >
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-none text-left min-w-0 flex-1 will-change-[opacity]"
            style={{ opacity: contentOpacity }}
            aria-expanded={mobileOpen}
          >
            <div className="font-sans font-medium tracking-[-0.01em] text-[14px] leading-tight text-[#F8FAFC] truncate">
              {displayItem.name}
            </div>
            <div className="font-sans font-medium tabular-nums text-[12px] text-[#F0D58A] mt-0.5">
              {totalLabel}
            </div>
          </button>

          <button
            type="button"
            onClick={handleBuy}
            className="rounded-none shrink-0 px-5 py-3 bg-[#FFFFFF] text-[#040B16] hover:bg-[#F0D58A] font-sans font-medium tabular-nums text-[14px] tracking-[0.01em] transition-colors"
          >
            {added ? 'Added' : 'Add'}
          </button>
        </div>
      )}

      {/* Mobile: Expanded full buying panel below visible header (h-12 / top-12) */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Buy ${product.name}`}
          className="lg:hidden fixed top-12 bottom-0 inset-x-0 z-40 bg-[#07111F] border-t border-[#F0D58A]/25 flex flex-col justify-between p-5 overflow-y-auto"
        >
          <div className="flex items-center justify-between pb-4 mb-2 border-b border-[#F0D58A]/20 shrink-0">
            <span className="font-sans font-normal text-[12px] text-[#CBD5E1] uppercase tracking-[0.04em]">
              Size {selectedSize}
            </span>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close buying panel"
              className="rounded-none p-1.5 border border-[#FFFFFF]/25 text-[#F8FAFC] hover:border-[#F0D58A] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 flex flex-col justify-between">{panelBody}</div>
        </div>
      )}
    </>
  );
};
