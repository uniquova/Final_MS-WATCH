'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Headphones, RefreshCw, ShieldCheck } from 'lucide-react';
import { BRAND_INFO, FOOTER_COLUMNS, TRUST_HIGHLIGHTS } from '@/data/storefront-config';

const TRUST_ICONS = [RefreshCw, Headphones, ShieldCheck];

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  }

  return (
    <footer className="border-t border-[#e6dccb] bg-white text-[#232325]">
      {/* Trust Highlights */}
      <div className="border-b border-[#e6dccb] bg-[#faf7f2]">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-6 px-4 py-10 sm:px-6 md:grid-cols-3 lg:px-10">
          {TRUST_HIGHLIGHTS.map((item, idx) => {
            const Icon = TRUST_ICONS[idx] || ShieldCheck;
            return (
              <div key={item.title} className="flex flex-col items-center text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#232325] text-[#f5efe6] shadow-sm">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-3 text-base font-bold text-[#232325]">{item.title}</h3>
                <p className="mt-1 max-w-xs text-sm text-[#55555a]">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Newsletter */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center justify-center rounded-lg bg-[#232325] px-2 py-1 shadow-sm">
                <img
                  src={BRAND_INFO.logo}
                  alt={BRAND_INFO.name}
                  className="h-7 w-auto object-contain"
                />
              </div>
              <span className="text-sm font-bold uppercase tracking-[0.16em] text-[#232325]">
                {BRAND_INFO.name}
              </span>
            </div>
            <p className="text-lg font-bold text-[#232325]">
              Sign up for new stories and personal offers
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="E-mail"
                aria-label="Email address"
                className="w-full rounded-lg border border-[#d6ccbc] bg-[#faf7f2] px-3.5 py-2.5 text-sm text-[#232325] focus:border-[#232325] focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-lg bg-[#232325] px-5 py-2.5 text-sm font-bold text-[#faf7f2] transition hover:bg-[#38383c]"
              >
                Subscribe
              </button>
            </form>
            {subscribed && (
              <p className="text-xs font-semibold text-emerald-700">
                Thank you for subscribing to our updates!
              </p>
            )}

            <div className="pt-2 text-xs leading-relaxed text-[#55555a]">
              <p className="font-bold text-[#232325]">Store Location:</p>
              <p className="font-semibold text-[#232325]">
                {BRAND_INFO.name} ({BRAND_INFO.legalName})
              </p>
              <p>{BRAND_INFO.address}</p>
              <p className="mt-1">
                Phone / WhatsApp:{' '}
                <a href={`tel:${BRAND_INFO.whatsappDisplay.replace(/\s+/g, '')}`} className="underline">
                  {BRAND_INFO.whatsappDisplay}
                </a>
              </p>
              <p className="mt-0.5">
                Email:{' '}
                <a href={`mailto:${BRAND_INFO.email}`} className="underline">
                  {BRAND_INFO.email}
                </a>
              </p>
            </div>
          </div>

          {/* Link Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h4 className="text-sm font-bold uppercase tracking-wider text-[#232325]">
                  {col.title}
                </h4>
                <ul className="mt-3 space-y-2.5 text-sm text-[#55555a]">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="hover:text-[#232325] hover:underline">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#e6dccb] pt-6 text-xs text-[#6a6a70] sm:flex-row">
          <p>© {new Date().getFullYear()}, {BRAND_INFO.name} ({BRAND_INFO.legalName}). All rights reserved.</p>
          <p>Madar Gate, Ajmer, Rajasthan 305001</p>
        </div>
      </div>
    </footer>
  );
}
