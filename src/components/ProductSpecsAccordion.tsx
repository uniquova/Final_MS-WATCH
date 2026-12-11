'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { ProductSpecRow } from '@/data/product-aplus';

/** Collapsible 5-row Product Specifications accordion (Case, Strap, Dial, Movement, Other). */
export default function ProductSpecsAccordion({ specs }: { specs: ProductSpecRow[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  return (
    <div>
      <h2 className="mb-3.5 text-xs font-bold uppercase tracking-[0.2em] text-[#232325]">
        Product Specifications
      </h2>
      <div className="divide-y divide-neutral-200 border-y border-neutral-200">
        {specs.map((row, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={row.label} className="py-3.5">
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 text-left"
              >
                <span className="text-sm font-medium text-[#232325]">{row.label}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-neutral-500 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-[#232325]' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <p className="mt-2.5 text-xs leading-relaxed text-[#55555a] sm:text-sm">
                  {row.value}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
