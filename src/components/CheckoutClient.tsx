'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Banknote,
  Building2,
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
} from 'lucide-react';
import { formatINR, localImagePath } from '@/lib/format';
import { useCart } from './CartContext';

type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod';

interface RazorpaySuccess {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (event: 'payment.failed', cb: (resp: { error?: { description?: string } }) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

const RAZORPAY_SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${RAZORPAY_SCRIPT}"]`);
    const script = existing || document.createElement('script');
    script.addEventListener('load', () => resolve(Boolean(window.Razorpay)));
    script.addEventListener('error', () => resolve(false));
    if (!existing) {
      script.src = RAZORPAY_SCRIPT;
      script.async = true;
      document.body.appendChild(script);
    }
  });
}

interface PlacedOrder {
  orderId: string;
  shopifyOrderId?: string | null;
  shopifyOrderName?: string | null;
  createdAt: string;
  status: string;
  customer: { fullName: string; email: string; phone: string };
  shippingAddress: {
    address: string;
    apartment: string;
    city: string;
    state: string;
    pincode: string;
  };
  payment: { method: string; detail: string; razorpayPaymentId?: string };
  items: Array<{
    title: string;
    variant: string | null;
    quantity: number;
    price: number;
    lineTotal: number;
    image: string;
  }>;
  totals: {
    mrpTotal: number;
    subtotal: number;
    discount: number;
    shipping: number;
    grandTotal: number;
    currency: string;
  };
}

