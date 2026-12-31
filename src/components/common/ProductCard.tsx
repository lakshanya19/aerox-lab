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
      className="group relative bg-[#0B1525] border border-[#FFFFFF]/12 hover:border-[#F0D58A] transition-colors overflow-hidden cursor-pointer flex flex-col"
    >
      {/* Top Bar */}
      <div className="p-4 pb-3 flex items-center justify-between">
        <span className="font-sans text-[10px] uppercase tracking-widest px-2 py-1 border border-[#F0D58A]/40 text-[#F0D58A] bg-[#040B16]/60">
          {badge || product.categoryName}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            onClick={(e) => {
              e.stopPropagation();
              openCustomizerFor(product.id);
            }}
            title="Customise"
            className="rounded-none p-2 border border-[#FFFFFF]/20 text-[#F8FAFC] hover:border-[#F0D58A] hover:text-[#F0D58A] transition-colors"
            aria-label={`Customise ${product.name}`}
          >
            <Sliders className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            className="rounded-none p-2 border border-[#FFFFFF]/20 text-[#F8FAFC] hover:border-[#F0D58A] hover:text-[#F0D58A] transition-colors"
            aria-label={`Toggle wishlist for ${product.name}`}
          >
            <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-[#F0D58A] text-[#F0D58A]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Product Image — Untouched */}
      <div className="px-4 pb-4">
        <ShoeThumbnail3D
          config={product.defaultConfig}
          silhouette={product.silhouette}
          fallbackImage={product.fallbackImage}
          className="w-full h-48"
        />
      </div>

      {/* Info Footer */}
      <div className="p-5 pt-4 flex-1 flex flex-col justify-between border-t border-[#FFFFFF]/12">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-sans font-medium text-base text-[#F8FAFC]">
              {product.name}
            </h3>
            <ArrowUpRight className="w-4 h-4 text-[#F0D58A] shrink-0" />
          </div>
          <p className="text-xs text-[#CBD5E1] mt-0.5 line-clamp-1">{product.subtitle}</p>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="tabular-nums font-sans font-medium text-sm text-[#F0D58A]">
              {formatInr(product.priceInr)}
            </span>
            {product.compareAtInr && (
              <span className="tabular-nums font-sans text-xs text-[#CBD5E1]/70 line-through">
                {formatInr(product.compareAtInr)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {totalStock <= 10 && totalStock > 0 && (
              <span className="font-sans text-[10px] text-[#22D3EE]">LOW STOCK</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
