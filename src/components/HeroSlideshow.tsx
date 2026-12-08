'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { HeroSlide } from '@/data/storefront-config';

export default function HeroSlideshow({ slides }: { slides: HeroSlide[] }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => window.clearInterval(id);
  }, [slides.length]);

  const current = slides[active] || slides[0];
  if (!current) return null;

  const isLightMobile = current.mobileTheme === 'light';
  const isTopText = current.mobileTextPlacement === 'top';

  return (
    <section className="relative w-full overflow-hidden">
      {/* Mobile Editorial Rounded Card View (100% 9:10 frame match, zero shrinkage) */}
      <div className="relative overflow-hidden bg-[#232325] px-4 pt-3 pb-6 md:hidden">
        <img
          src={current.mobileImage || current.desktopImage}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover opacity-45 blur-2xl"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#232325]/65 via-[#2e2e32]/35 to-[#faf7f2]" />

        <div className="relative mx-auto aspect-[9/10] w-full max-w-[430px] overflow-hidden rounded-2xl border border-white/25 bg-[#232325] shadow-2xl">
          <Link href={current.href} className="relative block h-full w-full">
            <img
              src={current.mobileImage || current.desktopImage}
              alt={current.title}
              className="block h-full w-full object-cover object-center"
            />

            <div
              className={`absolute inset-x-0 z-10 flex flex-col px-6 ${
                isTopText
                  ? 'top-0 items-center pt-6 text-center'
                  : 'bottom-14 items-center text-center'
              }`}
            >
              <p
                className={`text-[11px] font-bold uppercase tracking-[0.2em] ${
                  isLightMobile ? 'text-[#575148]' : 'text-[#e6dccb]'
                }`}
              >
                {current.subtitle}
              </p>
              <h2
                className={`mt-1 max-w-[300px] text-xl font-bold leading-snug ${
                  isLightMobile ? 'text-[#232325]' : 'text-[#faf7f2]'
                }`}
              >
                {current.title}
              </h2>
              <span
                className={`mt-3 inline-flex items-center rounded-full border px-5 py-1.5 text-xs font-semibold backdrop-blur-sm ${
                  isLightMobile
                    ? 'border-[#232325]/45 bg-white/80 text-[#232325]'
                    : 'border-white/55 bg-white/10 text-[#faf7f2]'
                }`}
              >
                {current.cta}
              </span>
            </div>
          </Link>

          {slides.length > 1 && (
            <div className="absolute bottom-3.5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
              {slides.map((s, idx) => {
                const isActive = idx === active;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActive(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold backdrop-blur-sm transition ${
                      isLightMobile
                        ? isActive
                          ? 'border-2 border-[#232325] bg-[#232325] text-[#faf7f2] shadow-sm'
                          : 'border border-[#232325]/35 bg-white/70 text-[#232325] hover:bg-white'
                        : isActive
                        ? 'border-2 border-white bg-white/25 text-white shadow-sm'
                        : 'border border-white/50 bg-black/30 text-white/85 hover:bg-black/50'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Desktop Widescreen Slideshow */}
      <div className="relative hidden w-full bg-[#232325] md:block">
        <Link href={current.href} className="block relative w-full">
          <img
            src={current.desktopImage}
            alt={current.title}
            className="block w-full h-auto max-h-[620px] object-cover object-center"
          />
        </Link>

        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => setActive((prev) => (prev - 1 + slides.length) % slides.length)}
              aria-label="Previous slide"
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-[#232325]/65 p-2 text-[#faf7f2] backdrop-blur-sm transition hover:bg-[#f5efe6] hover:text-[#232325]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setActive((prev) => (prev + 1) % slides.length)}
              aria-label="Next slide"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-[#232325]/65 p-2 text-[#faf7f2] backdrop-blur-sm transition hover:bg-[#f5efe6] hover:text-[#232325]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#232325]/60 px-3 py-1.5 backdrop-blur-sm">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActive(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === active ? 'w-6 bg-[#f5efe6]' : 'w-2 bg-white/50 hover:bg-white'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
