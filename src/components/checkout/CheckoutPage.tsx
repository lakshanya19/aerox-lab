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
      <div className="min-h-screen pt-24 pb-20 bg-[#040B16] px-4">
        <div className="max-w-xl mx-auto bg-[#0B1525] border border-[#F0D58A]/20 p-8 text-center">
          <div className="w-14 h-14 border border-[#F0D58A] flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-7 h-7 text-[#F8FAFC]" />
          </div>
          <p className="font-sans text-xs text-[#CBD5E1] uppercase tracking-widest">
            ORDER CONFIRMED
          </p>
          <h1 className="font-sans font-medium text-3xl text-[#F8FAFC] mt-2">
            {completedOrder.orderNumber}
          </h1>
          <p className="text-sm text-[#CBD5E1] mt-3">
            Thank you, {completedOrder.customerName}. Your AEROX order has been queued in our
            Bengaluru lab for dispatch to {completedOrder.shippingAddress.city}.
          </p>

          <div className="mt-6 p-4 bg-[#040B16] border border-[#F0D58A]/20 text-left text-xs font-sans space-y-2">
            <div className="flex justify-between text-[#CBD5E1]">
              <span>Payment Method</span>
              <span className="text-[#F8FAFC] uppercase">{completedOrder.paymentMethod}</span>
            </div>
            <div className="flex justify-between text-[#CBD5E1]">
              <span>Payment Status</span>
              <span className="text-[#F8FAFC] uppercase">{completedOrder.paymentStatus}</span>
            </div>
            <div className="tabular-nums flex justify-between text-[#F8FAFC] font-medium">
              <span>Total Amount</span>
              <span>{formatInr(completedOrder.totalInr)}</span>
            </div>
          </div>

          <button
            onClick={() => navigate('home')}
            className="rounded-none mt-7 w-full py-3.5 border border-[#F0D58A] text-[#F8FAFC] hover:opacity-70 font-sans font-medium text-xs tracking-widest uppercase"
          >
            RETURN TO SHOWROOM
          </button>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen pt-24 pb-20 bg-[#040B16] px-4 text-center">
        <div className="max-w-md mx-auto bg-[#0B1525] border border-[#F0D58A]/20 p-8">
          <h1 className="font-sans font-medium text-2xl text-[#F8FAFC]">Your Bag is Empty</h1>
          <p className="text-sm text-[#CBD5E1] mt-2">Add a pair from the showroom before checking out.</p>
          <button
            onClick={() => navigate('showroom')}
            className="rounded-none mt-6 px-6 py-3 border border-[#F0D58A] text-[#F8FAFC] font-sans font-medium text-xs uppercase tracking-widest"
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
        if (!loaded || !window.Razorpay) throw new Error('Failed to load Razorpay Checkout SDK.');

        const { data: rzpOrder, error: fnErr } = await supabase.functions.invoke(
          'create-razorpay-order',
          { body: { amountInr: totals.total, receipt: `ax_${Date.now()}`, notes: { customerEmail: email } } }
        );
        if (fnErr || !rzpOrder?.id) throw new Error(fnErr?.message || 'Could not initialize Razorpay order.');

        const pendingOrder = await createOrder({
          customerName: name,
          customerEmail: email,
          customerPhone: phone,
          shippingAddress: { line1, city, state, pincode },
          paymentMethod: 'razorpay',
          paymentStatus: 'awaiting_verification',
          razorpayOrderId: rzpOrder.id,
        });

        const rzp = new window.Razorpay({
          key: razorpayKeyId,
          amount: rzpOrder.amount,
          currency: 'INR',
          name: 'AEROX LAB',
          description: `Order ${pendingOrder.orderNumber}`,
          order_id: rzpOrder.id,
          prefill: { name, email, contact: phone },
          theme: { color: '#0B0B0B' },
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            const { data: verifyData, error: verifyErr } = await supabase!.functions.invoke(
              'verify-razorpay-payment',
              { body: { orderId: pendingOrder.id, ...response } }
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
    <div className="min-h-screen pt-20 pb-20 bg-[#040B16] text-[#F8FAFC]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <button
          onClick={() => navigate('showroom')}
          className="rounded-none inline-flex items-center gap-2 text-xs font-sans text-[#CBD5E1] hover:text-[#F8FAFC] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>CONTINUE SHOPPING</span>
        </button>

        <h1 className="font-sans font-medium text-3xl sm:text-4xl text-[#F8FAFC] mb-8">
          SECURE CHECKOUT
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form onSubmit={handlePlaceOrder} className="lg:col-span-7 space-y-6">
            <div className="bg-[#0B1525] border border-[#F0D58A]/20 p-6 space-y-4">
              <h2 className="font-sans font-medium text-lg text-[#F8FAFC]">
                1. Delivery Coordinates (India)
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  className="rounded-none bg-[#040B16] border border-[#F0D58A]/20 px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-[#CBD5E1] focus:outline-none focus:border-[#F0D58A]"
                />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address"
                  className="rounded-none bg-[#040B16] border border-[#F0D58A]/20 px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-[#CBD5E1] focus:outline-none focus:border-[#F0D58A]"
                />
              </div>

              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Mobile Number (+91)"
                className="rounded-none w-full bg-[#040B16] border border-[#F0D58A]/20 px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-[#CBD5E1] focus:outline-none focus:border-[#F0D58A]"
              />

              <input
                required
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
                placeholder="Street Address, Building, Apartment"
                className="rounded-none w-full bg-[#040B16] border border-[#F0D58A]/20 px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-[#CBD5E1] focus:outline-none focus:border-[#F0D58A]"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  className="rounded-none bg-[#040B16] border border-[#F0D58A]/20 px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-[#CBD5E1] focus:outline-none focus:border-[#F0D58A]"
                />
                <input
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="State"
                  className="rounded-none bg-[#040B16] border border-[#F0D58A]/20 px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-[#CBD5E1] focus:outline-none focus:border-[#F0D58A]"
                />
                <input
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="PIN Code"
                  className="rounded-none bg-[#040B16] border border-[#F0D58A]/20 px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-[#CBD5E1] focus:outline-none focus:border-[#F0D58A]"
                />
              </div>
            </div>

            <div className="bg-[#0B1525] border border-[#F0D58A]/20 p-6 space-y-4">
              <h2 className="font-sans font-medium text-lg text-[#F8FAFC]">2. Payment Gateway</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('razorpay')}
                  className={`rounded-none p-4 border text-left transition-colors ${
                    paymentMethod === 'razorpay'
                      ? 'border-[#F0D58A] border-2 bg-[#040B16]'
                      : 'border-[#F0D58A]/20 bg-[#0B1525]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-[#F8FAFC] font-sans font-medium text-sm">
                    <CreditCard className="w-4 h-4 text-[#F8FAFC]" />
                    <span>Razorpay (UPI / Cards / NetBanking)</span>
                  </div>
                  <p className="text-[11px] text-[#CBD5E1] mt-1">
                    {isRazorpayReady
                      ? 'Live Razorpay Checkout + HMAC verification'
                      : 'Requires VITE_RAZORPAY_KEY_ID & Supabase'}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`rounded-none p-4 border text-left transition-colors ${
                    paymentMethod === 'cod'
                      ? 'border-[#F0D58A] border-2 bg-[#040B16]'
                      : 'border-[#F0D58A]/20 bg-[#0B1525]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-[#F8FAFC] font-sans font-medium text-sm">
                    <Truck className="w-4 h-4 text-[#F8FAFC]" />
                    <span>Cash / UPI on Delivery</span>
                  </div>
                  <p className="text-[11px] text-[#CBD5E1] mt-1">
                    Pay at your doorstep across India
                  </p>
                </button>
              </div>

              {errorMsg && (
                <div className="p-3.5 bg-[#040B16] border border-[#F0D58A] text-xs text-[#F8FAFC]">
                  {errorMsg}
                </div>
              )}

              {/* Only solid black buy button on checkout page */}
              <button
                type="submit"
                disabled={loading}
                className="rounded-none w-full py-4 bg-[#FFFFFF] text-[#040B16] hover:opacity-85 font-sans font-medium text-xs tracking-widest uppercase flex items-center justify-center gap-2 disabled:opacity-50"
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

              <p className="text-[11px] font-sans text-[#CBD5E1] flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#F8FAFC]" />
                <span>Zero card data stored locally. Server-verified Razorpay architecture.</span>
              </p>
            </div>
          </form>

          <div className="lg:col-span-5 bg-[#0B1525] border border-[#F0D58A]/20 p-6 space-y-4">
            <h2 className="font-sans font-medium text-lg text-[#F8FAFC]">Order Summary</h2>
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between items-center text-sm border-b border-[#F0D58A]/20 pb-3"
                >
                  <div>
                    <div className="font-sans font-medium text-[#F8FAFC]">{item.name}</div>
                    <div className="font-sans text-[11px] text-[#CBD5E1]">
                      {item.size} × {item.quantity}
                    </div>
                  </div>
                  <span className="tabular-nums font-sans text-[#F8FAFC]">
                    {formatInr(item.priceInr * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-2 text-xs font-sans">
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
              <div className="tabular-nums flex justify-between text-[#F8FAFC] font-medium text-base pt-3 border-t border-[#F0D58A]/20">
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
