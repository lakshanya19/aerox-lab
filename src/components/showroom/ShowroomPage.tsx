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
    <div className="min-h-screen pt-20 pb-20 bg-[#040B16] text-[#F8FAFC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Editorial Lineup Banner — untouched image */}
        <div className="bg-[#0B1525] border border-[#F0D58A]/20 mb-8 overflow-hidden">
          <div className="w-full h-[200px] sm:h-[240px] overflow-hidden border-b border-[#F0D58A]/20">
            <img
              src="/images/shoes/editorial-lineup-banner.jpg"
              alt="AEROX LAB sneaker collection lineup"
              className="w-full h-full object-cover object-center"
            />
          </div>
          <div className="p-6 sm:p-8">
            <p className="font-sans text-xs text-[#CBD5E1] uppercase tracking-widest mb-1">
              AEROX LAB Archive
            </p>
            <h1 className="font-sans font-medium text-3xl sm:text-4xl text-[#F8FAFC]">
              SNEAKER COLLECTION
            </h1>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-[#0B1525] border border-[#F0D58A]/20 p-4 sm:p-5 mb-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-[#CBD5E1] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search silhouettes, models, tech..."
                className="rounded-none w-full bg-[#040B16] border border-[#F0D58A]/20 pl-10 pr-4 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#CBD5E1] focus:outline-none focus:border-[#F0D58A]"
              />
            </div>

            <div className="md:col-span-4 flex items-center gap-3">
              <SlidersHorizontal className="w-4 h-4 text-[#F8FAFC] shrink-0" />
              <div className="flex-1">
                <div className="flex justify-between font-sans text-[10px] text-[#CBD5E1] mb-1">
                  <span>MAX PRICE</span>
                  <span className="text-[#F8FAFC]">₹{maxPrice.toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min={10000}
                  max={35000}
                  step={500}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-[#F0D58A]"
                />
              </div>
            </div>

            <div className="md:col-span-3 flex items-center justify-end gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="rounded-none w-full bg-[#040B16] border border-[#F0D58A]/20 px-3 py-2.5 text-xs font-sans text-[#F8FAFC] focus:outline-none focus:border-[#F0D58A]"
                aria-label="Sort products"
              >
                <option value="popular">SORT: POPULARITY</option>
                <option value="newest">SORT: NEWEST</option>
                <option value="price-asc">PRICE: LOW TO HIGH</option>
                <option value="price-desc">PRICE: HIGH TO LOW</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#F0D58A]/20">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setCategoryId('all')}
                className={`rounded-none px-3.5 py-1.5 text-xs font-sans border transition-colors ${
                  categoryId === 'all'
                    ? 'bg-[#0B1525] border-[#F0D58A] text-[#F8FAFC] font-medium'
                    : 'bg-transparent border-[#F0D58A]/20 text-[#CBD5E1] hover:text-[#F8FAFC] hover:border-[#F0D58A]'
                }`}
              >
                ALL ({products.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setCategoryId(cat.id)}
                  className={`rounded-none px-3.5 py-1.5 text-xs font-sans border transition-colors ${
                    categoryId === cat.id
                      ? 'bg-[#0B1525] border-[#F0D58A] text-[#F8FAFC] font-medium'
                      : 'bg-transparent border-[#F0D58A]/20 text-[#CBD5E1] hover:text-[#F8FAFC] hover:border-[#F0D58A]'
                  }`}
                >
                  {cat.name.toUpperCase()}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-2 text-xs font-sans text-[#F8FAFC] cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-[#F0D58A]"
              />
              <span>IN STOCK ONLY</span>
            </label>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-20 bg-[#0B1525] border border-[#F0D58A]/20">
            <p className="font-sans text-lg text-[#F8FAFC]">No sneakers match your filters.</p>
            <button
              onClick={() => {
                setQuery('');
                setCategoryId('all');
                setMaxPrice(35000);
                setInStockOnly(false);
              }}
              className="rounded-none mt-4 px-5 py-2 border border-[#F0D58A] text-[#F8FAFC] font-sans text-xs font-medium"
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
