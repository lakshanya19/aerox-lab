import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Search, Trash2, X, ArrowUpRight } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { formatInr } from '../../utils/format';
import { ShoeThumbnail3D } from '../common/ShoeThumbnail3D';

export const WishlistAndSearchModals: React.FC = () => {
  const {
    products,
    wishlist,
    wishlistOpen,
    setWishlistOpen,
    toggleWishlist,
    searchOpen,
    setSearchOpen,
    navigate,
  } = useStore();

  const [query, setQuery] = useState('');

  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));
  const searchResults = query.trim()
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.categoryName.toLowerCase().includes(query.toLowerCase()) ||
          p.subtitle.toLowerCase().includes(query.toLowerCase())
      )
    : products.slice(0, 4);

  return (
    <>
      {/* Wishlist Drawer */}
      <AnimatePresence>
        {wishlistOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setWishlistOpen(false)}
              className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="fixed right-0 top-0 bottom-0 z-[70] w-full max-w-md bg-[#0B0B10] border-l border-white/10 flex flex-col"
            >
              <div className="p-5 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Heart className="w-5 h-5 text-[#B6FF00]" />
                  <h2 className="font-display font-bold text-lg text-white">
                    WISHLIST ({wishlistProducts.length})
                  </h2>
                </div>
                <button
                  onClick={() => setWishlistOpen(false)}
                  className="p-2 rounded-lg bg-white/5 text-zinc-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {wishlistProducts.length === 0 ? (
                  <p className="text-center text-zinc-400 text-sm py-16">
                    No saved sneakers yet. Tap the heart icon on any silhouette.
                  </p>
                ) : (
                  wishlistProducts.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => {
                        setWishlistOpen(false);
                        navigate('product', p.id);
                      }}
                      className="p-3.5 rounded-2xl bg-[#121218] border border-white/10 hover:border-[#B6FF00]/50 flex items-center gap-3.5 cursor-pointer"
                    >
                      <div className="w-16 h-16 rounded-xl bg-black/50 p-1 shrink-0">
                        <ShoeThumbnail3D config={p.defaultConfig} silhouette={p.silhouette} fallbackImage={p.fallbackImage} className="w-full h-full" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-grotesk font-bold text-sm text-white truncate">{p.name}</h4>
                        <p className="font-mono text-xs text-[#FF5500] mt-0.5">{formatInr(p.priceInr)}</p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWishlist(p.id);
                        }}
                        className="p-2 text-zinc-500 hover:text-red-400"
                        aria-label="Remove from wishlist"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Search Overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 z-[75] bg-black/80 backdrop-blur-md flex items-start justify-center pt-20 px-4"
          >
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel-bright rounded-2xl max-w-2xl w-full p-5 shadow-2xl"
            >
              <div className="flex items-center gap-3 border-b border-white/10 pb-3">
                <Search className="w-5 h-5 text-[#FF5500]" />
                <input
                  autoFocus
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search AEROX models, running, streetwear, limited drops..."
                  className="flex-1 bg-transparent text-white placeholder:text-zinc-500 focus:outline-none text-sm"
                />
                <button
                  onClick={() => setSearchOpen(false)}
                  className="p-1.5 rounded-lg bg-white/5 text-zinc-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-4 space-y-2 max-h-80 overflow-y-auto">
                {searchResults.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setSearchOpen(false);
                      navigate('product', p.id);
                    }}
                    className="w-full p-3 rounded-xl hover:bg-white/5 flex items-center justify-between text-left transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-black/50 p-1">
                        <ShoeThumbnail3D config={p.defaultConfig} silhouette={p.silhouette} fallbackImage={p.fallbackImage} className="w-full h-full" />
                      </div>
                      <div>
                        <div className="font-grotesk font-bold text-sm text-white">{p.name}</div>
                        <div className="font-mono text-[11px] text-zinc-400">{p.categoryName}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-[#FF5500]">{formatInr(p.priceInr)}</span>
                      <ArrowUpRight className="w-4 h-4 text-zinc-500" />
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
