'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface FaqItem {
  question: string;
  answerHtml: string;
}

export default function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="divide-y divide-[#e6dccb] rounded-2xl border border-[#e6dccb] bg-[#faf7f2] px-5 sm:px-7">
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={item.question} className="py-4">
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 text-left text-sm font-bold text-[#232325] sm:text-base"
            >
              <span>{item.question}</span>
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-transform ${
                  isOpen
                    ? 'rotate-180 border-[#232325] bg-[#232325] text-[#faf7f2]'
                    : 'border-[#e6dccb] bg-white text-[#232325]'
                }`}
              >
                <ChevronDown className="h-4 w-4" />
              </span>
            </button>
            {isOpen && (
              <div
                className="ms-prose mt-3 text-sm text-neutral-600"
                dangerouslySetInnerHTML={{ __html: item.answerHtml }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
