import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { getTotalStock } from '../../utils/format';
import { ProductCard } from '../common/ProductCard';

type SortOption = 'popular' | 'newest' | 'price-asc' | 'price-desc';

export const ShowroomPage: React.FC = () => {
  const { products, categories } = useStore();

  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState<string>('all');
  const [maxPrice, setMaxPrice] = useState<number>(35000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('popular');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => {
        if (categoryId !== 'all' && p.categoryId !== categoryId) return false;
        if (p.priceInr > maxPrice) return false;
        if (inStockOnly && getTotalStock(p.sizesStock) === 0) return false;
        if (
          q &&
          !p.name.toLowerCase().includes(q) &&
          !p.subtitle.toLowerCase().includes(q) &&
          !p.categoryName.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'popular') return b.popularity - a.popularity;
        if (sortBy === 'newest') return b.createdAt.localeCompare(a.createdAt);
        if (sortBy === 'price-asc') return a.priceInr - b.priceInr;
        return b.priceInr - a.priceInr;
      });
  }, [products, query, categoryId, maxPrice, inStockOnly, sortBy]);

  return (
    <div className="min-h-screen pt-24 pb-20 lab-grid">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Editorial Lineup Header Banner */}
        <div className="relative rounded-3xl overflow-hidden border border-white/10 mb-8 min-h-[200px] sm:min-h-[240px] flex items-end">
          <img
            src="/images/shoes/editorial-lineup-banner.jpg"
            alt="AEROX LAB sneaker collection lineup"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#070709]/92 via-[#070709]/55 to-transparent" />
          <div className="relative z-10 p-6 sm:p-10">
            <p className="font-mono text-xs text-[#FF5500] uppercase tracking-widest mb-2">
              AEROX LAB ARCHIVE
            </p>
            <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-white">
              SNEAKER COLLECTION
            </h1>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="glass-panel rounded-2xl p-4 sm:p-5 mb-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search silhouettes, models, tech..."
                className="w-full bg-black/50 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF5500]"
              />
            </div>

            <div className="md:col-span-4 flex items-center gap-3">
              <SlidersHorizontal className="w-4 h-4 text-zinc-400 shrink-0" />
              <div className="flex-1">
                <div className="flex justify-between font-mono text-[10px] text-zinc-400 mb-1">
                  <span>MAX PRICE</span>
                  <span className="text-white">₹{maxPrice.toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min={10000}
                  max={35000}
                  step={500}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-[#FF5500]"
                />
              </div>
            </div>

            <div className="md:col-span-3 flex items-center justify-end gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2.5 text-xs font-mono text-white focus:outline-none focus:border-[#FF5500]"
                aria-label="Sort products"
              >
                <option value="popular">SORT: POPULARITY</option>
                <option value="newest">SORT: NEWEST</option>
                <option value="price-asc">PRICE: LOW TO HIGH</option>
                <option value="price-desc">PRICE: HIGH TO LOW</option>
              </select>
            </div>
          </div>

          {/* Category Pills & Stock Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/[0.06]">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setCategoryId('all')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-mono transition-all ${
                  categoryId === 'all'
                    ? 'bg-[#FF5500] text-black font-bold'
                    : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                }`}
              >
                ALL ({products.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setCategoryId(cat.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-mono transition-all ${
                    categoryId === cat.id
                      ? 'bg-[#FF5500] text-black font-bold'
                      : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  {cat.name.toUpperCase()}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-2 text-xs font-mono text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-[#B6FF00]"
              />
              <span>IN STOCK ONLY</span>
            </label>
          </div>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-20 glass-panel rounded-2xl">
            <p className="font-grotesk text-lg text-white">No sneakers match your filters.</p>
            <button
              onClick={() => {
                setQuery('');
                setCategoryId('all');
                setMaxPrice(35000);
                setInStockOnly(false);
              }}
              className="mt-4 px-5 py-2 rounded-xl bg-[#FF5500] text-black font-mono text-xs font-bold"
            >
              RESET FILTERS
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
