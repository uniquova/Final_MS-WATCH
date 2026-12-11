'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Minus, Plus, ShieldCheck, ShoppingBag, Trash2 } from 'lucide-react';
import { formatINR, localImagePath } from '@/lib/format';
import { useCart } from './CartContext';
import CartRewardsBar, { FREE_SHIPPING_THRESHOLD_PAISE } from './CartRewardsBar';

export default function CartPageClient() {
  const router = useRouter();
  const { cart, isBusy, updateLineQuantity, applyDiscount, updateNote, clearCart } = useCart();
  const [coupon, setCoupon] = useState('');
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [note, setNote] = useState(cart.note || '');
  const [noteSaved, setNoteSaved] = useState(false);

  const activeCodes = (cart.discount_codes || []).filter((d) => d.applicable).map((d) => d.code);

  async function handleApplyCoupon(e: React.FormEvent) {
    e.preventDefault();
    if (!coupon.trim()) return;
    setCouponMsg(null);
    const res = await applyDiscount(coupon.trim());
    if (!res.ok) setCouponMsg(res.error || 'Invalid coupon.');
    else setCoupon('');
  }

  async function handleSaveNote() {
    await updateNote(note);
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 1800);
  }

  function handleCheckout() {
    router.push('/checkout');
  }

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-xl py-20 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-neutral-100 text-neutral-700">
          <ShoppingBag className="h-9 w-9" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-neutral-900">Your cart is empty</h1>
        <p className="mt-2 text-sm text-neutral-500">
          Discover our collection of Men&apos;s, Women&apos;s, and Kids&apos; watches.
        </p>
        <Link
          href="/collections/all"
          className="mt-6 inline-block rounded-full bg-[#232325] px-7 py-3 text-sm font-bold text-[#faf7f2] transition hover:bg-[#f5efe6] hover:text-[#232325]"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
          Your Cart ({cart.item_count} {cart.item_count === 1 ? 'item' : 'items'})
        </h1>
        <div className="flex items-center gap-4 text-sm">
          <button
            type="button"
            disabled={isBusy}
            onClick={clearCart}
            className="font-semibold text-neutral-500 hover:text-red-600"
          >
            Clear Cart
          </button>
          <Link href="/collections/all" className="font-bold text-neutral-900 underline">
            Continue shopping
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Cart Items */}
        <div className="lg:col-span-8 space-y-4">
          <div className="divide-y divide-neutral-200 rounded-2xl border border-neutral-200 bg-white px-5">
            {cart.items.map((item) => (
              <div key={item.key} className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center">
                <Link
                  href={item.url}
                  className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50"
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
                    className="text-base font-bold text-[#232325] hover:opacity-75"
                  >
                    {item.product_title}
                  </Link>
                  {item.variant_title && (
                    <p className="text-xs text-neutral-500">{item.variant_title}</p>
                  )}
                  <p className="mt-1 text-sm font-bold text-neutral-700">
                    {formatINR(item.price)}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="inline-flex items-center rounded-full border border-neutral-300 bg-neutral-50">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => updateLineQuantity(item.key, item.quantity - 1)}
                      aria-label="Decrease quantity"
                      className="p-2 text-neutral-700 hover:text-black"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-8 text-center text-sm font-bold">{item.quantity}</span>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => updateLineQuantity(item.key, item.quantity + 1)}
                      aria-label="Increase quantity"
                      className="p-2 text-neutral-700 hover:text-black"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="min-w-24 text-right text-sm font-bold text-neutral-900">
                    {formatINR(item.final_line_price)}
                  </p>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => updateLineQuantity(item.key, 0)}
                    aria-label="Remove item"
                    className="rounded-full p-2 text-neutral-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Order Note */}
          <div className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-2.5">
            <label htmlFor="cart-note" className="block text-sm font-bold text-neutral-900">
              Order Note / Gift Message
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="cart-note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add delivery instructions or gift message..."
                className="flex-1 rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-neutral-900 focus:outline-none"
              />
              <button
                type="button"
                disabled={isBusy}
                onClick={handleSaveNote}
                className="rounded-lg bg-[#232325] px-5 py-2.5 text-xs font-bold text-[#faf7f2] transition hover:bg-[#f5efe6] hover:text-[#232325]"
              >
                {noteSaved ? 'Saved ✓' : 'Save Note'}
              </button>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-4 space-y-4">
          <CartRewardsBar totalPaise={cart.total_price} />
          <div className="rounded-2xl border border-[#e6dccb] bg-[#faf7f2] p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#232325]">Order Summary</h2>

            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <input
                type="text"
                value={coupon}
                onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                placeholder="Coupon code (WELCOME10)"
                className="flex-1 rounded-lg border border-[#e6dccb] bg-white px-3 py-2 text-xs font-semibold uppercase"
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
                <span>Subtotal</span>
                <span>{formatINR(cart.original_total_price)}</span>
              </div>
              {cart.total_discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon Discount</span>
                  <span>-{formatINR(cart.total_discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-600">
                <span>Shipping</span>
                {cart.total_price >= FREE_SHIPPING_THRESHOLD_PAISE ? (
                  <span className="font-semibold text-emerald-700">Free</span>
                ) : (
                  <span className="text-neutral-500">Free over ₹999</span>
                )}
              </div>
              <div className="flex justify-between border-t border-neutral-200 pt-3 text-lg font-extrabold text-neutral-900">
                <span>Total</span>
                <span>{formatINR(cart.total_price)}</span>
              </div>
              <p className="text-xs text-neutral-500">
                Taxes included and shipping calculated at checkout.
              </p>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="w-full rounded-full bg-[#232325] py-3.5 text-sm font-bold text-[#faf7f2] transition hover:bg-[#38383c]"
            >
              Proceed to Checkout
            </button>

            <div className="flex items-center justify-center gap-1.5 text-xs text-neutral-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              100% Secure Payments
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
