'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { HeroSlide } from '@/data/storefront-config';

const SLIDE_INTERVAL_MS = 5500;

function SlideNumberIndicators({
  slides,
  active,
  onSelect,
  lightTheme = false,
  sizeClass = 'h-7 w-7 text-[11px] lg:h-8 lg:w-8 lg:text-xs',
  containerClassName,
}: {
  slides: HeroSlide[];
  active: number;
  onSelect: (index: number) => void;
  lightTheme?: boolean;
  sizeClass?: string;
  containerClassName: string;
}) {
  return (
    <div className={`${containerClassName} opacity-85 transition-opacity hover:opacity-100`}>
      {slides.map((s, idx) => {
        const isActive = idx === active;
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => onSelect(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            aria-current={isActive ? 'true' : undefined}
            className={`relative flex shrink-0 items-center justify-center rounded-full font-medium tabular-nums backdrop-blur-[1px] transition ${sizeClass} ${lightTheme
              ? isActive
                ? 'bg-white/60 text-[#232325]/90'
                : 'bg-white/35 text-[#232325]/65 hover:bg-white/65'
              : isActive
                ? 'bg-white/10 text-white/95'
                : 'bg-black/10 text-white/70 hover:bg-black/20 hover:text-white/90'
              }`}
          >
            <svg
              viewBox="0 0 36 36"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
            >
              <circle
                cx="18"
                cy="18"
                r="16"
                fill="none"
                stroke="currentColor"
                strokeOpacity={lightTheme ? 0.2 : 0.25}
                strokeWidth="1.1"
              />
              {isActive && (
                <circle
                  key={`${s.id}-${active}`}
                  cx="18"
                  cy="18"
                  r="16"
                  fill="none"
                  pathLength={100}
                  stroke="currentColor"
                  strokeOpacity={lightTheme ? 0.75 : 0.85}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray="100"
                  strokeDashoffset="100"
                  className="animate-hero-ring"
                  style={{ animationDuration: `${SLIDE_INTERVAL_MS}ms` }}
                />
              )}
            </svg>
            <span className="relative z-10 leading-none">{idx + 1}</span>
          </button>
        );
      })}
    </div>
  );
}

export default function HeroSlideshow({ slides }: { slides: HeroSlide[] }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const id = window.setTimeout(() => {
      setActive((prev) => (prev + 1) % slides.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearTimeout(id);
  }, [active, slides.length]);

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
              className={`absolute inset-x-0 z-10 flex flex-col px-6 ${isTopText
                ? 'top-0 items-center pt-6 text-center'
                : 'bottom-14 items-center text-center'
                }`}
            >
              <p
                className={`text-[11px] font-bold uppercase tracking-[0.2em] ${isLightMobile ? 'text-[#575148]' : 'text-[#e6dccb]'
                  }`}
              >
                {current.subtitle}
              </p>
              <h2
                className={`mt-1 max-w-[300px] text-xl font-bold leading-snug ${isLightMobile ? 'text-[#232325]' : 'text-[#faf7f2]'
                  }`}
              >
                {current.title}
              </h2>
              <span
                className={`mt-3 inline-flex items-center rounded-full border px-5 py-1.5 text-xs font-semibold backdrop-blur-sm ${isLightMobile
                  ? 'border-[#232325]/45 bg-white/80 text-[#232325]'
                  : 'border-white/55 bg-white/10 text-[#faf7f2]'
                  }`}
              >
                {current.cta}
              </span>
            </div>
          </Link>

          {slides.length > 1 && (
            <SlideNumberIndicators
              slides={slides}
              active={active}
              onSelect={setActive}
              lightTheme={isLightMobile}
              sizeClass="h-7 w-7 text-[11px]"
              containerClassName="absolute bottom-3.5 right-3.5 z-20 flex items-center gap-1.5"
            />
          )}
        </div>
      </div>

      {/* Desktop Widescreen Slideshow */}
      <div className="relative hidden w-full bg-[#232325] md:block">
        <Link href={current.href} className="relative block w-full">
          <img
            src={current.desktopImage}
            alt={current.title}
            className="block h-auto max-h-[620px] w-full object-cover object-center"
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

            <SlideNumberIndicators
              slides={slides}
              active={active}
              onSelect={setActive}
              sizeClass="h-7 w-7 text-[11px] lg:h-8 lg:w-8 lg:text-xs"
              containerClassName="absolute bottom-5 right-6 z-20 flex items-center gap-2 lg:bottom-6 lg:right-9"
            />
          </>
        )}
      </div>
    </section>
  );
}
