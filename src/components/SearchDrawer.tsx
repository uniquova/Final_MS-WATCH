'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Search, X } from 'lucide-react';
import { amountToPaise, formatINR, localImagePath } from '@/lib/format';
import type { CatalogCollection, CatalogProduct } from '@/lib/shopify/types';
import { useCart } from './CartContext';

export default function SearchDrawer() {
  const { isSearchOpen, closeSearch } = useCart();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [collections, setCollections] = useState<CatalogCollection[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setProducts([]);
      setCollections([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/shopify/search?mode=predictive&q=${encodeURIComponent(q)}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = await res.json();
          setProducts(data.products || []);
          setCollections(data.collections || []);
        }
      } catch {
        // aborted or failed
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  if (!isSearchOpen) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    closeSearch();
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/55" onClick={closeSearch}>
      <div
        className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-neutral-200 p-4 sm:p-5">
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <Search className="h-5 w-5 shrink-0 text-neutral-400" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search watches (e.g. Black, Silver, Gold, Sports)..."
              className="w-full bg-transparent text-sm font-medium text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-xs font-semibold text-neutral-500 hover:text-neutral-900"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={closeSearch}
              aria-label="Close search"
              className="rounded-full p-1.5 text-neutral-500 hover:bg-neutral-100"
            >
              <X className="h-5 w-5" />
            </button>
          </form>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {!query.trim() ? (
            <div className="space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                Popular Searches
              </p>
              <div className="flex flex-wrap gap-2">
                {['Black', 'Silver', 'Rose Gold', 'Sports', 'Gold', 'Men', 'Women'].map(
                  (term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setQuery(term)}
                      className="rounded-full border border-neutral-200 px-3.5 py-1.5 text-xs font-semibold text-neutral-700 hover:border-neutral-900 hover:bg-neutral-50"
                    >
                      {term}
                    </button>
                  )
                )}
              </div>
            </div>
          ) : loading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex animate-pulse items-center gap-3">
                  <div className="h-16 w-16 rounded-lg bg-neutral-200" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-3/4 rounded bg-neutral-200" />
                    <div className="h-3 w-1/3 rounded bg-neutral-200" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 && collections.length === 0 ? (
            <p className="py-12 text-center text-sm text-neutral-500">
              No results could be found for &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <div className="space-y-6">
              {collections.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                    Collections
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {collections.map((c) => (
                      <Link
                        key={c.handle}
                        href={`/collections/${c.handle}`}
                        onClick={closeSearch}
                        className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-bold text-neutral-800 hover:border-neutral-900"
                      >
                        {c.title}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {products.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                    Watches ({products.length})
                  </h3>
                  <div className="mt-3 space-y-3">
                    {products.map((p) => {
                      const v = p.variants?.[0];
                      const price = v ? amountToPaise(v.price) : 0;
                      const compare = v?.compare_at_price ? amountToPaise(v.compare_at_price) : 0;
                      const img = localImagePath(p.images?.[0]?.src || '');
                      return (
                        <Link
                          key={p.handle}
                          href={`/products/${p.handle}`}
                          onClick={closeSearch}
                          className="flex items-center gap-3 rounded-xl border border-transparent p-2 transition hover:border-neutral-200 hover:bg-neutral-50"
                        >
                          {img ? (
                            <img
                              src={img}
                              alt={p.title}
                              className="h-16 w-16 shrink-0 rounded-lg border border-neutral-200 object-cover"
                            />
                          ) : (
                            <div className="h-16 w-16 shrink-0 rounded-lg bg-neutral-100" />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 text-sm font-bold text-neutral-900">
                              {p.title}
                            </p>
                            <div className="mt-0.5 flex items-baseline gap-2">
                              <span className="text-xs font-bold text-red-600">
                                {formatINR(price)}
                              </span>
                              {compare > price && (
                                <span className="text-xs text-neutral-400 line-through">
                                  {formatINR(compare)}
                                </span>
                              )}
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {query.trim() && (
          <div className="border-t border-neutral-200 p-4">
            <Link
              href={`/search?q=${encodeURIComponent(query.trim())}`}
              onClick={closeSearch}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#232325] px-5 py-3 text-sm font-bold text-[#faf7f2] transition hover:bg-[#f5efe6] hover:text-[#232325]"
            >
              View all results for &ldquo;{query.trim()}&rdquo;
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
