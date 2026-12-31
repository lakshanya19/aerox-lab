import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useStore } from '../../store/useStore';

export const Footer: React.FC = () => {
  const { navigate, setSearchOpen, setWishlistOpen, wishlist } = useStore();

  return (
    <footer className="border-t border-[#F0D58A]/25 bg-[#030811] text-[#F8FAFC] pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#FFFFFF]/12">
          <div className="md:col-span-5">
            <div className="font-display font-semibold text-[24px] tracking-[-0.02em] leading-none text-[#F8FAFC] mb-4">
              AEROX LAB
            </div>
            <p className="text-[#CBD5E1] text-sm max-w-sm leading-relaxed mb-6">
              Footwear engineering from Bengaluru to the world. Carbon propulsion, bespoke
              customisation, and limited-edition laboratory drops.
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs font-sans text-[#F0D58A]">
              <span>INR ₹ PRICING</span>
              <span>•</span>
              <span>RAZORPAY SECURED</span>
              <span>•</span>
              <span>PAN-INDIA EXPRESS</span>
            </div>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-sans text-xs uppercase tracking-widest text-[#F0D58A] mb-4">
              Showroom
            </h4>
            <ul className="space-y-2.5 text-sm text-[#CBD5E1]">
              <li>
                <button
                  onClick={() => navigate('showroom')}
                  className="rounded-none hover:text-[#F8FAFC] transition-colors"
                >
                  All Sneakers
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('customise')}
                  className="rounded-none hover:text-[#F8FAFC] transition-colors"
                >
                  Custom Studio
                </button>
              </li>
              <li>
                <button
                  onClick={() => setSearchOpen(true)}
                  className="rounded-none hover:text-[#F8FAFC] transition-colors"
                >
                  Search
                </button>
              </li>
              <li>
                <button
                  onClick={() => setWishlistOpen(true)}
                  className="rounded-none hover:text-[#F8FAFC] transition-colors"
                >
                  Wishlist ({wishlist.length})
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('admin')}
                  className="rounded-none hover:text-[#F8FAFC] transition-colors"
                >
                  Account &amp; Admin
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-sans text-xs uppercase tracking-widest text-[#F0D58A] mb-4">
              Flagships
            </h4>
            <ul className="space-y-2.5 text-sm text-[#CBD5E1]">
              <li>Indiranagar, Bengaluru</li>
              <li>Bandra West, Mumbai</li>
              <li>Khan Market, New Delhi</li>
              <li>CyberHub, Gurugram</li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="font-sans text-xs uppercase tracking-widest text-[#F0D58A] mb-4">
              Lab Operations
            </h4>
            <button
              onClick={() => navigate('admin')}
              className="rounded-none w-full flex items-center justify-between px-4 py-3 bg-[#0B1525] border border-[#F0D58A]/45 hover:bg-[#FFFFFF] hover:text-[#040B16] text-xs font-sans text-[#F8FAFC] transition-colors"
            >
              <span>OPEN ADMIN LAB</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
            <p className="text-[11px] text-[#CBD5E1]/85 mt-3 leading-relaxed">
              Manage inventory, UK 3–12 stock, pricing, 3D assets, orders &amp; Razorpay settlements.
            </p>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#CBD5E1] font-sans">
          <span>© 2026 AEROX LAB FOOTWEAR PVT. LTD. ALL RIGHTS RESERVED.</span>
          <span className="text-[10px]">
            3D scan:{' '}
            <a
              href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/MaterialsVariantsShoe"
              target="_blank"
              rel="noreferrer"
              className="underline text-[#F0D58A]"
            >
              Shopify
            </a>{' '}
            (CC BY 4.0)
          </span>
        </div>
      </div>
    </footer>
  );
};
