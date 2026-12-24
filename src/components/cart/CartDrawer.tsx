import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Tag, Trash2, X, ArrowRight } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { formatInr } from '../../utils/format';
import { ShoeThumbnail3D } from '../common/ShoeThumbnail3D';

export const CartDrawer: React.FC = () => {
  const {
    products,
    cart,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    getCartTotals,
    navigate,
    notify,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');
  const totals = getCartTotals();

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    const res = applyCoupon(promoInput);
    notify(res.message, res.ok ? 'success' : 'error');
    if (res.ok) setPromoInput('');
  };

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed right-0 top-0 bottom-0 z-[70] w-full max-w-md bg-[#0B0B10] border-l border-white/10 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#FF5500]" />
                <h2 className="font-display font-bold text-lg text-white">
                  YOUR BAG ({totals.itemCount})
                </h2>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white"
                aria-label="Close bag"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Free Shipping Meter */}
            <div className="px-5 py-3 bg-white/[0.02] border-b border-white/[0.06]">
              <p className="font-mono text-[11px] text-zinc-300">
                {totals.subtotal >= 15000
                  ? '✓ Unlocked FREE Pan-India Express Shipping'
                  : `Add ${formatInr(15000 - totals.subtotal)} more for FREE Express Shipping`}
              </p>
              <div className="w-full h-1 bg-white/10 rounded-full mt-2 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#FF5500] to-[#B6FF00] transition-all duration-300"
                  style={{ width: `${Math.min(100, (totals.subtotal / 15000) * 100)}%` }}
                />
              </div>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-16">
                  <p className="font-grotesk text-zinc-400">Your AEROX bag is empty.</p>
                  <button
                    onClick={() => {
                      setCartOpen(false);
                      navigate('showroom');
                    }}
                    className="mt-4 px-5 py-2.5 rounded-xl bg-[#FF5500] text-black font-mono text-xs font-bold"
                  >
                    EXPLORE SNEAKERS
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-[#121218] border border-white/[0.08] flex gap-3.5"
                  >
                    <div className="w-20 h-20 rounded-xl bg-black/50 flex items-center justify-center shrink-0 p-1">
                      <ShoeThumbnail3D
                        config={item.config}
                        silhouette={item.silhouette}
                        fallbackImage={products.find((p) => p.id === item.productId)?.fallbackImage}
                        className="w-full h-full"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-grotesk font-bold text-sm text-white truncate">
                          {item.name}
                        </h4>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-zinc-500 hover:text-red-400"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="font-mono text-[11px] text-zinc-400 mt-0.5">
                        Size: {item.size} {item.isCustom ? `• ${item.customLabel}` : ''}
                      </p>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-2 bg-black/50 border border-white/10 rounded-lg px-2 py-1">
                          <button
                            onClick={() => updateCartQty(item.id, item.quantity - 1)}
                            className="text-zinc-400 hover:text-white"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-mono text-xs text-white w-5 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateCartQty(item.id, item.quantity + 1)}
                            className="text-zinc-400 hover:text-white"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="font-mono font-semibold text-sm text-white">
                          {formatInr(item.priceInr * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Totals & Checkout */}
            {cart.length > 0 && (
              <div className="p-5 border-t border-white/10 bg-[#0E0E14] space-y-4">
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Promo code (try AEROX10)"
                      className="w-full bg-black/50 border border-white/10 rounded-xl pl-8 pr-3 py-2 text-xs font-mono text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF5500]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-mono text-white"
                  >
                    APPLY
                  </button>
                </form>

                {appliedCoupon && (
                  <div className="flex items-center justify-between text-xs font-mono text-[#B6FF00]">
                    <span>Promo {appliedCoupon} applied</span>
                    <button onClick={removeCoupon} className="text-zinc-400 hover:text-white">
                      Remove
                    </button>
                  </div>
                )}

                <div className="space-y-1.5 text-xs font-mono">
                  <div className="flex justify-between text-zinc-400">
                    <span>Subtotal</span>
                    <span>{formatInr(totals.subtotal)}</span>
                  </div>
                  {totals.discount > 0 && (
                    <div className="flex justify-between text-[#B6FF00]">
                      <span>Discount</span>
                      <span>-{formatInr(totals.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-zinc-400">
                    <span>Shipping</span>
                    <span>{totals.shipping === 0 ? 'FREE' : formatInr(totals.shipping)}</span>
                  </div>
                  <div className="flex justify-between text-white font-bold text-sm pt-2 border-t border-white/10">
                    <span>Total</span>
                    <span>{formatInr(totals.total)}</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setCartOpen(false);
                    navigate('checkout');
                  }}
                  className="w-full py-3.5 rounded-xl bg-[#FF5500] hover:bg-[#ff681d] text-black font-grotesk font-bold text-sm tracking-wide flex items-center justify-center gap-2"
                >
                  <span>PROCEED TO CHECKOUT</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
