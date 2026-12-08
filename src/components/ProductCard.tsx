'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, ShoppingBag } from 'lucide-react';
import { amountToPaise, formatINR, localImagePath } from '@/lib/format';
import type { CatalogProduct } from '@/lib/shopify/types';
import { useCart } from './CartContext';

export default function ProductCard({ product }: { product: CatalogProduct }) {
  const { addItem, openQuickBuy } = useCart();
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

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
    <div className="group flex flex-col justify-between rounded-xl border border-[#e6dccb] bg-white p-3 transition-shadow hover:shadow-md">
      <div>
        <Link
          href={`/products/${product.handle}`}
          className="relative block aspect-square w-full overflow-hidden rounded-lg bg-[#faf7f2]"
        >
          {savings > 0 && (
            <span className="absolute left-2 top-2 z-10 rounded-full bg-[#232325] px-2.5 py-0.5 text-[11px] font-bold text-[#f5efe6]">
              Save {formatINR(savings)}
            </span>
          )}
          {!isAvailable && (
            <span className="absolute right-2 top-2 z-10 rounded-full bg-[#4a4a4e] px-2.5 py-0.5 text-[11px] font-bold text-white">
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
            <div className="flex h-full w-full items-center justify-center text-xs text-neutral-400">
              No image
            </div>
          )}
        </Link>

        <div className="mt-3 space-y-1">
          <Link
            href={`/products/${product.handle}`}
            className="line-clamp-2 text-sm font-bold leading-snug text-[#232325] transition-colors hover:text-[#55555a]"
          >
            {product.title}
          </Link>

          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-sm font-bold text-[#232325]">{formatINR(price)}</span>
            {compare > price && (
              <span className="text-xs text-neutral-400 line-through">{formatINR(compare)}</span>
            )}
          </div>

          {hasMultipleVariants && (
            <p className="text-xs text-[#6a6a70]">{variants.length} options available</p>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={handleQuickAdd}
        disabled={!isAvailable || adding}
        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-[#232325] px-4 py-2.5 text-xs font-bold text-[#faf7f2] transition-colors hover:bg-[#f5efe6] hover:text-[#232325] hover:ring-1 hover:ring-[#232325] disabled:cursor-not-allowed disabled:opacity-50"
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
