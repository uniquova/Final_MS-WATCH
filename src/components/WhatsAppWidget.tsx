'use client';

import React, { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { BRAND_INFO } from '@/data/storefront-config';

export default function WhatsAppWidget() {
  const [open, setOpen] = useState(false);

  const whatsappUrl = `https://api.whatsapp.com/send?phone=${BRAND_INFO.whatsappNumber}&text=${encodeURIComponent(
    `Hello ${BRAND_INFO.name}, I need some assistance with a watch.`
  )}`;

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open && (
        <div className="mb-3 w-72 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-[#004308] px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <img src="/cdn/widgets/sdk_icon.svg" alt="" className="h-5 w-5" />
              <span className="text-xs font-bold">WhatsApp Support</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close support"
              className="rounded-full p-1 hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="bg-[#E4DDD6] p-4">
            <div className="rounded-lg bg-white p-3 text-xs text-neutral-800 shadow-sm">
              <p className="font-semibold">Hello there 👋</p>
              <p className="mt-1 text-neutral-600">How can we help you with your watch today?</p>
            </div>
          </div>
          <div className="p-3 text-center">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1ebe5d]"
            >
              <MessageCircle className="h-4 w-4" />
              Start Chat on WhatsApp
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="WhatsApp Support"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-[#47C857] text-white shadow-lg transition hover:scale-105"
      >
        {open ? (
          <X className="h-5 w-5" />
        ) : (
          <img
            src="/cdn/widgets/whatsapp-icon-white.svg"
            alt="WhatsApp"
            className="h-7 w-7"
          />
        )}
      </button>
    </div>
  );
}