export default function CheckoutClient() {
  const { cart, applyDiscount, refreshCart, isBusy } = useCart();

  // Contact & shipping
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [apartment, setApartment] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');
  const [pinStatus, setPinStatus] = useState<string | null>(null);

  // Payment
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');

  // Coupon
  const [coupon, setCoupon] = useState('');
  const [couponMsg, setCouponMsg] = useState<string | null>(null);

  // Submission
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null);

  const activeCodes = (cart.discount_codes || []).filter((d) => d.applicable).map((d) => d.code);
  const priceDiscount = Math.max(0, cart.mrp_total_price - cart.original_total_price);
  const couponDiscount = Math.max(0, cart.total_discount);

  async function handlePincodeBlur(pinVal: string) {
    const clean = pinVal.trim();
    if (!/^[1-9][0-9]{5}$/.test(clean)) {
      setPinStatus(null);
      return;
    }
    try {
      const res = await fetch(`/api/pincode?pincode=${clean}`);
      const data = await res.json();
      if (res.ok && data.serviceable) {
        const d = new Date();
        d.setDate(d.getDate() + (data.days || 5));
        const eta = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
        setPinStatus(`✓ Delivery by ${eta} · ${data.cod ? 'COD available' : 'Prepaid only'}`);
      }
    } catch {
      // ignore
    }
  }

  async function handleCouponSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!coupon.trim()) return;
    setCouponMsg(null);
    const res = await applyDiscount(coupon.trim());
    if (!res.ok) setCouponMsg(res.error || 'Invalid coupon.');
    else setCoupon('');
  }

  async function submitOrder(payment?: RazorpaySuccess) {
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        phone,
        fullName,
        address,
        apartment,
        city,
        state: stateName,
        pincode,
        paymentMethod,
        razorpayOrderId: payment?.razorpay_order_id,
        razorpayPaymentId: payment?.razorpay_payment_id,
        razorpaySignature: payment?.razorpay_signature,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      throw new Error(data.error || 'Unable to place order.');
    }
    setPlacedOrder({
      ...data.order,
      shopifyOrderId: data.shopifyOrderId ?? data.order?.shopifyOrderId ?? null,
      shopifyOrderName: data.shopifyOrderName ?? data.order?.shopifyOrderName ?? null,
    });
    await refreshCart();
  }

  async function startOnlinePayment() {
    const [scriptOk, orderRes] = await Promise.all([
      loadRazorpayScript(),
      fetch('/api/payments/razorpay/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, phone, fullName, address, apartment, city, state: stateName, pincode }),
      }),
    ]);
    const rzp = await orderRes.json();
    if (!orderRes.ok) throw new Error(rzp.error || 'Could not start the payment.');
    if (!scriptOk || !window.Razorpay) {
      throw new Error('Could not load the payment window. Check your connection and try again.');
    }

    await new Promise<void>((resolve, reject) => {
      const checkout = new window.Razorpay!({
        key: rzp.keyId,
        order_id: rzp.razorpayOrderId,
        amount: rzp.amount,
        currency: rzp.currency,
        name: 'MS Watches',
        description: `Order ${rzp.receipt}`,
        prefill: { name: fullName, email, contact: phone, method: paymentMethod },
        theme: { color: '#232325' },
        handler: (resp: RazorpaySuccess) => {
          submitOrder(resp).then(resolve, reject);
        },
        modal: {
          ondismiss: () => reject(new Error('Payment was cancelled. Your cart is still saved.')),
        },
      });
      checkout.on('payment.failed', (resp) => {
        setError(resp.error?.description || 'Payment failed. Please try another method.');
      });
      checkout.open();
    });
  }

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!/^[1-9][0-9]{5}$/.test(pincode.trim())) {
      setError('Please enter a valid 6-digit pincode.');
      return;
    }

    setSubmitting(true);
    try {
      if (paymentMethod === 'cod') {
        await submitOrder();
      } else {
        await startOnlinePayment();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed.');
    } finally {
      setSubmitting(false);
    }
  }

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-10 w-10 text-emerald-600" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                  Order Confirmed
                </p>
                <h1 className="text-2xl font-bold text-neutral-900">
                  Thank you, {placedOrder.customer.fullName}!
                </h1>
              </div>
            </div>
            <div className="rounded-xl bg-white px-4 py-2 text-right shadow-sm">
              <p className="text-[11px] font-semibold text-neutral-500">Order ID</p>
              <p className="text-sm font-extrabold text-neutral-900">{placedOrder.orderId}</p>
              {placedOrder.shopifyOrderName && (
                <p
                  className="mt-1 text-[11px] font-semibold text-emerald-700"
                  title={placedOrder.shopifyOrderId || undefined}
                >
                  Shopify Order {placedOrder.shopifyOrderName}
                </p>
              )}
            </div>
          </div>
          <p className="mt-3 text-sm text-neutral-700">
            Status: <span className="font-bold">{placedOrder.status}</span> · Confirmation sent to{' '}
            <span className="font-semibold">{placedOrder.customer.email}</span>
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-2 text-sm">
            <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
              Shipping Details
            </h2>
            <p className="font-bold text-neutral-900">{placedOrder.customer.fullName}</p>
            <p className="text-neutral-600">
              {placedOrder.shippingAddress.address}
              {placedOrder.shippingAddress.apartment
                ? `, ${placedOrder.shippingAddress.apartment}`
                : ''}
            </p>
            <p className="text-neutral-600">
              {placedOrder.shippingAddress.city}, {placedOrder.shippingAddress.state} -{' '}
              {placedOrder.shippingAddress.pincode}
            </p>
            <p className="text-neutral-600">Phone: {placedOrder.customer.phone}</p>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-2 text-sm">
            <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
              Payment Details
            </h2>
            <p className="font-bold uppercase text-neutral-900">{placedOrder.payment.method}</p>
            <p className="text-neutral-600">{placedOrder.payment.detail}</p>
            <p className="pt-2 text-base font-extrabold text-neutral-900">
              Total Paid: {formatINR(placedOrder.totals.grandTotal)}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
            Items Ordered
          </h2>
          <div className="mt-3 divide-y divide-neutral-100">
            {placedOrder.items.map((it, idx) => (
              <div key={idx} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div className="flex items-center gap-3">
                  {it.image && (
                    <img
                      src={localImagePath(it.image)}
                      alt={it.title}
                      className="h-12 w-12 rounded-lg border border-neutral-200 object-cover"
                    />
                  )}
                  <div>
                    <p className="font-bold text-neutral-900">{it.title}</p>
                    <p className="text-xs text-neutral-500">
                      Qty: {it.quantity}
                      {it.variant ? ` · ${it.variant}` : ''}
                    </p>
                  </div>
                </div>
                <span className="font-bold text-neutral-900">{formatINR(it.lineTotal)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/collections/all"
            className="rounded-full bg-[#232325] px-7 py-3 text-sm font-bold text-[#faf7f2] transition hover:bg-[#38383c]"
          >
            Continue Shopping
          </Link>
          <Link
            href="/pages/order-tracking"
            className="rounded-full border border-[#e6dccb] bg-white px-7 py-3 text-sm font-bold text-[#232325] transition hover:border-[#232325] hover:bg-[#faf7f2]"
          >
            Track Order
          </Link>
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-lg py-20 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100 text-neutral-700">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-neutral-900">Your cart is empty</h1>
        <p className="mt-1 text-sm text-neutral-500">Add a watch to your cart before checking out.</p>
        <Link
          href="/collections/all"
          className="mt-6 inline-block rounded-full bg-[#232325] px-7 py-3 text-sm font-bold text-[#faf7f2] transition hover:bg-[#38383c]"
        >
          Browse Watches
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Left: Checkout & Payment Form */}
      <form id="checkout-form" onSubmit={handlePlaceOrder} className="lg:col-span-7 space-y-6">
        {/* Contact Details */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-bold text-neutral-900">1. Contact Details</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-neutral-700">Email Address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-neutral-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-700">Mobile Number *</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className="mt-1 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-neutral-900 focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Shipping Address */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-neutral-900">2. Delivery Address</h2>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
              <MapPin className="h-3.5 w-3.5" /> Free Pan-India Shipping
            </span>
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-700">Full Name *</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Recipient full name"
              className="mt-1 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-neutral-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-700">
              Street Address / House No. *
            </label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House/Flat No., Street, Locality"
              className="mt-1 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-neutral-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-700">
              Landmark / Apartment (Optional)
            </label>
            <input
              type="text"
              value={apartment}
              onChange={(e) => setApartment(e.target.value)}
              placeholder="Near park, building name, etc."
              className="mt-1 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-neutral-900 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold text-neutral-700">Pincode *</label>
              <input
                type="text"
                required
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(e) => {
                  const v = e.target.value.replace(/\D/g, '').slice(0, 6);
                  setPincode(v);
                  if (v.length === 6) handlePincodeBlur(v);
                }}
                placeholder="6-digit PIN"
                className="mt-1 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-neutral-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-700">City *</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                className="mt-1 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-neutral-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-700">State *</label>
              <input
                type="text"
                required
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="State"
                className="mt-1 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-neutral-900 focus:outline-none"
              />
            </div>
          </div>
          {pinStatus && <p className="text-xs font-semibold text-emerald-700">{pinStatus}</p>}
        </section>

        {/* Payment Details */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-neutral-900">3. Payment Details</h2>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-500">
              <Lock className="h-3.5 w-3.5" /> 256-bit Encrypted
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {(
              [
                { id: 'upi', label: 'UPI / QR', icon: Smartphone },
                { id: 'card', label: 'Card', icon: CreditCard },
                { id: 'netbanking', label: 'NetBanking', icon: Building2 },
                { id: 'cod', label: 'Cash on Delivery', icon: Banknote },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const active = paymentMethod === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPaymentMethod(id)}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs font-bold transition ${
                    active
                      ? 'border-[#232325] bg-[#f5efe6] text-[#232325]'
                      : 'border-[#e6dccb] bg-white text-neutral-700 hover:border-[#232325]/50'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {paymentMethod !== 'cod' && (
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-xs text-neutral-700 space-y-2">
              <p>
                You&apos;ll pay securely in the Razorpay window after clicking{' '}
                <span className="font-bold">Pay &amp; Place Order</span>.{' '}
                {paymentMethod === 'upi'
                  ? 'Use any UPI app: Google Pay, PhonePe, Paytm or BHIM.'
                  : paymentMethod === 'card'
                  ? 'Visa, Mastercard, RuPay and American Express cards are accepted.'
                  : 'All major Indian banks are supported.'}
              </p>
              <p className="text-neutral-500">We never see or store your card or bank details.</p>
            </div>
          )}

          {paymentMethod === 'cod' && (
            <div className="rounded-xl border border-[#e6dccb] bg-[#f5efe6] p-4 text-xs text-[#232325]">
              Pay with cash or UPI upon delivery at your doorstep.
            </div>
          )}
        </section>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || isBusy}
          className="w-full rounded-full bg-[#232325] py-4 text-base font-bold text-[#faf7f2] shadow-sm transition hover:bg-[#38383c] disabled:opacity-50 lg:hidden"
        >
          {submitting ? 'Placing Order...' : `Pay & Place Order (${formatINR(cart.total_price)})`}
        </button>
      </form>

      {/* Right: Order Summary */}
      <div className="lg:col-span-5">
        <div className="sticky top-24 rounded-2xl border border-[#e6dccb] bg-[#faf7f2] p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#e6dccb] pb-3">
            <h2 className="text-lg font-bold text-neutral-900">
              Order Summary ({cart.item_count})
            </h2>
            <Link href="/cart" className="text-xs font-semibold text-neutral-600 underline">
              Edit Cart
            </Link>
          </div>

          <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
            {cart.items.map((item) => (
              <div key={item.key} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="relative h-14 w-14 shrink-0 rounded-lg border border-neutral-200 bg-white">
                    {item.image && (
                      <img
                        src={localImagePath(item.image)}
                        alt={item.product_title}
                        className="h-full w-full rounded-lg object-cover"
                      />
                    )}
                    <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#232325] px-1 text-[10px] font-bold text-[#faf7f2]">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="line-clamp-2 text-xs font-bold text-neutral-900">
                      {item.product_title}
                    </p>
                    {item.variant_title && (
                      <p className="text-[11px] text-neutral-500">{item.variant_title}</p>
                    )}
                  </div>
                </div>
                <span className="shrink-0 text-xs font-bold text-neutral-900">
                  {formatINR(item.final_line_price)}
                </span>
              </div>
            ))}
          </div>

          <form onSubmit={handleCouponSubmit} className="flex gap-2 border-t border-neutral-200 pt-4">
            <input
              type="text"
              value={coupon}
              onChange={(e) => setCoupon(e.target.value.toUpperCase())}
              placeholder="Discount code (WELCOME10)"
              className="flex-1 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs font-semibold uppercase"
            />
            <button
              type="submit"
              disabled={isBusy}
              className="rounded-lg bg-[#232325] px-4 py-2 text-xs font-bold text-[#faf7f2] transition hover:bg-[#38383c]"
            >
              Apply
            </button>
          </form>
          {couponMsg && <p className="text-xs font-medium text-red-600">{couponMsg}</p>}
          {activeCodes.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {activeCodes.map((c) => (
                <span
                  key={c}
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800"
                >
                  {c}
                  <button type="button" onClick={() => applyDiscount('')}>
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="space-y-2 border-t border-neutral-200 pt-4 text-sm">
            <div className="flex justify-between text-neutral-600">
              <span>Item MRP</span>
              <span>{formatINR(cart.mrp_total_price)}</span>
            </div>
            {priceDiscount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Price Discount</span>
                <span>-{formatINR(priceDiscount)}</span>
              </div>
            )}
            {couponDiscount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Coupon Discount</span>
                <span>-{formatINR(couponDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between text-neutral-600">
              <span>Shipping</span>
              <span className="font-semibold text-emerald-700">Free</span>
            </div>
            <div className="flex justify-between border-t border-neutral-200 pt-3 text-lg font-extrabold text-neutral-900">
              <span>Grand Total</span>
              <span>{formatINR(cart.total_price)}</span>
            </div>
          </div>

          <button
            type="submit"
            form="checkout-form"
            disabled={submitting || isBusy}
            className="hidden w-full rounded-full bg-[#232325] py-4 text-sm font-bold text-[#faf7f2] shadow-sm transition hover:bg-[#38383c] disabled:opacity-50 lg:block"
          >
            {submitting ? 'Placing Order...' : `Pay & Place Order (${formatINR(cart.total_price)})`}
          </button>

          <div className="flex items-center justify-center gap-1.5 text-xs text-neutral-500">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            100% Secured Payments · 1 Year Watch Warranty
          </div>
        </div>
      </div>
    </div>
  );
}
