import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, CreditCard, Lock, ShieldCheck, Truck } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { formatInr } from '../../utils/format';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { Order } from '../../types';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export const CheckoutPage: React.FC = () => {
  const { cart, getCartTotals, createOrder, navigate, notify } = useStore();
  const totals = getCartTotals();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [line1, setLine1] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>('razorpay');
  const [loading, setLoading] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const razorpayKeyId = import.meta.env.VITE_RAZORPAY_KEY_ID as string | undefined;
  const isRazorpayReady = Boolean(
    isSupabaseConfigured &&
      supabase &&
      razorpayKeyId &&
      !razorpayKeyId.includes('your_key_id')
  );

  if (completedOrder) {
    return (
      <div className="min-h-screen pt-28 pb-20 lab-grid px-4">
        <div className="max-w-xl mx-auto glass-panel-bright rounded-3xl p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-[#B6FF00]/15 border border-[#B6FF00]/40 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-8 h-8 text-[#B6FF00]" />
          </div>
          <p className="font-mono text-xs text-[#B6FF00] uppercase tracking-widest">
            ORDER CONFIRMED
          </p>
          <h1 className="font-display font-extrabold text-3xl text-white mt-2">
            {completedOrder.orderNumber}
          </h1>
          <p className="text-sm text-zinc-400 mt-3">
            Thank you, {completedOrder.customerName}. Your AEROX order has been queued in our
            Bengaluru lab for dispatch to {completedOrder.shippingAddress.city}.
          </p>

          <div className="mt-6 p-4 rounded-2xl bg-black/50 border border-white/10 text-left text-xs font-mono space-y-2">
            <div className="flex justify-between text-zinc-400">
              <span>Payment Method</span>
              <span className="text-white uppercase">{completedOrder.paymentMethod}</span>
            </div>
            <div className="flex justify-between text-zinc-400">
              <span>Payment Status</span>
              <span className="text-[#B6FF00] uppercase">{completedOrder.paymentStatus}</span>
            </div>
            <div className="flex justify-between text-zinc-400">
              <span>Total Amount</span>
              <span className="text-white font-bold">{formatInr(completedOrder.totalInr)}</span>
            </div>
          </div>

          <button
            onClick={() => navigate('home')}
            className="mt-7 w-full py-3.5 rounded-xl bg-[#FF5500] text-black font-grotesk font-bold text-sm"
          >
            RETURN TO SHOWROOM
          </button>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen pt-28 pb-20 lab-grid px-4 text-center">
        <div className="max-w-md mx-auto glass-panel rounded-3xl p-8">
          <h1 className="font-display font-bold text-2xl text-white">Your Bag is Empty</h1>
          <p className="text-sm text-zinc-400 mt-2">Add a pair from the showroom before checking out.</p>
          <button
            onClick={() => navigate('showroom')}
            className="mt-6 px-6 py-3 rounded-xl bg-[#FF5500] text-black font-grotesk font-bold text-sm"
          >
            EXPLORE COLLECTION
          </button>
        </div>
      </div>
    );
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (paymentMethod === 'razorpay') {
      if (!isRazorpayReady || !supabase) {
        setErrorMsg(
          'Razorpay server credentials (VITE_RAZORPAY_KEY_ID + Supabase Edge Functions) are not configured in .env. Please configure them for live Razorpay payments, or select Cash on Delivery (COD) below.'
        );
        return;
      }

      setLoading(true);
      try {
        const loaded = await loadRazorpayScript();
        if (!loaded || !window.Razorpay) {
          throw new Error('Failed to load Razorpay Checkout SDK.');
        }

        // 1. Create order on server via Supabase Edge Function
        const { data: rzpOrder, error: fnErr } = await supabase.functions.invoke(
          'create-razorpay-order',
          {
            body: {
              amountInr: totals.total,
              receipt: `ax_${Date.now()}`,
              notes: { customerEmail: email },
            },
          }
        );

        if (fnErr || !rzpOrder?.id) {
          throw new Error(fnErr?.message || 'Could not initialize Razorpay order.');
        }

        // 2. Create pending local/DB order (never marked paid until server verifies HMAC signature)
        const pendingOrder = await createOrder({
          customerName: name,
          customerEmail: email,
          customerPhone: phone,
          shippingAddress: { line1, city, state, pincode },
          paymentMethod: 'razorpay',
          paymentStatus: 'awaiting_verification',
          razorpayOrderId: rzpOrder.id,
        });

        // 3. Open Razorpay Checkout Modal
        const rzp = new window.Razorpay({
          key: razorpayKeyId,
          amount: rzpOrder.amount,
          currency: 'INR',
          name: 'AEROX LAB',
          description: `Order ${pendingOrder.orderNumber}`,
          order_id: rzpOrder.id,
          prefill: { name, email, contact: phone },
          theme: { color: '#FF5500' },
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            const { data: verifyData, error: verifyErr } = await supabase!.functions.invoke(
              'verify-razorpay-payment',
              {
                body: {
                  orderId: pendingOrder.id,
                  ...response,
                },
              }
            );
            if (verifyErr || !verifyData?.verified) {
              setErrorMsg('Payment signature verification failed. Contact support.');
              return;
            }
            setCompletedOrder({
              ...pendingOrder,
              paymentStatus: 'paid',
              razorpayPaymentId: response.razorpay_payment_id,
            });
          },
        });
        rzp.open();
      } catch (err) {
        setErrorMsg((err as Error).message);
      } finally {
        setLoading(false);
      }
      return;
    }

    // Cash on Delivery (COD) flow
    setLoading(true);
    const order = await createOrder({
      customerName: name,
      customerEmail: email,
      customerPhone: phone,
      shippingAddress: { line1, city, state, pincode },
      paymentMethod: 'cod',
      paymentStatus: 'pending',
    });
    setLoading(false);
    setCompletedOrder(order);
    notify(`Order ${order.orderNumber} placed!`);
  };

  return (
    <div className="min-h-screen pt-24 pb-20 lab-grid">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <button
          onClick={() => navigate('showroom')}
          className="inline-flex items-center gap-2 text-xs font-mono text-zinc-400 hover:text-white mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>CONTINUE SHOPPING</span>
        </button>

        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-white mb-8">
          SECURE CHECKOUT
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Shipping + Payment Form */}
          <form onSubmit={handlePlaceOrder} className="lg:col-span-7 space-y-6">
            <div className="glass-panel rounded-2xl p-6 space-y-4">
              <h2 className="font-grotesk font-bold text-lg text-white">
                1. Delivery Coordinates (India)
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  className="bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF5500]"
                />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address"
                  className="bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF5500]"
                />
              </div>

              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Mobile Number (+91)"
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF5500]"
              />

              <input
                required
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
                placeholder="Street Address, Building, Apartment"
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF5500]"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  className="bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF5500]"
                />
                <input
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="State"
                  className="bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF5500]"
                />
                <input
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="PIN Code"
                  className="bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF5500]"
                />
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-6 space-y-4">
              <h2 className="font-grotesk font-bold text-lg text-white">2. Payment Gateway</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('razorpay')}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    paymentMethod === 'razorpay'
                      ? 'border-[#FF5500] bg-[#FF5500]/10'
                      : 'border-white/10 bg-white/[0.02]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-white font-grotesk font-bold text-sm">
                    <CreditCard className="w-4 h-4 text-[#FF5500]" />
                    <span>Razorpay (UPI / Cards / NetBanking)</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-1">
                    {isRazorpayReady
                      ? 'Live Razorpay Checkout + HMAC verification'
                      : 'Requires VITE_RAZORPAY_KEY_ID & Supabase'}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    paymentMethod === 'cod'
                      ? 'border-[#B6FF00] bg-[#B6FF00]/10'
                      : 'border-white/10 bg-white/[0.02]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-white font-grotesk font-bold text-sm">
                    <Truck className="w-4 h-4 text-[#B6FF00]" />
                    <span>Cash / UPI on Delivery</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-1">
                    Pay at your doorstep across India
                  </p>
                </button>
              </div>

              {errorMsg && (
                <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl bg-[#FF5500] hover:bg-[#ff681d] text-black font-grotesk font-bold text-sm tracking-wide flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Lock className="w-4 h-4" />
                <span>
                  {loading
                    ? 'PROCESSING...'
                    : paymentMethod === 'razorpay'
                      ? `PAY ${formatInr(totals.total)} VIA RAZORPAY`
                      : `PLACE COD ORDER — ${formatInr(totals.total)}`}
                </span>
              </button>

              <p className="text-[11px] font-mono text-zinc-500 flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#B6FF00]" />
                <span>Zero card data stored locally. Server-verified Razorpay architecture.</span>
              </p>
            </div>
          </form>

          {/* Order Summary */}
          <div className="lg:col-span-5 glass-panel rounded-2xl p-6 space-y-4">
            <h2 className="font-grotesk font-bold text-lg text-white">Order Summary</h2>
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={item.id} className="flex justify-between items-center text-sm border-b border-white/[0.06] pb-3">
                  <div>
                    <div className="font-grotesk font-semibold text-white">{item.name}</div>
                    <div className="font-mono text-[11px] text-zinc-400">
                      {item.size} × {item.quantity}
                    </div>
                  </div>
                  <span className="font-mono text-white">
                    {formatInr(item.priceInr * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-2 text-xs font-mono">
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
              <div className="flex justify-between text-white font-bold text-base pt-3 border-t border-white/10">
                <span>Total (INR)</span>
                <span>{formatInr(totals.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
