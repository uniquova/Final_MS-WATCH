'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ArrowUpDown, Check, ChevronDown, ChevronLeft, ChevronRight, SlidersHorizontal, X } from 'lucide-react';

const SORT_OPTIONS = [
  { value: '', label: 'Featured' },
  { value: 'best-selling', label: 'Best selling' },
  { value: 'price-ascending', label: 'Price: Low to High' },
  { value: 'price-descending', label: 'Price: High to Low' },
  { value: 'title-ascending', label: 'Alphabetically: A–Z' },
  { value: 'title-descending', label: 'Alphabetically: Z–A' },
];

const WATCH_TYPES = ['Analog Watch', 'Analog-Digital Watch'];

export function CollectionToolbar({
  totalCount,
  showTypeFilter = true,
}: {
  totalCount: number;
  showTypeFilter?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const sortWrapRef = useRef<HTMLDivElement>(null);

  const currentSort = searchParams.get('sort_by') || '';
  const onlyInStock = searchParams.get('filter.v.availability') === '1';
  const minPrice = searchParams.get('filter.v.price.gte') || '';
  const maxPrice = searchParams.get('filter.v.price.lte') || '';
  const selectedTypes = searchParams.getAll('filter.p.product_type');

  const [minDraft, setMinDraft] = useState(minPrice);
  const [maxDraft, setMaxDraft] = useState(maxPrice);

  const activeSortLabel =
    SORT_OPTIONS.find((opt) => opt.value === currentSort)?.label || 'Featured';

  useEffect(() => {
    setMinDraft(minPrice);
    setMaxDraft(maxPrice);
  }, [minPrice, maxPrice]);

  useEffect(() => {
    if (!sortOpen) return;
    function onPointerDown(e: MouseEvent) {
      if (sortWrapRef.current && !sortWrapRef.current.contains(e.target as Node)) {
        setSortOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setSortOpen(false);
    }
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [sortOpen]);

  function pushParams(mutate: (sp: URLSearchParams) => void) {
    const sp = new URLSearchParams(searchParams.toString());
    sp.delete('page');
    mutate(sp);
    const qs = sp.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  function handleSortChange(val: string) {
    setSortOpen(false);
    pushParams((sp) => {
      if (val) sp.set('sort_by', val);
      else sp.delete('sort_by');
    });
  }

  function toggleStock() {
    pushParams((sp) => {
      if (onlyInStock) sp.delete('filter.v.availability');
      else sp.set('filter.v.availability', '1');
    });
  }

  function toggleType(t: string) {
    pushParams((sp) => {
      const existing = sp.getAll('filter.p.product_type');
      sp.delete('filter.p.product_type');
      if (existing.includes(t)) {
        existing.filter((x) => x !== t).forEach((x) => sp.append('filter.p.product_type', x));
      } else {
        [...existing, t].forEach((x) => sp.append('filter.p.product_type', x));
      }
    });
  }

  function applyPrice(e: React.FormEvent) {
    e.preventDefault();
    pushParams((sp) => {
      if (minDraft.trim()) sp.set('filter.v.price.gte', minDraft.trim());
      else sp.delete('filter.v.price.gte');
      if (maxDraft.trim()) sp.set('filter.v.price.lte', maxDraft.trim());
      else sp.delete('filter.v.price.lte');
    });
  }

  function clearPrice() {
    setMinDraft('');
    setMaxDraft('');
    pushParams((sp) => {
      sp.delete('filter.v.price.gte');
      sp.delete('filter.v.price.lte');
    });
  }

  function clearFilters() {
    setMinDraft('');
    setMaxDraft('');
    pushParams((sp) => {
      sp.delete('filter.v.availability');
      sp.delete('filter.v.price.gte');
      sp.delete('filter.v.price.lte');
      sp.delete('filter.p.product_type');
    });
  }

  const activeFilterCount =
    (onlyInStock ? 1 : 0) +
    (minPrice || maxPrice ? 1 : 0) +
    selectedTypes.length;
  const hasActiveFilters = activeFilterCount > 0;

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-y border-[#e6dccb] py-3">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            aria-expanded={filtersOpen}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition sm:px-4 ${
              filtersOpen || hasActiveFilters
                ? 'border-[#232325] bg-[#232325] text-[#faf7f2]'
                : 'border-[#e6dccb] bg-white text-[#232325] hover:border-[#232325] hover:bg-[#faf7f2]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filters</span>
            {hasActiveFilters && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#f5efe6] px-1 text-[10px] font-extrabold text-[#232325]">
                {activeFilterCount}
              </span>
            )}
          </button>

          <span className="whitespace-nowrap text-xs font-medium text-neutral-500">
            {totalCount} {totalCount === 1 ? 'watch' : 'watches'}
          </span>
        </div>

        {/* Custom Responsive Sort Dropdown (Desktop Popover + Mobile Sheet) */}
        <div ref={sortWrapRef} className="relative">
          <button
            type="button"
            onClick={() => setSortOpen((o) => !o)}
            aria-expanded={sortOpen}
            aria-haspopup="listbox"
            className="inline-flex max-w-[195px] items-center gap-1.5 rounded-full border border-[#e6dccb] bg-white px-3.5 py-2 text-xs font-bold text-[#232325] transition hover:border-[#232325] hover:bg-[#faf7f2] sm:max-w-none sm:px-4"
          >
            <ArrowUpDown className="h-3.5 w-3.5 shrink-0 text-[#55555a]" />
            <span className="hidden text-neutral-500 sm:inline">Sort by:</span>
            <span className="truncate">{activeSortLabel}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 shrink-0 transition-transform ${sortOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {/* Desktop / Tablet Popover */}
          {sortOpen && (
            <div
              role="listbox"
              aria-label="Sort watches"
              className="absolute right-0 top-full z-30 mt-2 hidden w-56 rounded-2xl border border-[#e6dccb] bg-white p-1.5 shadow-xl sm:block"
            >
              {SORT_OPTIONS.map((opt) => {
                const selected = currentSort === opt.value;
                return (
                  <button
                    key={opt.value || 'featured'}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => handleSortChange(opt.value)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                      selected
                        ? 'bg-[#232325] text-[#faf7f2]'
                        : 'text-[#232325] hover:bg-[#faf7f2]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {selected && <Check className="h-3.5 w-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Bottom Sheet for Sort (never overflows narrow screens) */}
      {sortOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/50 sm:hidden"
          onClick={() => setSortOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl border-t border-[#e6dccb] bg-white p-5 pb-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between border-b border-[#e6dccb] pb-3">
              <span className="text-sm font-bold text-[#232325]">Sort Watches</span>
              <button
                type="button"
                onClick={() => setSortOpen(false)}
                aria-label="Close sort options"
                className="rounded-full p-1.5 text-[#232325] hover:bg-[#faf7f2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-1.5">
              {SORT_OPTIONS.map((opt) => {
                const selected = currentSort === opt.value;
                return (
                  <button
                    key={opt.value || 'featured'}
                    type="button"
                    onClick={() => handleSortChange(opt.value)}
                    className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
                      selected
                        ? 'bg-[#232325] text-[#faf7f2]'
                        : 'bg-[#faf7f2] text-[#232325] hover:bg-[#f5efe6]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {selected && <Check className="h-4 w-4 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Active Filter Chips */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2">
          {onlyInStock && (
            <button
              type="button"
              onClick={toggleStock}
              className="inline-flex items-center gap-1 rounded-full border border-[#e6dccb] bg-[#faf7f2] px-3 py-1 text-xs font-semibold text-[#232325]"
            >
              In stock <X className="h-3 w-3" />
            </button>
          )}
          {selectedTypes.map((wt) => (
            <button
              key={wt}
              type="button"
              onClick={() => toggleType(wt)}
              className="inline-flex items-center gap-1 rounded-full border border-[#e6dccb] bg-[#faf7f2] px-3 py-1 text-xs font-semibold text-[#232325]"
            >
              {wt} <X className="h-3 w-3" />
            </button>
          ))}
          {(minPrice || maxPrice) && (
            <button
              type="button"
              onClick={clearPrice}
              className="inline-flex items-center gap-1 rounded-full border border-[#e6dccb] bg-[#faf7f2] px-3 py-1 text-xs font-semibold text-[#232325]"
            >
              ₹{minPrice || '0'} – ₹{maxPrice || 'Any'} <X className="h-3 w-3" />
            </button>
          )}
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-bold text-red-600 underline underline-offset-2"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Responsive Filter Panel */}
      {filtersOpen && (
        <div className="grid grid-cols-1 gap-5 rounded-2xl border border-[#e6dccb] bg-[#faf7f2] p-4 sm:p-5 md:grid-cols-3 md:gap-6">
          {/* Availability */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              Availability
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={toggleStock}
                aria-pressed={onlyInStock}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition ${
                  onlyInStock
                    ? 'border-[#232325] bg-[#232325] text-[#faf7f2]'
                    : 'border-[#e6dccb] bg-white text-[#232325] hover:border-[#232325]'
                }`}
              >
                {onlyInStock && <Check className="h-3.5 w-3.5" />}
                In stock only
              </button>
            </div>
          </div>

          {/* Watch Type */}
          {showTypeFilter && (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                Watch Type
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {WATCH_TYPES.map((wt) => {
                  const active = selectedTypes.includes(wt);
                  return (
                    <button
                      key={wt}
                      type="button"
                      onClick={() => toggleType(wt)}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition ${
                        active
                          ? 'border-[#232325] bg-[#232325] text-[#faf7f2]'
                          : 'border-[#e6dccb] bg-white text-[#232325] hover:border-[#232325]'
                      }`}
                    >
                      {active && <Check className="h-3.5 w-3.5" />}
                      {wt}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Price Range */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              Price Range (₹)
            </p>
            <form onSubmit={applyPrice} className="mt-2.5 flex items-center gap-2">
              <input
                type="number"
                inputMode="numeric"
                min={0}
                value={minDraft}
                onChange={(e) => setMinDraft(e.target.value)}
                placeholder="Min ₹"
                className="min-w-0 flex-1 rounded-xl border border-[#e6dccb] bg-white px-3 py-2 text-xs font-semibold text-[#232325] focus:border-[#232325] focus:outline-none"
              />
              <span className="shrink-0 text-xs text-neutral-400">–</span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                value={maxDraft}
                onChange={(e) => setMaxDraft(e.target.value)}
                placeholder="Max ₹"
                className="min-w-0 flex-1 rounded-xl border border-[#e6dccb] bg-white px-3 py-2 text-xs font-semibold text-[#232325] focus:border-[#232325] focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-[#232325] px-4 py-2 text-xs font-bold text-[#faf7f2] transition hover:bg-[#38383c]"
              >
                Go
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function PaginationNav({
  page,
  totalPages,
}: {
  page: number;
  totalPages: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (totalPages <= 1) return null;

  function goTo(pg: number) {
    const sp = new URLSearchParams(searchParams.toString());
    sp.set('page', String(pg));
    router.push(`${pathname}?${sp.toString()}`);
  }

  return (
    <nav
      aria-label="Pagination"
      className="mt-10 flex items-center justify-center gap-4"
    >
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => goTo(page - 1)}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#e6dccb] bg-white text-[#232325] transition hover:border-[#232325] disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <span className="text-sm font-bold text-[#232325]">
        {page} / {totalPages}
      </span>
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => goTo(page + 1)}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#e6dccb] bg-white text-[#232325] transition hover:border-[#232325] disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
