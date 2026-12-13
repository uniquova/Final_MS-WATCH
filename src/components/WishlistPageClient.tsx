'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, Trash2 } from 'lucide-react';
import type { CatalogProduct } from '@/lib/shopify/types';
import ProductCard from './ProductCard';
import { useWishlist } from './WishlistContext';

export default function WishlistPageClient({ allProducts }: { allProducts: CatalogProduct[] }) {
  const { handles, clear } = useWishlist();
  const savedProducts = allProducts.filter((p) => handles.includes(p.handle));

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:px-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
            Saved Watches ({savedProducts.length})
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Your shortlisted timepieces from Watches By MS.
          </p>
        </div>
        {savedProducts.length > 0 && (
          <button
            type="button"
            onClick={clear}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-4 py-2 text-xs font-bold text-[var(--text-secondary)] transition hover:border-red-500 hover:text-red-500"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Wishlist
          </button>
        )}
      </div>

      {savedProducts.length === 0 ? (
        <div className="my-16 flex flex-col items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent-gold)]/15 text-[var(--accent-gold)]">
            <Heart className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[var(--text-primary)]">
            Your wishlist is empty
          </h2>
          <p className="mt-1 max-w-md text-sm text-[var(--text-secondary)]">
            Tap the heart icon on any watch to save it here for quick comparison.
          </p>
          <Link
            href="/collections/all"
            className="mt-6 rounded-full bg-[var(--btn-primary-bg)] px-7 py-2.5 text-xs font-bold text-[var(--btn-primary-text)] transition hover:opacity-90"
          >
            Explore All Watches
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
          {savedProducts.map((p) => (
            <ProductCard key={p.handle} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
