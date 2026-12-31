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
            className="fixed inset-0 z-[60] bg-[#02060D]/70"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed right-0 top-0 bottom-0 z-[70] w-full max-w-md bg-[#0B1525] border-l border-[#F0D58A]/20 flex flex-col"
          >
            {/* Header */}
            <div className="p-5 border-b border-[#F0D58A]/20 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#F8FAFC]" />
                <h2 className="font-sans font-medium text-lg text-[#F8FAFC]">
                  YOUR BAG ({totals.itemCount})
                </h2>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                className="rounded-none p-2 border border-[#F0D58A]/20 text-[#F8FAFC] hover:border-[#F0D58A]"
                aria-label="Close bag"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Free Shipping Meter */}
            <div className="px-5 py-3 bg-[#040B16] border-b border-[#F0D58A]/20">
              <p className="font-sans text-[11px] text-[#F8FAFC]">
                {totals.subtotal >= 15000
                  ? 'Free Pan-India Express Shipping unlocked'
                  : `Add ${formatInr(15000 - totals.subtotal)} more for free express shipping`}
              </p>
              <div className="w-full h-[2px] bg-[#F0D58A]/15 mt-2 overflow-hidden">
                <div
                  className="h-full bg-[#F0D58A] transition-all duration-300"
                  style={{ width: `${Math.min(100, (totals.subtotal / 15000) * 100)}%` }}
                />
              </div>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-16">
                  <p className="font-sans text-[#CBD5E1]">Your AEROX bag is empty.</p>
                  <button
                    onClick={() => {
                      setCartOpen(false);
                      navigate('showroom');
                    }}
                    className="rounded-none mt-4 px-5 py-2.5 border border-[#F0D58A] text-[#F8FAFC] font-sans text-xs font-medium hover:opacity-70"
                  >
                    EXPLORE SNEAKERS
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 bg-[#0B1525] border border-[#F0D58A]/20 flex gap-3.5"
                  >
                    <div className="w-20 h-20 shrink-0 flex items-center justify-center">
                      {item.image ? (
                        <img
                          src={item.image.replace(/\.jpg$/i, '.png')}
                          alt={item.name}
                          className="max-w-full max-h-full w-auto h-auto object-contain"
                        />
                      ) : (
                        <ShoeThumbnail3D
                          config={item.config}
                          silhouette={item.silhouette}
                          fallbackImage={products.find((p) => p.id === item.productId)?.fallbackImage}
                          className="w-full h-full"
                          contactShadow={false}
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-sans font-medium text-sm text-[#F8FAFC] truncate">
                          {item.name}
                        </h4>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="rounded-none text-[#CBD5E1] hover:text-[#F8FAFC]"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="font-sans text-[11px] text-[#CBD5E1] mt-0.5">
                        Size: {item.size} {item.isCustom ? `• ${item.customLabel}` : ''}
                      </p>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-2 border border-[#F0D58A]/20 px-2 py-1">
                          <button
                            onClick={() => updateCartQty(item.id, item.quantity - 1)}
                            className="rounded-none text-[#F8FAFC] hover:opacity-60"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-sans text-xs text-[#F8FAFC] w-5 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateCartQty(item.id, item.quantity + 1)}
                            className="rounded-none text-[#F8FAFC] hover:opacity-60"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="tabular-nums font-sans font-medium text-sm text-[#F8FAFC]">
                          {item.currency === 'EUR'
                            ? `€${item.priceInr * item.quantity}`
                            : formatInr(item.priceInr * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Totals & Checkout */}
            {cart.length > 0 && (
              <div className="p-5 border-t border-[#F0D58A]/20 bg-[#0B1525] space-y-4">
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-[#CBD5E1] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Promo code (try AEROX10)"
                      className="rounded-none w-full bg-[#040B16] border border-[#F0D58A]/20 pl-8 pr-3 py-2 text-xs font-sans text-[#F8FAFC] placeholder:text-[#CBD5E1] focus:outline-none focus:border-[#F0D58A]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-none px-4 py-2 border border-[#F0D58A] bg-transparent text-xs font-sans text-[#F8FAFC] hover:opacity-70"
                  >
                    APPLY
                  </button>
                </form>

                {appliedCoupon && (
                  <div className="flex items-center justify-between text-xs font-sans text-[#F8FAFC]">
                    <span>Promo {appliedCoupon} applied</span>
                    <button onClick={removeCoupon} className="rounded-none underline text-[#CBD5E1]">
                      Remove
                    </button>
                  </div>
                )}

                <div className="space-y-1.5 text-xs font-sans">
                  <div className="flex justify-between text-[#CBD5E1]">
                    <span>Subtotal</span>
                    <span className="tabular-nums text-[#F8FAFC]">{formatInr(totals.subtotal)}</span>
                  </div>
                  {totals.discount > 0 && (
                    <div className="tabular-nums flex justify-between text-[#F8FAFC]">
                      <span>Discount</span>
                      <span>-{formatInr(totals.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#CBD5E1]">
                    <span>Shipping</span>
                    <span className="tabular-nums text-[#F8FAFC]">
                      {totals.shipping === 0 ? 'FREE' : formatInr(totals.shipping)}
                    </span>
                  </div>
                  <div className="tabular-nums flex justify-between text-[#F8FAFC] font-medium text-sm pt-2 border-t border-[#F0D58A]/20">
                    <span>Total</span>
                    <span>
                      {totals.total > 0 ? formatInr(totals.total) : ''}
                      {totals.total > 0 && totals.eurSubtotal > 0 ? ' + ' : ''}
                      {totals.eurSubtotal > 0 ? `€${totals.eurSubtotal}` : ''}
                    </span>
                  </div>
                </div>

                {/* Only solid black buy button in drawer */}
                <button
                  onClick={() => {
                    setCartOpen(false);
                    navigate('checkout');
                  }}
                  className="rounded-none w-full py-3.5 bg-[#FFFFFF] text-[#040B16] hover:opacity-85 font-sans font-medium text-xs tracking-widest uppercase flex items-center justify-center gap-2 transition-opacity"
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
