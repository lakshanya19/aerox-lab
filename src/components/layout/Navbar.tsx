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
    { label: 'NEW ARRIVAL', page: 'home' },
    { label: 'COLLECTION', page: 'showroom' },
    { label: 'CUSTOMISE', page: 'customise' },
    { label: 'ADMIN LAB', page: 'admin' },
  ];

  const handleNav = (page: ActivePage) => {
    navigate(page);
    setMobileOpen(false);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors ${
        activePage === 'home'
          ? 'bg-gradient-to-b from-black/45 to-transparent'
          : 'border-b border-white/[0.07] bg-[#070709]/80 backdrop-blur-xl'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <button
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 group text-left"
        >
          <div className="w-7 h-7 rounded-md bg-white flex items-center justify-center group-hover:scale-105 transition-transform">
            <Sparkles className="w-4 h-4 text-black" />
          </div>
          <span className="font-display font-extrabold tracking-tight text-lg text-white">
            AEROX
          </span>
        </button>

        {/* Centered Editorial Nav */}
        <nav className="hidden md:flex items-center gap-9">
          {navItems.map((item) => {
            const active = activePage === item.page;
            return (
              <button
                key={item.page}
                onClick={() => handleNav(item.page)}
                className={`relative text-[11px] font-grotesk font-semibold tracking-[0.18em] transition-colors py-1 ${
                  active ? 'text-white' : 'text-white/70 hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#B6FF00]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Minimal Icons */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <button
            onClick={() => setSearchOpen(true)}
            className="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Search sneakers"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            onClick={() => setWishlistOpen(true)}
            className="relative p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Open wishlist"
          >
            <Heart className="w-4 h-4" />
            {wishlist.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#B6FF00]" />
            )}
          </button>

          <button
            onClick={() => setCartOpen(true)}
            className="relative flex items-center gap-1.5 p-2 rounded-lg text-white hover:bg-white/10 transition-colors"
            aria-label="Open shopping bag"
          >
            <ShoppingBag className="w-4 h-4" />
            {itemCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-white text-black font-mono font-bold text-[10px] flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </button>

          <button
            onClick={() => handleNav('admin')}
            className="hidden sm:flex p-2 rounded-lg text-white/75 hover:text-[#B6FF00] hover:bg-white/10 transition-colors"
            title="Admin Lab Dashboard"
            aria-label="Admin Lab Dashboard"
          >
            <Shield className="w-4 h-4" />
          </button>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg text-white hover:bg-white/10"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#0A0A0E]/95 backdrop-blur-xl px-6 py-5 flex flex-col gap-4">
          {navItems.map((item) => (
            <button
              key={item.page}
              onClick={() => handleNav(item.page)}
              className={`text-left text-xs font-mono tracking-widest py-1 ${
                activePage === item.page ? 'text-[#B6FF00]' : 'text-zinc-300'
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
