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
              className="fixed inset-0 z-[60] bg-[#02060D]/70"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="fixed right-0 top-0 bottom-0 z-[70] w-full max-w-md bg-[#0B1525] border-l border-[#F0D58A]/20 flex flex-col"
            >
              <div className="p-5 border-b border-[#F0D58A]/20 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Heart className="w-5 h-5 text-[#F8FAFC]" />
                  <h2 className="font-sans font-medium text-lg text-[#F8FAFC]">
                    WISHLIST ({wishlistProducts.length})
                  </h2>
                </div>
                <button
                  onClick={() => setWishlistOpen(false)}
                  className="rounded-none p-2 border border-[#F0D58A]/20 text-[#F8FAFC] hover:border-[#F0D58A]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {wishlistProducts.length === 0 ? (
                  <p className="text-center text-[#CBD5E1] text-sm py-16">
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
                      className="p-3.5 bg-[#0B1525] border border-[#F0D58A]/20 hover:border-[#F0D58A] flex items-center gap-3.5 cursor-pointer"
                    >
                      <div className="w-16 h-16 shrink-0 flex items-center justify-center">
                        <ShoeThumbnail3D config={p.defaultConfig} silhouette={p.silhouette} fallbackImage={p.fallbackImage} className="w-full h-full" contactShadow={false} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-sans font-medium text-sm text-[#F8FAFC] truncate">{p.name}</h4>
                        <p className="tabular-nums font-sans text-xs text-[#CBD5E1] mt-0.5">{formatInr(p.priceInr)}</p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWishlist(p.id);
                        }}
                        className="rounded-none p-2 text-[#CBD5E1] hover:text-[#F8FAFC]"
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
            className="fixed inset-0 z-[75] bg-[#02060D]/75 flex items-start justify-center pt-20 px-4"
          >
            <motion.div
              initial={{ y: -12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -12, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#0B1525] border border-[#F0D58A]/20 max-w-2xl w-full p-5"
            >
              <div className="flex items-center gap-3 border-b border-[#F0D58A]/20 pb-3">
                <Search className="w-5 h-5 text-[#F8FAFC]" />
                <input
                  autoFocus
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search AEROX models, running, streetwear, limited drops..."
                  className="flex-1 bg-transparent text-[#F8FAFC] placeholder:text-[#CBD5E1] focus:outline-none text-sm"
                />
                <button
                  onClick={() => setSearchOpen(false)}
                  className="rounded-none p-1.5 border border-[#F0D58A]/20 text-[#F8FAFC] hover:border-[#F0D58A]"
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
                    className="rounded-none w-full p-3 hover:bg-[#040B16] flex items-center justify-between text-left transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 shrink-0 flex items-center justify-center">
                        <ShoeThumbnail3D config={p.defaultConfig} silhouette={p.silhouette} fallbackImage={p.fallbackImage} className="w-full h-full" contactShadow={false} />
                      </div>
                      <div>
                        <div className="font-sans font-medium text-sm text-[#F8FAFC]">{p.name}</div>
                        <div className="font-sans text-[11px] text-[#CBD5E1]">{p.categoryName}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="tabular-nums font-sans text-xs text-[#F8FAFC]">{formatInr(p.priceInr)}</span>
                      <ArrowUpRight className="w-4 h-4 text-[#F8FAFC]" />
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
