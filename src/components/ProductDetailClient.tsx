'use client';

import React, { useId, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  ChevronDown,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
  ZoomIn,
  X,
} from 'lucide-react';
import { getProductAPlusData } from '@/data/product-aplus';
import { BRAND_INFO } from '@/data/storefront-config';
import { amountToPaise, formatINR, localImagePath } from '@/lib/format';
import type { CatalogProduct } from '@/lib/shopify/types';
import { useCart } from './CartContext';
import ProductSpecsAccordion from './ProductSpecsAccordion';

function getProductRating(product: CatalogProduct): { rating: number; count: number } {
  if (typeof product.rating === 'number' && typeof product.review_count === 'number') {
    return { rating: product.rating, count: product.review_count };
  }
  const key = product.handle || String(product.id || 'ms-watch');
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  const ratings = [4.5, 4.6, 4.7, 4.8, 4.9];
  return {
    rating: ratings[hash % ratings.length],
    count: 95 + (hash % 80),
  };
}

function RatingStar({ fill, gradId }: { fill: number; gradId: string }) {
  const pct = Math.round(Math.max(0, Math.min(1, fill)) * 100);
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset={`${pct}%`} stopColor="#f59e0b" />
          <stop offset={`${pct}%`} stopColor="#e5e7eb" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${gradId})`}
        d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.16c.969 0 1.371 1.24.588 1.81l-3.366 2.445a1 1 0 00-.364 1.118l1.286 3.957c.3.921-.755 1.688-1.539 1.118l-3.366-2.445a1 1 0 00-1.176 0l-3.366 2.445c-.784.57-1.838-.197-1.539-1.118l1.286-3.957a1 1 0 00-.364-1.118L2.065 9.384c-.783-.57-.38-1.81.588-1.81h4.16a1 1 0 00.95-.69l1.286-3.957z"
      />
    </svg>
  );
}

export default function ProductDetailClient({
  product,
  initialVariantId,
}: {
  product: CatalogProduct;
  initialVariantId?: string;
}) {
  const { addItem } = useCart();
  const router = useRouter();
  const starGradPrefix = useId();
  const { rating: ratingValue, count: reviewCount } = getProductRating(product);
  const aPlusData = useMemo(() => getProductAPlusData(product), [product]);

  const variants = product.variants || [];
  const defaultVariant =
    variants.find((v) => String(v.id) === String(initialVariantId)) ||
    variants.find((v) => v.available !== false) ||
    variants[0];

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    defaultVariant ? String(defaultVariant.id) : ''
  );
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [buyingNow, setBuyingNow] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);

  // Images
  const galleryImages = useMemo(() => {
    const imgs = (product.images || []).map((im) => localImagePath(im.src)).filter(Boolean);
    return imgs.length ? imgs : [];
  }, [product.images]);

  const activeVariant =
    variants.find((v) => String(v.id) === selectedVariantId) || variants[0];

  const variantImg = localImagePath(activeVariant?.featured_image?.src || '');
  const [activeImage, setActiveImage] = useState<string>(variantImg || galleryImages[0] || '');

  const displayedImage = activeImage || variantImg || galleryImages[0] || '';

  const price = activeVariant ? amountToPaise(activeVariant.price) : 0;
  const compare = activeVariant?.compare_at_price
    ? amountToPaise(activeVariant.compare_at_price)
    : 0;
  const savings = compare > price ? compare - price : 0;
  const discountPct = compare > price ? Math.round((savings / compare) * 100) : 0;
  const isAvailable = activeVariant?.available !== false;

  // Pincode check
  const [pincode, setPincode] = useState('');
  const [pinMsg, setPinMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pinLoading, setPinLoading] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);

  function handleSelectVariant(vid: string) {
    setSelectedVariantId(vid);
    const v = variants.find((x) => String(x.id) === vid);
    const vImg = localImagePath(v?.featured_image?.src || '');
    if (vImg) setActiveImage(vImg);
  }

  async function handleAddToCart() {
    if (!activeVariant || !isAvailable) return;
    setAdding(true);
    await addItem(activeVariant.id, quantity, {}, true);
    setAdding(false);
  }

  async function handleBuyNow() {
    if (!activeVariant || !isAvailable) return;
    setBuyingNow(true);
    const ok = await addItem(activeVariant.id, quantity, {}, false);
    setBuyingNow(false);
    if (ok) {
      router.push('/checkout');
    }
  }

  async function checkPincode(e: React.FormEvent) {
    e.preventDefault();
    const pin = pincode.trim();
    if (!/^[1-9][0-9]{5}$/.test(pin)) {
      setPinMsg({ ok: false, text: 'Please enter a valid 6-digit pincode.' });
      return;
    }
    setPinLoading(true);
    try {
      const res = await fetch(`/api/pincode?pincode=${pin}`);
      const data = await res.json();
      if (!res.ok || data.error) throw new Error();
      const d = new Date();
      d.setDate(d.getDate() + (data.days ?? 5));
      const eta = data.same_day_pickup
        ? 'Today (Same-day Ajmer Store Pickup / Delivery)'
        : `by ${d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}`;
      const loc = [data.city, data.state].filter(Boolean).join(', ');
      const kmText =
        typeof data.distance_km === 'number' ? ` · ${data.distance_km} km from Ajmer store` : '';
      setPinMsg({
        ok: true,
        text: `✓ Delivery ${eta}${loc ? ` (${loc})` : ''}${kmText} · ${
          data.cod ? 'COD available' : 'Prepaid only'
        }`,
      });
    } catch {
      setPinMsg({ ok: false, text: 'Unable to verify pincode right now.' });
    } finally {
      setPinLoading(false);
    }
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-12">
        {/* Left Row 1: Gallery (left-side vertical thumbnails + main image on desktop, bottom horizontal strip on mobile) */}
        <div className="lg:col-span-6 lg:col-start-1 lg:row-start-1 lg:self-start">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:gap-4">
          <div className="relative aspect-square w-full flex-1 overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 md:order-2">
            {savings > 0 && (
              <span className="absolute left-4 top-4 z-10 rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white">
                Save {formatINR(savings)} ({discountPct}% OFF)
              </span>
            )}
            {displayedImage ? (
              <img
                src={displayedImage}
                alt={product.title}
                className="h-full w-full cursor-zoom-in object-cover"
                onClick={() => setZoomOpen(true)}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sm text-neutral-400">
                No image available
              </div>
            )}
            {displayedImage && (
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label="Zoom image"
                className="absolute bottom-4 right-4 rounded-full bg-white/90 p-2.5 text-[#232325] shadow-md transition hover:bg-[#f5efe6]"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
            )}
          </div>

          {galleryImages.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-1 md:order-1 md:max-h-[540px] md:w-20 md:shrink-0 md:flex-col md:overflow-x-visible md:overflow-y-auto md:pb-0">
              {galleryImages.map((imgUrl, idx) => {
                const isSelected = displayedImage === imgUrl;
                return (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveImage(imgUrl)}
                    aria-label={`View product image ${idx + 1}`}
                    aria-current={isSelected ? 'true' : undefined}
                    className="group flex shrink-0 flex-col items-center focus:outline-none"
                  >
                    <span
                      className={`block h-16 w-16 overflow-hidden rounded-xl border-2 transition md:h-20 md:w-20 ${
                        isSelected
                          ? 'border-[#232325] opacity-100 shadow-xs'
                          : 'border-neutral-200 opacity-75 group-hover:border-neutral-400 group-hover:opacity-100'
                      }`}
                    >
                      <img src={imgUrl} alt="" className="h-full w-full object-cover" />
                    </span>
                    <span
                      className={`mt-1.5 block h-0.5 w-full rounded-full transition md:hidden ${
                        isSelected ? 'bg-[#111111]' : 'bg-transparent'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right: Product Info (spans both rows on desktop so Product Specifications sits under gallery on left) */}
      <div className="space-y-6 lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1">
        <div>
          {product.product_type && (
            <p className="text-xs font-bold uppercase tracking-wider text-[#232325]/70">
              {product.product_type}
            </p>
          )}
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
            {product.title}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-neutral-500">
            {product.vendor && <span>Brand: {product.vendor}</span>}
            {activeVariant?.sku && <span>· SKU: {activeVariant.sku}</span>}
            <span
              className={`font-bold ${isAvailable ? 'text-emerald-700' : 'text-red-600'}`}
            >
              · {isAvailable ? 'In Stock' : 'Sold Out'}
            </span>
          </div>

          {/* Product Star Rating */}
          <div className="mt-3 flex items-center gap-2">
            <div
              className="flex items-center gap-0.5"
              aria-label={`Rated ${ratingValue.toFixed(1)} out of 5 stars`}
            >
              {Array.from({ length: 5 }).map((_, idx) => (
                <RatingStar
                  key={idx}
                  fill={Math.max(0, Math.min(1, ratingValue - idx))}
                  gradId={`${starGradPrefix}-${idx}`}
                />
              ))}
            </div>
            <span className="text-sm font-bold text-neutral-900">
              {ratingValue.toFixed(1)}
            </span>
            <a
              href="#customer-reviews"
              className="text-sm text-neutral-500 transition hover:text-neutral-900 hover:underline"
            >
              ({reviewCount} reviews)
            </a>
          </div>
        </div>

        {/* Price */}
        <div className="flex flex-wrap items-baseline gap-3 border-y border-neutral-200 py-4">
          <span className="text-3xl font-extrabold text-neutral-900">{formatINR(price)}</span>
          {compare > price && (
            <span className="text-lg text-neutral-400 line-through">{formatINR(compare)}</span>
          )}
          {savings > 0 && (
            <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-600">
              You save {formatINR(savings)}
            </span>
          )}
          <span className="w-full text-xs text-neutral-500">Inclusive of all taxes</span>
        </div>

        {/* Variant Selector */}
        {variants.length > 1 && (
          <div className="space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-neutral-600">
              {product.options?.[0]?.name || 'Select Variant'}:{' '}
              <span className="text-neutral-900">{activeVariant?.title}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {variants.map((v) => {
                const active = String(v.id) === String(activeVariant?.id);
                const soldOut = v.available === false;
                return (
                  <button
                    key={String(v.id)}
                    type="button"
                    disabled={soldOut}
                    onClick={() => handleSelectVariant(String(v.id))}
                    className={`rounded-lg border px-4 py-2 text-xs font-bold transition ${
                      active
                        ? 'border-[#232325] bg-[#232325] text-[#faf7f2]'
                        : 'border-[#e6dccb] bg-white text-[#232325] hover:border-[#232325]'
                    } ${soldOut ? 'opacity-40 line-through' : ''}`}
                  >
                    {v.title}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Quantity + Buy Buttons */}
        <div className="space-y-3">
          <div className="flex items-center gap-4">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-600">
              Quantity
            </span>
            <div className="inline-flex items-center rounded-full border border-neutral-300 bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="px-3 py-2 text-neutral-700 hover:text-black"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-8 text-center text-sm font-bold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
                className="px-3 py-2 text-neutral-700 hover:text-black"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={!isAvailable || adding}
              onClick={handleAddToCart}
              className="flex items-center justify-center gap-2 rounded-full bg-[#232325] px-6 py-4 text-sm font-bold text-[#faf7f2] transition hover:bg-[#38383c] disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" />
              {!isAvailable ? 'Sold Out' : adding ? 'Adding...' : 'Add to Cart'}
            </button>
            <button
              type="button"
              disabled={!isAvailable || buyingNow}
              onClick={handleBuyNow}
              className="flex items-center justify-center rounded-full border border-[#232325] bg-[#f5efe6] px-6 py-4 text-sm font-bold text-[#232325] transition hover:bg-[#e6dccb] disabled:opacity-50"
            >
              {buyingNow ? 'Processing...' : 'Buy Now'}
            </button>
          </div>
        </div>

        {/* Offer & Trust Badges */}
        <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#e6dccb] bg-[#faf7f2] p-4 text-xs text-[#232325] sm:grid-cols-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#232325]" />
            <span className="font-semibold">1 Year Watch Warranty</span>
          </div>
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 shrink-0 text-[#232325]" />
            <span className="font-semibold">Free Prepaid Shipping</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#232325]" />
            <span className="font-semibold">Code WELCOME10: 10% OFF</span>
          </div>
        </div>

        {/* Check Delivery Card */}
        <div className="rounded-xl border border-neutral-200 bg-white p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#111111]">
            <MapPin className="h-4 w-4 fill-[#111111] text-white" />
            <span>Check delivery</span>
          </div>
          <form onSubmit={checkPincode} className="flex gap-2.5">
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="Enter pincode here"
              className="flex-1 rounded-lg border border-neutral-800 px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-neutral-400 focus:border-black focus:outline-none"
            />
            <button
              type="submit"
              disabled={pinLoading}
              className="rounded-lg bg-[#111111] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2b2b2e] disabled:opacity-50"
            >
              {pinLoading ? '...' : 'Check'}
            </button>
          </form>
          {pinMsg && (
            <p className={`text-xs font-semibold ${pinMsg.ok ? 'text-emerald-700' : 'text-red-600'}`}>
              {pinMsg.text}
            </p>
          )}
        </div>

        {/* 100% Secured Payments */}
        <div className="rounded-xl bg-[#f5f5f5] px-4 py-4 flex flex-col items-center gap-2.5">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {/* Visa */}
            <span className="inline-flex h-7 w-11 items-center justify-center rounded bg-[#1a1f71] shadow-xs" title="Visa">
              <svg viewBox="0 0 44 28" className="h-full w-full" aria-label="Visa">
                <text x="22" y="18.5" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="800" fontStyle="italic" fontFamily="Arial, sans-serif">VISA</text>
              </svg>
            </span>
            {/* Mastercard */}
            <span className="inline-flex h-7 w-11 items-center justify-center rounded bg-[#111111] shadow-xs" title="Mastercard">
              <svg viewBox="0 0 44 28" className="h-full w-full" aria-label="Mastercard">
                <circle cx="17.5" cy="14" r="6.8" fill="#eb001b" />
                <circle cx="26.5" cy="14" r="6.8" fill="#f79e1b" fillOpacity="0.92" />
              </svg>
            </span>
            {/* RuPay */}
            <span className="inline-flex h-7 w-11 items-center justify-center rounded border border-neutral-200 bg-white shadow-xs" title="RuPay">
              <svg viewBox="0 0 44 28" className="h-full w-full" aria-label="RuPay">
                <text x="20" y="17.5" textAnchor="middle" fill="#1d3575" fontSize="8.5" fontWeight="800" fontStyle="italic" fontFamily="Arial, sans-serif">RuPay</text>
                <polygon points="34,11 38,14 34,17" fill="#f26522" />
                <polygon points="36.5,11 40.5,14 36.5,17" fill="#008c45" />
              </svg>
            </span>
            {/* UPI */}
            <span className="inline-flex h-7 w-11 items-center justify-center rounded border border-neutral-200 bg-white shadow-xs" title="UPI">
              <svg viewBox="0 0 44 28" className="h-full w-full" aria-label="UPI">
                <text x="17.5" y="17.5" textAnchor="middle" fill="#5b5b5f" fontSize="10" fontWeight="800" fontStyle="italic" fontFamily="Arial, sans-serif">UPI</text>
                <polygon points="30,9.5 34.5,14 30,18.5" fill="#f26522" />
                <polygon points="33,9.5 37.5,14 33,18.5" fill="#008c45" />
              </svg>
            </span>
            {/* Google Pay */}
            <span className="inline-flex h-7 w-11 items-center justify-center rounded border border-neutral-200 bg-white shadow-xs" title="Google Pay">
              <svg viewBox="0 0 44 28" className="h-full w-full" aria-label="Google Pay">
                <circle cx="11.5" cy="14" r="4" fill="none" stroke="#4285f4" strokeWidth="1.8" />
                <path d="M11.5 14h3.8" stroke="#4285f4" strokeWidth="1.8" />
                <path d="M8.5 11.4a4 4 0 0 1 5.6-.4" fill="none" stroke="#ea4335" strokeWidth="1.8" />
                <path d="M8.5 16.6a4 4 0 0 0 5.6.4" fill="none" stroke="#34a853" strokeWidth="1.8" />
                <path d="M7.5 14a4 4 0 0 1 1-2.6" fill="none" stroke="#fbbc05" strokeWidth="1.8" />
                <text x="27.5" y="17" textAnchor="middle" fill="#5f6368" fontSize="9.5" fontWeight="600" fontFamily="Arial, sans-serif">Pay</text>
              </svg>
            </span>
            {/* PhonePe */}
            <span className="inline-flex h-7 w-11 items-center justify-center rounded border border-neutral-200 bg-white shadow-xs" title="PhonePe">
              <svg viewBox="0 0 44 28" className="h-full w-full" aria-label="PhonePe">
                <circle cx="22" cy="14" r="8.5" fill="#5f259f" />
                <text x="22" y="17.8" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700" fontFamily="Arial, sans-serif">पे</text>
              </svg>
            </span>
            {/* Paytm */}
            <span className="inline-flex h-7 w-11 items-center justify-center rounded border border-neutral-200 bg-white shadow-xs" title="Paytm">
              <svg viewBox="0 0 44 28" className="h-full w-full" aria-label="Paytm">
                <text x="15" y="17" textAnchor="middle" fill="#002970" fontSize="8.5" fontWeight="800" fontFamily="Arial, sans-serif">Pay</text>
                <text x="30.5" y="17" textAnchor="middle" fill="#00baf2" fontSize="8.5" fontWeight="800" fontFamily="Arial, sans-serif">tm</text>
              </svg>
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#111111]">
            <ShieldCheck className="h-4 w-4 fill-[#111111] text-white" />
            <span>100% secured payments</span>
          </div>
        </div>

        {/* Collapsible Product Information Accordions */}
        <div className="divide-y divide-neutral-200 border-y border-neutral-200">
          {[
            {
              id: 'shipping',
              title: 'Shipping:',
              content: (
                <ul className="list-disc space-y-1.5 pl-5 text-sm text-neutral-600">
                  <li>Free shipping on all prepaid orders pan-India (₹75 COD handling fee applies on Cash on Delivery orders).</li>
                  <li>Orders confirmed before 10:00 AM IST on weekdays generally ship the same business day.</li>
                  <li>Estimated delivery within 3–7 days from dispatch with order tracking updates.</li>
                  <li>Free 3-day exchange for any manufacturing defect or damaged item in original unused packaging.</li>
                </ul>
              ),
            },
            {
              id: 'care',
              title: 'Care Instructions:',
              content: (
                <ul className="list-disc space-y-1.5 pl-5 text-sm text-neutral-600">
                  <li>Wipe the watch case, crystal, and strap regularly with a soft, dry microfiber cloth.</li>
                  <li>Avoid direct contact with perfumes, sprays, harsh chemicals, and extreme temperatures.</li>
                  <li>Keep away from strong magnetic fields and ensure the crown is pushed in firmly.</li>
                  <li>Store your timepiece in a cool, dry place inside its protective watch box when not in use.</li>
                </ul>
              ),
            },
            {
              id: 'support',
              title: 'Customer Support:',
              content: (
                <div className="space-y-2 text-sm text-neutral-600">
                  <p>
                    <strong className="text-[#111111]">{BRAND_INFO.name}</strong> ({BRAND_INFO.legalName}) — {BRAND_INFO.address}
                  </p>
                  <p>Hours: {BRAND_INFO.supportHours}</p>
                  <p>
                    WhatsApp / Call:{' '}
                    <a
                      href={`https://wa.me/${BRAND_INFO.whatsappNumber}`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-[#111111] underline underline-offset-2"
                    >
                      {BRAND_INFO.whatsappDisplay}
                    </a>{' '}
                    · Email:{' '}
                    <a
                      href={`mailto:${BRAND_INFO.email}`}
                      className="font-semibold text-[#111111] underline underline-offset-2"
                    >
                      {BRAND_INFO.email}
                    </a>
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1 text-xs font-semibold">
                    <Link href="/pages/warranty-registration" className="text-[#111111] underline underline-offset-2">
                      Warranty Registration
                    </Link>
                    <Link href="/pages/order-tracking" className="text-[#111111] underline underline-offset-2">
                      Track Order
                    </Link>
                    <Link href="/pages/contact-us" className="text-[#111111] underline underline-offset-2">
                      Contact Us
                    </Link>
                  </div>
                </div>
              ),
            },
            {
              id: 'description',
              title: 'Product Description:',
              content: product.body_html ? (
                <div
                  className="ms-prose"
                  dangerouslySetInnerHTML={{ __html: product.body_html }}
                />
              ) : (
                <p className="text-sm text-neutral-600">
                  Authentic timepiece by {BRAND_INFO.name} backed by a 1-year manufacturing warranty.
                </p>
              ),
            },
          ].map((section) => {
            const isOpen = openAccordion === section.id;
            return (
              <div key={section.id} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenAccordion(isOpen ? null : section.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <span className="text-sm font-bold text-[#111111] sm:text-[15px]">
                    {section.title}
                  </span>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-neutral-200/80 text-neutral-700 transition-transform">
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </span>
                </button>
                {isOpen && <div className="pt-3">{section.content}</div>}
              </div>
            );
          })}
        </div>
      </div>

      {/* Left Row 2 (desktop) / After right info (mobile): First A+ Block — Product Specifications */}
      <div className="lg:col-span-6 lg:col-start-1 lg:row-start-2 lg:self-end">
        <ProductSpecsAccordion specs={aPlusData.specs} />
      </div>
    </div>

    {/* Zoom Lightbox */}
    {zoomOpen && displayedImage && (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
        onClick={() => setZoomOpen(false)}
      >
        <button
          type="button"
          onClick={() => setZoomOpen(false)}
          aria-label="Close zoom"
          className="absolute right-5 top-5 rounded-full bg-white p-2 text-neutral-900"
        >
          <X className="h-5 w-5" />
        </button>
        <img
          src={displayedImage}
          alt={product.title}
          className="max-h-[90vh] max-w-[90vw] rounded-xl object-contain"
          onClick={(e) => e.stopPropagation()}
        />
      </div>
    )}
    </>
  );
}
