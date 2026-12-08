'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
  ZoomIn,
  X,
} from 'lucide-react';
import { amountToPaise, formatINR, localImagePath } from '@/lib/format';
import type { CatalogProduct } from '@/lib/shopify/types';
import { useCart } from './CartContext';

export default function ProductDetailClient({
  product,
  initialVariantId,
}: {
  product: CatalogProduct;
  initialVariantId?: string;
}) {
  const { addItem } = useCart();
  const router = useRouter();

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
      d.setDate(d.getDate() + (data.days || 5));
      const eta = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
      setPinMsg({
        ok: true,
        text: `✓ Delivery by ${eta} · ${data.cod ? 'COD available' : 'Prepaid only'}`,
      });
    } catch {
      setPinMsg({ ok: false, text: 'Unable to verify pincode right now.' });
    } finally {
      setPinLoading(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      {/* Left: Gallery */}
      <div className="lg:col-span-6 space-y-4">
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50">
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
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {galleryImages.map((imgUrl, idx) => (
              <button
                key={`${imgUrl}-${idx}`}
                type="button"
                onClick={() => setActiveImage(imgUrl)}
                className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                  displayedImage === imgUrl
                    ? 'border-[#232325]'
                    : 'border-[#e6dccb] opacity-75 hover:opacity-100'
                }`}
              >
                <img src={imgUrl} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right: Product Info */}
      <div className="lg:col-span-6 space-y-6">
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

        {/* Pincode Delivery Checker */}
        <div className="rounded-2xl border border-[#e6dccb] p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#232325]">
            <MapPin className="h-4 w-4 text-[#232325]" />
            <span>Check Estimated Delivery Date</span>
          </div>
          <form onSubmit={checkPincode} className="flex gap-2">
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="Enter 6-digit pincode"
              className="flex-1 rounded-lg border border-[#e6dccb] px-3 py-2 text-xs font-semibold focus:border-[#232325] focus:outline-none"
            />
            <button
              type="submit"
              disabled={pinLoading}
              className="rounded-lg bg-[#232325] px-4 py-2 text-xs font-bold text-[#faf7f2] transition hover:bg-[#f5efe6] hover:text-[#232325]"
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

        {/* Description */}
        {product.body_html && (
          <div className="border-t border-neutral-200 pt-5">
            <h2 className="mb-3 text-base font-bold text-neutral-900">Specifications &amp; Details</h2>
            <div
              className="ms-prose"
              dangerouslySetInnerHTML={{ __html: product.body_html }}
            />
          </div>
        )}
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
    </div>
  );
}
