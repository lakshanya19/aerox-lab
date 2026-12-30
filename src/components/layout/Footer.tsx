import React from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { useStore } from '../../store/useStore';

export const Footer: React.FC = () => {
  const { navigate } = useStore();

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#050507] pt-16 pb-10">
      <img
        src="/images/shoes/editorial-sole-divider.jpg"
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-[0.07]"
      />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-7 h-7 rounded-md bg-gradient-to-br from-[#FF5500] to-[#B6FF00] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-black" />
              </div>
              <span className="font-display font-extrabold text-xl tracking-tight text-white">
                AEROX LAB
              </span>
            </div>
            <p className="text-zinc-400 text-sm max-w-sm leading-relaxed mb-6">
              Futuristic footwear engineering from Bengaluru to the world. Carbon propulsion,
              bespoke 3D customization, and limited-edition laboratory drops.
            </p>
            <div className="flex items-center gap-4 text-xs font-mono text-zinc-500">
              <span>INR ₹ PRICING</span>
              <span>•</span>
              <span>RAZORPAY SECURED</span>
              <span>•</span>
              <span>PAN-INDIA EXPRESS</span>
            </div>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-mono text-xs uppercase tracking-widest text-zinc-300 mb-4">
              Showroom
            </h4>
            <ul className="space-y-2.5 text-sm text-zinc-400">
              <li>
                <button onClick={() => navigate('showroom')} className="hover:text-white transition-colors">
                  All Sneakers
                </button>
              </li>
              <li>
                <button onClick={() => navigate('customise')} className="hover:text-white transition-colors">
                  3D Custom Studio
                </button>
              </li>
              <li>
                <button onClick={() => navigate('home')} className="hover:text-white transition-colors">
                  Limited Drops
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-mono text-xs uppercase tracking-widest text-zinc-300 mb-4">
              Flagships
            </h4>
            <ul className="space-y-2.5 text-sm text-zinc-400">
              <li>Indiranagar, Bengaluru</li>
              <li>Bandra West, Mumbai</li>
              <li>Khan Market, New Delhi</li>
              <li>CyberHub, Gurugram</li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="font-mono text-xs uppercase tracking-widest text-zinc-300 mb-4">
              Lab Operations
            </h4>
            <button
              onClick={() => navigate('admin')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-zinc-200 transition-all"
            >
              <span>OPEN ADMIN LAB</span>
              <ArrowUpRight className="w-4 h-4 text-[#FF5500]" />
            </button>
            <p className="text-[11px] text-zinc-500 mt-3 leading-relaxed">
              Manage inventory, UK 3–12 stock, pricing, 3D assets, orders & Razorpay settlements.
            </p>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 font-mono">
          <span>© 2026 AEROX LAB FOOTWEAR PVT. LTD. ALL RIGHTS RESERVED.</span>
          <span className="text-[10px]">
            3D scan: <a href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/MaterialsVariantsShoe" target="_blank" rel="noreferrer" className="underline hover:text-zinc-300">Shopify</a> (CC BY 4.0)
          </span>
        </div>
      </div>
    </footer>
  );
};
