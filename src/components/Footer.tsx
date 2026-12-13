'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Headphones, MapPin, RefreshCw, ShieldCheck } from 'lucide-react';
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
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-primary)] transition-colors duration-300">
      {/* Trust Highlights */}
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-6 px-4 py-10 sm:px-6 md:grid-cols-3 lg:px-10">
          {TRUST_HIGHLIGHTS.map((item, idx) => {
            const Icon = TRUST_ICONS[idx] || ShieldCheck;
            return (
              <div key={item.title} className="flex flex-col items-center text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] shadow-sm">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-3 text-base font-bold text-[var(--text-primary)]">{item.title}</h3>
                <p className="mt-1 max-w-xs text-sm text-[var(--text-secondary)]">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Newsletter & Store Details */}
          <div className="space-y-4 lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center justify-center rounded-lg bg-[#1c1c1f] px-2 py-1 shadow-sm">
                <img
                  src={BRAND_INFO.logo}
                  alt={BRAND_INFO.name}
                  className="h-7 w-auto object-contain"
                />
              </div>
              <span className="text-sm font-bold uppercase tracking-[0.16em] text-[var(--text-primary)]">
                {BRAND_INFO.name}
              </span>
            </div>
            <p className="text-lg font-bold text-[var(--text-primary)]">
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
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-gold)] focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-lg bg-[var(--btn-primary-bg)] px-5 py-2.5 text-sm font-bold text-[var(--btn-primary-text)] transition hover:opacity-90"
              >
                Subscribe
              </button>
            </form>
            {subscribed && (
              <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                Thank you for subscribing to our updates!
              </p>
            )}

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              <p className="flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
                <MapPin className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                Store Location
              </p>
              <p className="mt-1 font-semibold text-[var(--text-primary)]">
                {BRAND_INFO.name} ({BRAND_INFO.legalName})
              </p>
              <p>{BRAND_INFO.address}</p>
              <p className="mt-1">
                Phone / WhatsApp:{' '}
                <a href={`tel:${BRAND_INFO.whatsappDisplay.replace(/\s+/g, '')}`} className="font-semibold text-[var(--text-primary)] underline">
                  {BRAND_INFO.whatsappDisplay}
                </a>
              </p>
              <p className="mt-0.5">
                Email:{' '}
                <a href={`mailto:${BRAND_INFO.email}`} className="underline">
                  {BRAND_INFO.email}
                </a>
              </p>
              <Link
                href="/store-locator"
                className="mt-2 inline-block font-bold text-[var(--accent-gold)] hover:underline"
              >
                View Map &amp; Check Distance (km) →
              </Link>
            </div>
          </div>

          {/* Link Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h4 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  {col.title}
                </h4>
                <ul className="mt-3 space-y-2.5 text-sm text-[var(--text-secondary)]">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="transition-colors hover:text-[var(--accent-gold)] hover:underline">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--text-muted)] sm:flex-row">
          <p>© {new Date().getFullYear()}, {BRAND_INFO.name} ({BRAND_INFO.legalName}). All rights reserved.</p>
          <p>Madar Gate, Ajmer, Rajasthan 305001</p>
        </div>
      </div>
    </footer>
  );
}
