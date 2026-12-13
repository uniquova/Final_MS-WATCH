'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, Heart, ShoppingBag } from 'lucide-react';
import { amountToPaise, formatINR, localImagePath } from '@/lib/format';
import type { CatalogProduct } from '@/lib/shopify/types';
import { useCart } from './CartContext';
import { useWishlist } from './WishlistContext';

export default function ProductCard({ product }: { product: CatalogProduct }) {
  const { addItem, openQuickBuy } = useCart();
  const { has, toggle } = useWishlist();
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const wishlisted = has(product.handle);

  const variants = product.variants || [];
  const defaultVariant = variants.find((v) => v.available !== false) || variants[0];
  const hasMultipleVariants = variants.length > 1;
  const isAvailable = variants.some((v) => v.available !== false);

  const price = defaultVariant ? amountToPaise(defaultVariant.price) : 0;
  const compare = defaultVariant?.compare_at_price
    ? amountToPaise(defaultVariant.compare_at_price)
    : 0;
  const savings = compare > price ? compare - price : 0;

  const primaryImg = localImagePath(product.images?.[0]?.src || defaultVariant?.featured_image?.src || '');
  const secondaryImg = localImagePath(product.images?.[1]?.src || '');

  async function handleQuickAdd(e: React.MouseEvent) {
    e.preventDefault();
    if (!isAvailable) return;
    if (hasMultipleVariants) {
      openQuickBuy(product);
      return;
    }
    if (!defaultVariant) return;
    setAdding(true);
    const ok = await addItem(defaultVariant.id, 1, {}, true);
    setAdding(false);
    if (ok) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1200);
    }
  }

  return (
    <div className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <div>
        <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[var(--bg-surface)]">
          <Link href={`/products/${product.handle}`} className="block h-full w-full">
            {savings > 0 && (
              <span className="absolute left-2 top-2 z-10 rounded-full bg-[#1c1c1f] px-2.5 py-0.5 text-[11px] font-bold text-[#f5efe6] dark:bg-[#d4af6a] dark:text-[#111114]">
                Save {formatINR(savings)}
              </span>
            )}
            {!isAvailable && (
              <span className="absolute left-2 bottom-2 z-10 rounded-full bg-neutral-700 px-2.5 py-0.5 text-[11px] font-bold text-white">
                Sold out
              </span>
            )}
            {primaryImg ? (
              <>
                <img
                  src={primaryImg}
                  alt={product.title}
                  loading="lazy"
                  className={`h-full w-full object-cover transition-all duration-300 ${
                    secondaryImg ? 'group-hover:opacity-0' : 'group-hover:scale-105'
                  }`}
                />
                {secondaryImg && (
                  <img
                    src={secondaryImg}
                    alt={product.title}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />
                )}
              </>
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xs text-[var(--text-muted)]">
                No image
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => toggle(product.handle)}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full border transition ${
              wishlisted
                ? 'border-red-500 bg-red-500 text-white shadow-sm'
                : 'border-[var(--border-subtle)] bg-[var(--bg-card)]/90 text-[var(--text-primary)] backdrop-blur-xs hover:border-red-400 hover:text-red-500'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${wishlisted ? 'fill-current' : ''}`} />
          </button>
        </div>

        <div className="mt-3 space-y-1">
          <Link
            href={`/products/${product.handle}`}
            className="line-clamp-2 text-sm font-bold leading-snug text-[var(--text-primary)] transition-colors hover:text-[var(--accent-gold)]"
          >
            {product.title}
          </Link>

          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-sm font-bold text-[var(--text-primary)]">{formatINR(price)}</span>
            {compare > price && (
              <span className="text-xs text-[var(--text-muted)] line-through">{formatINR(compare)}</span>
            )}
          </div>

          {hasMultipleVariants && (
            <p className="text-xs text-[var(--text-muted)]">{variants.length} options available</p>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={handleQuickAdd}
        disabled={!isAvailable || adding}
        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-[var(--btn-primary-bg)] px-4 py-2.5 text-xs font-bold text-[var(--btn-primary-text)] transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {justAdded ? (
          <>
            <Check className="h-3.5 w-3.5" /> Added
          </>
        ) : !isAvailable ? (
          'Sold Out'
        ) : hasMultipleVariants ? (
          'Select Option'
        ) : adding ? (
          'Adding...'
        ) : (
          <>
            <ShoppingBag className="h-3.5 w-3.5" /> Add To Cart
          </>
        )}
      </button>
    </div>
  );
}
