import React from 'react';
import { Heart, Sliders, ArrowUpRight } from 'lucide-react';
import { Product } from '../../types';
import { formatInr, getTotalStock } from '../../utils/format';
import { useStore } from '../../store/useStore';
import { ShoeThumbnail3D } from './ShoeThumbnail3D';

interface ProductCardProps {
  product: Product;
  badge?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, badge }) => {
  const { navigate, openCustomizerFor, wishlist, toggleWishlist } = useStore();
  const isWishlisted = wishlist.includes(product.id);
  const totalStock = getTotalStock(product.sizesStock);

  return (
    <div
      onClick={() => navigate('product', product.id)}
      className="group relative rounded-2xl bg-[#0D0D12] border border-white/[0.08] hover:border-[#FF5500]/50 transition-all duration-300 overflow-hidden cursor-pointer flex flex-col"
    >
      {/* Top Bar */}
      <div className="p-4 pb-0 flex items-center justify-between z-10">
        <span className="font-mono text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-full bg-white/5 text-zinc-300 border border-white/10">
          {badge || product.categoryName}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            onClick={(e) => {
              e.stopPropagation();
              openCustomizerFor(product.id);
            }}
            title="Customise in 3D"
            className="p-2 rounded-lg bg-white/5 hover:bg-[#FF5500] text-zinc-300 hover:text-black transition-colors"
            aria-label={`Customise ${product.name}`}
          >
            <Sliders className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            className={`p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors ${
              isWishlisted ? 'text-[#B6FF00]' : 'text-zinc-400 hover:text-white'
            }`}
            aria-label={`Toggle wishlist for ${product.name}`}
          >
            <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-[#B6FF00]' : ''}`} />
          </button>
        </div>
      </div>

      {/* 3D Studio Render Preview */}
      <div className="relative px-5 py-4 flex items-center justify-center bg-gradient-to-b from-transparent via-white/[0.015] to-black/40">
        <ShoeThumbnail3D
          config={product.defaultConfig}
          silhouette={product.silhouette}
          fallbackImage={product.fallbackImage}
          className="w-full h-44"
        />
      </div>

      {/* Info Footer */}
      <div className="p-5 pt-3 flex-1 flex flex-col justify-between border-t border-white/[0.06]">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-grotesk font-bold text-base text-white group-hover:text-[#FF5500] transition-colors">
              {product.name}
            </h3>
            <ArrowUpRight className="w-4 h-4 text-zinc-500 group-hover:text-[#FF5500] shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
          <p className="text-xs text-zinc-400 mt-0.5 line-clamp-1">{product.subtitle}</p>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="font-mono font-semibold text-sm text-white">
              {formatInr(product.priceInr)}
            </span>
            {product.compareAtInr && (
              <span className="font-mono text-xs text-zinc-500 line-through">
                {formatInr(product.compareAtInr)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {product.colorways.slice(0, 3).map((cw, idx) => (
              <span
                key={idx}
                className="w-3 h-3 rounded-full border border-white/25"
                style={{ backgroundColor: cw.config.sole }}
                title={cw.name}
              />
            ))}
            {totalStock <= 10 && totalStock > 0 && (
              <span className="ml-1 font-mono text-[10px] text-[#B6FF00]">LOW STOCK</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
