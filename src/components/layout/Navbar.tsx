import React, { useState } from 'react';
import { Search, Heart, ShoppingBag, Shield, Menu, X, Sparkles } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { ActivePage } from '../../types';

export const Navbar: React.FC = () => {
  const {
    activePage,
    navigate,
    getCartTotals,
    wishlist,
    setCartOpen,
    setWishlistOpen,
    setSearchOpen,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { itemCount } = getCartTotals();

  const navItems: { label: string; page: ActivePage }[] = [
    { label: 'HOME', page: 'home' },
    { label: 'COLLECTION', page: 'showroom' },
    { label: 'CUSTOMISE', page: 'customise' },
    { label: 'ADMIN LAB', page: 'admin' },
  ];

  const handleNav = (page: ActivePage) => {
    navigate(page);
    setMobileOpen(false);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-white/[0.07] bg-[#070709]/75 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Brand */}
        <button
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 group text-left"
        >
          <div className="w-7 h-7 rounded-md bg-gradient-to-br from-[#FF5500] to-[#B6FF00] flex items-center justify-center shadow-[0_0_20px_rgba(255,85,0,0.4)] group-hover:scale-105 transition-transform">
            <Sparkles className="w-4 h-4 text-black" />
          </div>
          <span className="font-display font-extrabold tracking-tight text-lg text-white">
            AEROX <span className="text-zinc-400 font-grotesk font-medium text-sm">LAB</span>
          </span>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          {navItems.map((item) => {
            const active = activePage === item.page;
            return (
              <button
                key={item.page}
                onClick={() => handleNav(item.page)}
                className={`relative text-xs font-mono tracking-[0.18em] transition-colors py-1 ${
                  active ? 'text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-1 h-[2px] bg-[#FF5500] shadow-[0_0_10px_#FF5500]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => setSearchOpen(true)}
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
            aria-label="Search sneakers"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            onClick={() => setWishlistOpen(true)}
            className="relative p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
            aria-label="Open wishlist"
          >
            <Heart className="w-4 h-4" />
            {wishlist.length > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#B6FF00]" />
            )}
          </button>

          <button
            onClick={() => setCartOpen(true)}
            className="relative flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-white transition-all"
            aria-label="Open shopping bag"
          >
            <ShoppingBag className="w-4 h-4 text-[#FF5500]" />
            <span>{String(itemCount).padStart(2, '0')}</span>
          </button>

          <button
            onClick={() => handleNav('admin')}
            className="hidden sm:flex p-2 rounded-lg text-zinc-400 hover:text-[#B6FF00] hover:bg-white/5 transition-colors"
            title="Admin Lab Dashboard"
            aria-label="Admin Lab Dashboard"
          >
            <Shield className="w-4 h-4" />
          </button>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg text-zinc-300 hover:bg-white/5"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#0A0A0E] px-6 py-5 flex flex-col gap-4">
          {navItems.map((item) => (
            <button
              key={item.page}
              onClick={() => handleNav(item.page)}
              className={`text-left text-sm font-mono tracking-widest py-1 ${
                activePage === item.page ? 'text-[#FF5500]' : 'text-zinc-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
};
