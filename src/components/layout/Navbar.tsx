import React, { useState } from 'react';
import { ShoppingBag, Menu, X } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { ActivePage } from '../../types';

export const Navbar: React.FC = () => {
  const { activePage, navigate, getCartTotals, setCartOpen } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { itemCount } = getCartTotals();

  const navItems: { label: string; page: ActivePage }[] = [
    { label: 'Collection', page: 'showroom' },
    { label: 'Customise', page: 'customise' },
    { label: 'New Arrival', page: 'home' },
  ];

  const handleNav = (page: ActivePage) => {
    navigate(page);
    setMobileOpen(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#040B16]/90 backdrop-blur-md border-b border-[#F0D58A]/20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-12 flex items-center justify-between">
        {/* Left: AEROX LAB name + essential nav links */}
        <div className="flex items-center gap-7 sm:gap-9">
          <button
            onClick={() => handleNav('home')}
            className="rounded-none font-display font-semibold tracking-[-0.02em] text-[24px] leading-none text-[#F8FAFC] hover:text-[#F0D58A] transition-colors whitespace-nowrap"
          >
            AEROX LAB
          </button>

          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => {
              const active = activePage === item.page;
              return (
                <button
                  key={item.page}
                  onClick={() => handleNav(item.page)}
                  className={`rounded-none text-[14px] font-sans tracking-[-0.01em] transition-colors pb-0.5 ${
                    active
                      ? 'text-[#F0D58A] font-medium border-b border-[#F0D58A]'
                      : 'text-[#CBD5E1] font-normal hover:text-[#F8FAFC]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right: Cart only */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCartOpen(true)}
            className="rounded-none relative flex items-center gap-1.5 text-[#F8FAFC] hover:text-[#F0D58A] transition-colors"
            aria-label="Open shopping bag"
          >
            <ShoppingBag className="w-4 h-4" />
            {itemCount > 0 && (
              <span className="font-sans text-[12px] tabular-nums bg-[#F0D58A] text-[#040B16] px-1.5 py-0.5 leading-none font-medium">
                {itemCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-none md:hidden text-[#F8FAFC] hover:text-[#F0D58A]"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-[#040B16] border-b border-[#F0D58A]/25 px-5 py-4 flex flex-col gap-3">
          {navItems.map((item) => (
            <button
              key={item.page}
              onClick={() => handleNav(item.page)}
              className={`rounded-none text-left text-[14px] tracking-wide ${
                activePage === item.page ? 'text-[#F0D58A] font-medium' : 'text-[#CBD5E1] font-normal'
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
