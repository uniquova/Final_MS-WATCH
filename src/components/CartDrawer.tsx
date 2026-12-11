'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ChevronDown,
  Clock,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { amountToPaise, formatINR, localImagePath } from '@/lib/format';
import type { CatalogProduct } from '@/lib/shopify/types';
import { useCart } from './CartContext';
import CartRewardsBar, { FREE_SHIPPING_THRESHOLD_PAISE } from './CartRewardsBar';
import SprinkleConfetti from './SprinkleConfetti';

interface PincodeResult {
  serviceable: boolean;
  min_days?: number;
  days?: number;
  cod?: boolean;
  pincode?: string;
}

export default function CartDrawer() {
  const router = useRouter();
  const {
    cart,
    isCartOpen,
    isBusy,
    celebrationCount,
    closeCart,
    addItem,
    updateLineQuantity,
    applyDiscount,
    openQuickBuy,
  } = useCart();

  const [bestsellers, setBestsellers] = useState<CatalogProduct[]>([]);
  const [recommendations, setRecommendations] = useState<CatalogProduct[]>([]);
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [summaryOpen, setSummaryOpen] = useState(false);

  // Reserve timer (10 mins)
  const [secondsLeft, setSecondsLeft] = useState(600);

  // Pincode checker state
  const [pincodeInput, setPincodeInput] = useState('');
  const [pincodeResult, setPincodeResult] = useState<PincodeResult | null>(null);
  const [pincodeError, setPincodeError] = useState<string | null>(null);
  const [pincodeLoading, setPincodeLoading] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem('cd-pincode') || 'null');
      if (saved?.pincode) setPincodeInput(saved.pincode);
      if (saved?.result && saved?.time && Date.now() - saved.time < 6 * 3600 * 1000) {
        setPincodeResult(saved.result);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!isCartOpen || cart.items.length === 0) return;
    let end = 0;
    try {
      end = parseInt(window.sessionStorage.getItem('cd-reserve-end') || '0', 10);
    } catch {
      end = 0;
    }
    if (!end || end <= Date.now()) {
      end = Date.now() + 10 * 60 * 1000;
      try {
        window.sessionStorage.setItem('cd-reserve-end', String(end));
      } catch {
        // ignore
      }
    }
    const updateTick = () => {
      const diff = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setSecondsLeft(diff);
    };
    updateTick();
    const id = window.setInterval(updateTick, 1000);
    return () => window.clearInterval(id);
  }, [isCartOpen, cart.items.length]);

  // Fetch bestsellers when empty cart drawer opens
  useEffect(() => {
    if (!isCartOpen) return;
    if (cart.items.length === 0 && bestsellers.length === 0) {
      fetch('/api/shopify/collections/best-sellers?sort_by=best-selling')
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.products) setBestsellers(data.products.slice(0, 8));
        })
        .catch(() => {});
    }
    if (cart.items.length > 0) {
      const pid = cart.items[0]?.product_id || '';
      fetch(`/api/shopify/recommendations?productId=${encodeURIComponent(String(pid))}&limit=8`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.products) setRecommendations(data.products);
        })
        .catch(() => {});
    }
  }, [isCartOpen, cart.items.length, cart.items, bestsellers.length]);

  if (!isCartOpen) return null;

  const activeCodes = (cart.discount_codes || []).filter((d) => d.applicable).map((d) => d.code);
  const priceDiscount = Math.max(0, cart.mrp_total_price - cart.original_total_price);
  const couponDiscount = Math.max(0, cart.total_discount);
  const totalSavings = Math.max(0, cart.mrp_total_price - cart.total_price);
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  async function handleCouponSubmit(e: React.FormEvent) {
    e.preventDefault();
    const code = couponInput.trim();
    if (!code) return;
    setCouponMsg(null);
    const res = await applyDiscount(code);
    if (!res.ok) {
      setCouponMsg(res.error || 'Invalid coupon code.');
    } else {
      setCouponInput('');
    }
  }

  async function handleCheckPincode(e: React.FormEvent) {
    e.preventDefault();
    const pin = pincodeInput.trim();
    if (!/^[1-9][0-9]{5}$/.test(pin)) {
      setPincodeError('Please enter a valid 6-digit pincode');
      setPincodeResult(null);
      return;
    }
    setPincodeError(null);
    setPincodeLoading(true);
    try {
      const res = await fetch(`/api/pincode?pincode=${pin}`);
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || 'Invalid pincode');
      setPincodeResult(data);
      try {
        window.localStorage.setItem(
          'cd-pincode',
          JSON.stringify({ pincode: pin, result: data, time: Date.now() })
        );
      } catch {
        // ignore
      }
    } catch {
      setPincodeError("Couldn't check right now. Please try again.");
      setPincodeResult(null);
    } finally {
      setPincodeLoading(false);
    }
  }

  function handleCheckout() {
    closeCart();
    router.push('/checkout');
  }

  const estimateDelivery = () => {
    const d = new Date();
    d.setDate(d.getDate() + (pincodeResult?.days || 5));
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/55" onClick={closeCart}>
      <div
        className="relative flex h-full w-full max-w-lg flex-col bg-[#faf7f2] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <SprinkleConfetti trigger={celebrationCount} active={isCartOpen} />
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e6dccb] bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-bold text-[#232325]">
              {cart.items.length === 0 ? 'Your items (0)' : 'Cart'}
            </h2>
            {cart.item_count > 0 && (
              <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#232325] px-2 text-xs font-bold text-[#faf7f2]">
                {cart.item_count}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="rounded-full p-1.5 text-neutral-500 hover:bg-neutral-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {cart.items.length === 0 ? (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#e6dccb] bg-white p-6 text-center shadow-sm">
                <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#f5efe6] text-[#232325]">
                  <Clock className="h-12 w-12" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-[#232325]">
                  Your cart&apos;s not ticking yet!
                </h3>
                <p className="mt-1 text-sm text-neutral-500">
                  Time&apos;s running out — pick something stylish before your favourites sell out.
                </p>
                <Link
                  href="/collections/all"
                  onClick={closeCart}
                  className="mt-4 inline-block rounded-full bg-[#232325] px-6 py-2.5 text-xs font-bold text-[#faf7f2] transition hover:bg-[#f5efe6] hover:text-[#232325]"
                >
                  Browse All Watches
                </Link>
              </div>

              {bestsellers.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                    Start with
                  </p>
                  <h4 className="text-base font-bold text-neutral-900">Our Bestsellers</h4>
                  <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
                    {bestsellers.map((p) => {
                      const v = p.variants?.[0];
                      const price = v ? amountToPaise(v.price) : 0;
                      const compare = v?.compare_at_price ? amountToPaise(v.compare_at_price) : 0;
                      const img = localImagePath(p.images?.[0]?.src || '');
                      return (
                        <div
                          key={p.handle}
                          className="flex w-40 shrink-0 flex-col justify-between rounded-xl border border-neutral-200 bg-white p-2.5"
                        >
                          <div>
                            <Link href={`/products/${p.handle}`} onClick={closeCart}>
                              {img && (
                                <img
                                  src={img}
                                  alt={p.title}
                                  className="aspect-square w-full rounded-lg object-cover"
                                />
                              )}
                              <p className="mt-2 line-clamp-2 text-xs font-bold text-neutral-900">
                                {p.title}
                              </p>
                            </Link>
                            <div className="mt-1 flex items-baseline gap-1.5">
                              <span className="text-xs font-bold text-red-600">
                                {formatINR(price)}
                              </span>
                              {compare > price && (
                                <span className="text-[10px] text-neutral-400 line-through">
                                  {formatINR(compare)}
                                </span>
                              )}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              if ((p.variants?.length || 0) > 1) {
                                openQuickBuy(p);
                              } else if (v) {
                                addItem(v.id, 1, {}, true);
                              }
                            }}
                            className="mt-2 w-full rounded-full bg-[#232325] py-1.5 text-xs font-bold text-[#faf7f2] transition hover:bg-[#f5efe6] hover:text-[#232325]"
                          >
                            {(p.variants?.length || 0) > 1 ? 'Select' : '+ Add'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Rewards Progress Banner */}
              <CartRewardsBar totalPaise={cart.total_price} />

              {/* Reserve Timer */}
              <div className="flex items-center justify-center gap-2 rounded-xl border border-[#e6dccb] bg-[#f5efe6] px-3 py-2 text-xs font-medium text-[#232325]">
                <Clock className="h-4 w-4 text-[#232325]" />
                <span>
                  Your products are reserved in cart for{' '}
                  <strong className="font-bold">
                    {mins}:{secs}
                  </strong>{' '}
                  mins
                </span>
              </div>

              {/* Line Items */}
              <div className="divide-y divide-neutral-100 rounded-xl border border-neutral-200 bg-white px-4">
                {cart.items.map((item) => (
                  <div key={item.key} className="flex gap-3 py-4">
                    <Link
                      href={item.url}
                      onClick={closeCart}
                      className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50"
                    >
                      {item.image && (
                        <img
                          src={localImagePath(item.image)}
                          alt={item.product_title}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </Link>

                    <div className="min-w-0 flex-1">
                      <Link
                        href={item.url}
                        onClick={closeCart}
                        className="line-clamp-2 text-sm font-bold text-[#232325] hover:opacity-75"
                      >
                        {item.product_title}
                      </Link>
                      {item.variant_title && (
                        <p className="text-xs text-neutral-500">{item.variant_title}</p>
                      )}
                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="text-sm font-bold text-neutral-900">
                          {formatINR(item.price)}
                        </span>
                        {item.compare_at_price > item.price && (
                          <span className="text-xs text-neutral-400 line-through">
                            {formatINR(item.compare_at_price)}
                          </span>
                        )}
                      </div>

                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-50">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => updateLineQuantity(item.key, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="p-1.5 text-neutral-700 hover:text-neutral-950 disabled:opacity-40"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-7 text-center text-xs font-bold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => updateLineQuantity(item.key, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="p-1.5 text-neutral-700 hover:text-neutral-950 disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => updateLineQuantity(item.key, 0)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-500 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Recommendations */}
              {recommendations.length > 0 && (
                <div className="rounded-xl border border-neutral-200 bg-white p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                    Explore More Watches
                  </p>
                  <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
                    {recommendations.slice(0, 8).map((p) => {
                      const v = p.variants?.[0];
                      const price = v ? amountToPaise(v.price) : 0;
                      const img = localImagePath(p.images?.[0]?.src || '');
                      return (
                        <div
                          key={p.handle}
                          className="flex w-32 shrink-0 flex-col justify-between rounded-lg border border-neutral-100 bg-neutral-50 p-2"
                        >
                          <div>
                            <Link href={`/products/${p.handle}`} onClick={closeCart}>
                              {img && (
                                <img
                                  src={img}
                                  alt={p.title}
                                  className="aspect-square w-full rounded object-cover"
                                />
                              )}
                              <p className="mt-1.5 line-clamp-2 text-[11px] font-bold text-neutral-900">
                                {p.title}
                              </p>
                            </Link>
                            <p className="mt-0.5 text-[11px] font-bold text-neutral-700">
                              {formatINR(price)}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={!v}
                            onClick={() => v && addItem(v.id, 1, {}, true)}
                            className="mt-2 w-full rounded-full border border-[#e6dccb] bg-white py-1 text-[11px] font-bold text-[#232325] transition hover:border-[#232325] hover:bg-[#f5efe6]"
                          >
                            + Add
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Coupons */}
              <div className="rounded-xl border border-[#e6dccb] bg-white p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Tag className="h-4 w-4 text-[#232325]" />
                    <div>
                      <p className="text-xs font-bold text-[#232325]">Coupons & Offers</p>
                      <p className="text-[11px] text-neutral-500">
                        Use <span className="font-bold text-[#232325]">WELCOME10</span> for
                        10% OFF
                      </p>
                    </div>
                  </div>
                  {!activeCodes.includes('WELCOME10') && (
                    <button
                      type="button"
                      onClick={() => applyDiscount('WELCOME10')}
                      className="text-xs font-bold text-[#232325] underline underline-offset-2 hover:opacity-75"
                    >
                      Apply 10%
                    </button>
                  )}
                </div>

                <form onSubmit={handleCouponSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Enter coupon code"
                    className="flex-1 rounded-lg border border-[#e6dccb] px-3 py-2 text-xs font-semibold uppercase focus:border-[#232325] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isBusy}
                    className="rounded-lg bg-[#232325] px-4 py-2 text-xs font-bold text-[#faf7f2] transition hover:bg-[#f5efe6] hover:text-[#232325]"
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
                        className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800"
                      >
                        Applied: {c}
                        <button
                          type="button"
                          onClick={() => applyDiscount('')}
                          className="text-emerald-700 hover:text-red-600"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Pincode Checker */}
              <div className="rounded-xl border border-[#e6dccb] bg-white p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#232325]">
                  <MapPin className="h-4 w-4 text-[#232325]" />
                  <span>Check Delivery Pincode</span>
                </div>
                <form onSubmit={handleCheckPincode} className="flex gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pincodeInput}
                    onChange={(e) => setPincodeInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Enter 6-digit pincode"
                    className="flex-1 rounded-lg border border-[#e6dccb] px-3 py-2 text-xs font-semibold focus:border-[#232325] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={pincodeLoading}
                    className="rounded-lg bg-[#232325] px-4 py-2 text-xs font-bold text-[#faf7f2] transition hover:bg-[#f5efe6] hover:text-[#232325]"
                  >
                    {pincodeLoading ? '...' : 'Check'}
                  </button>
                </form>
                {pincodeError && <p className="text-xs text-red-600">{pincodeError}</p>}
                {pincodeResult && (
                  <div className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                    <p className="font-bold">
                      ✓ Delivery by {estimateDelivery()} ·{' '}
                      {pincodeResult.cod ? 'COD available' : 'Prepaid only'}
                    </p>
                    <p className="text-[11px] text-emerald-700">
                      Delivering to {pincodeResult.pincode} · Ships within 24–48 hrs
                    </p>
                  </div>
                )}
              </div>

              {/* Price Summary */}
              <div className="rounded-xl border border-neutral-200 bg-white p-4">
                <button
                  type="button"
                  onClick={() => setSummaryOpen((s) => !s)}
                  className="flex w-full items-center justify-between text-sm font-bold text-neutral-900"
                >
                  <span>Price Summary</span>
                  <span className="flex items-center gap-2">
                    {cart.mrp_total_price > cart.total_price && (
                      <span className="text-xs font-normal text-neutral-400 line-through">
                        {formatINR(cart.mrp_total_price)}
                      </span>
                    )}
                    <span>{formatINR(cart.total_price)}</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${summaryOpen ? 'rotate-180' : ''}`}
                    />
                  </span>
                </button>

                {summaryOpen && (
                  <div className="mt-3 space-y-1.5 border-t border-neutral-100 pt-3 text-xs text-neutral-600">
                    <div className="flex justify-between">
                      <span>Item MRP</span>
                      <span>{formatINR(cart.mrp_total_price)}</span>
                    </div>
                    {priceDiscount > 0 && (
                      <div className="flex justify-between text-emerald-700">
                        <span>Price discount</span>
                        <span>-{formatINR(priceDiscount)}</span>
                      </div>
                    )}
                    {couponDiscount > 0 && (
                      <div className="flex justify-between text-emerald-700">
                        <span>Coupon discount</span>
                        <span>-{formatINR(couponDiscount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Shipping</span>
                      {cart.total_price >= FREE_SHIPPING_THRESHOLD_PAISE ? (
                        <span className="font-semibold text-emerald-700">Free</span>
                      ) : (
                        <span className="text-neutral-500">Free over ₹999</span>
                      )}
                    </div>
                    <div className="flex justify-between border-t border-neutral-100 pt-2 text-sm font-bold text-neutral-900">
                      <span>Grand total</span>
                      <span>{formatINR(cart.total_price)}</span>
                    </div>
                  </div>
                )}

                {totalSavings > 0 && (
                  <p className="mt-2.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-center text-xs font-bold text-emerald-700">
                    🎉 You saved {formatINR(totalSavings)} on this order
                  </p>
                )}
              </div>
            </>
          )}
        </div>

        {/* Sticky Footer */}
        {cart.items.length > 0 && (
          <div className="border-t border-neutral-200 bg-white p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-lg font-bold text-neutral-900">{formatINR(cart.total_price)}</p>
                <button
                  type="button"
                  onClick={() => setSummaryOpen(true)}
                  className="text-xs font-semibold text-neutral-500 underline"
                >
                  View price details
                </button>
              </div>
              <div className="flex items-center gap-1 text-[11px] font-semibold text-neutral-500">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                100% secured payments
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="w-full rounded-full bg-[#232325] py-3.5 text-sm font-bold text-[#faf7f2] transition hover:bg-[#f5efe6] hover:text-[#232325]"
            >
              Continue to Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
