'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { amountToPaise, formatINR, localImagePath } from '@/lib/format';
import { useCart } from './CartContext';

export default function QuickBuyModal() {
  const { quickBuyProduct, closeQuickBuy, addItem } = useCart();
  const [selectedId, setSelectedId] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (quickBuyProduct) {
      const firstAvail =
        quickBuyProduct.variants.find((v) => v.available !== false) || quickBuyProduct.variants[0];
      setSelectedId(firstAvail ? String(firstAvail.id) : '');
    }
  }, [quickBuyProduct]);

  if (!quickBuyProduct) return null;

  const variants = quickBuyProduct.variants || [];
  const activeVariant = variants.find((v) => String(v.id) === selectedId) || variants[0];
  const price = activeVariant ? amountToPaise(activeVariant.price) : 0;
  const compare = activeVariant?.compare_at_price
    ? amountToPaise(activeVariant.compare_at_price)
    : 0;
  const img = localImagePath(
    activeVariant?.featured_image?.src || quickBuyProduct.images?.[0]?.src || ''
  );

  async function handleAdd() {
    if (!activeVariant || activeVariant.available === false) return;
    setSubmitting(true);
    const ok = await addItem(activeVariant.id, 1, {}, true);
    setSubmitting(false);
    if (ok) closeQuickBuy();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4"
      onClick={closeQuickBuy}
    >
      <div
        className="w-full max-w-md rounded-t-2xl bg-white p-5 shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#e6dccb] pb-4">
          <div className="flex items-center gap-3">
            {img && (
              <img
                src={img}
                alt={quickBuyProduct.title}
                className="h-16 w-16 rounded-lg border border-[#e6dccb] object-cover"
              />
            )}
            <div>
              <h3 className="line-clamp-2 text-sm font-bold text-[#232325]">
                {quickBuyProduct.title}
              </h3>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-sm font-bold text-[#232325]">{formatINR(price)}</span>
                {compare > price && (
                  <span className="text-xs text-neutral-400 line-through">{formatINR(compare)}</span>
                )}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={closeQuickBuy}
            aria-label="Close"
            className="rounded-full p-1.5 text-neutral-500 hover:bg-[#faf7f2]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#55555a]">
            {quickBuyProduct.options?.[0]?.name || 'Select Option'}
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
            {variants.map((v) => {
              const active = String(v.id) === String(activeVariant?.id);
              const soldOut = v.available === false;
              return (
                <button
                  key={String(v.id)}
                  type="button"
                  disabled={soldOut}
                  onClick={() => setSelectedId(String(v.id))}
                  className={`rounded-lg border px-3 py-2 text-left text-xs font-semibold transition ${
                    active
                      ? 'border-[#232325] bg-[#f5efe6] text-[#232325]'
                      : 'border-[#e6dccb] bg-white text-[#4a4a4e] hover:border-[#232325]'
                  } ${soldOut ? 'opacity-40 line-through' : ''}`}
                >
                  {v.title}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            disabled={!activeVariant || activeVariant.available === false || submitting}
            onClick={handleAdd}
            className="w-full rounded-full bg-[#232325] px-5 py-3 text-sm font-bold text-[#faf7f2] transition hover:bg-[#38383c] disabled:opacity-50"
          >
            {submitting ? 'Adding...' : 'Add To Cart'}
          </button>
          <Link
            href={`/products/${quickBuyProduct.handle}`}
            onClick={closeQuickBuy}
            className="text-center text-xs font-semibold text-[#55555a] underline underline-offset-4 hover:text-[#232325]"
          >
            View Full Product Details
          </Link>
        </div>
      </div>
    </div>
  );
}
