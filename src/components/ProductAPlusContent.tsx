'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ProductAPlusData } from '@/data/product-aplus';
import { BRAND_INFO } from '@/data/storefront-config';

interface WaterTier {
  id: '3ATM' | '5ATM' | '10ATM' | '20ATM';
  depth: string;
  description: string;
  gradient: string;
  accent: string;
}

const WATER_TIERS: WaterTier[] = [
  {
    id: '3ATM',
    depth: '30 Meters',
    description: 'Sweat and light splash contact.',
    gradient: 'from-[#cbd5e1] via-[#94a3b8] to-[#334155]',
    accent: '#e2e8f0',
  },
  {
    id: '5ATM',
    depth: '50 Meters',
    description: 'Rain, hand washing and brief splashes.',
    gradient: 'from-[#38bdf8] via-[#0284c7] to-[#0f172a]',
    accent: '#bae6fd',
  },
  {
    id: '10ATM',
    depth: '100 Meters',
    description: 'Short swims and water sports.',
    gradient: 'from-[#22d3ee] via-[#0e7490] to-[#082f49]',
    accent: '#a5f3fc',
  },
  {
    id: '20ATM',
    depth: '200 Meters',
    description: 'Deep dives, swims and surf.',
    gradient: 'from-[#1e3a8a] via-[#172554] to-[#020617]',
    accent: '#93c5fd',
  },
];

function WaterSceneArtwork({ tier }: { tier: WaterTier }) {
  return (
    <div className={`relative h-40 w-full overflow-hidden bg-gradient-to-b ${tier.gradient} sm:h-44`}>
      <svg
        viewBox="0 0 320 180"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`glow-${tier.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={tier.accent} stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        <circle cx="240" cy="44" r="36" fill={tier.accent} fillOpacity="0.22" />
        <path
          d="M0 112 Q 80 94 160 112 T 320 112 L 320 180 L 0 180 Z"
          fill={`url(#glow-${tier.id})`}
        />
        <path
          d="M0 132 Q 70 118 150 134 T 320 130 L 320 180 L 0 180 Z"
          fill="#000000"
          fillOpacity="0.22"
        />
        <path
          d="M0 150 Q 90 140 180 152 T 320 148"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
      </svg>
      <span className="absolute right-3 bottom-2.5 rounded-full bg-black/35 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white/90 backdrop-blur-[2px]">
        {tier.id}
      </span>
    </div>
  );
}

/** Full-bleed edge-to-edge product A+ showcase (precision carousel, 4 feature splits, water guide). */
export default function ProductAPlusContent({ data }: { data: ProductAPlusData }) {
  const [slideIdx, setSlideIdx] = useState(0);
  const slides = data.carouselSlides;
  const currentSlide = slides[slideIdx] || slides[0];

  const prevSlide = () => setSlideIdx((i) => (i - 1 + slides.length) % slides.length);
  const nextSlide = () => setSlideIdx((i) => (i + 1) % slides.length);

  return (
    <div className="mt-12 w-full">
      {/* 1. Full-Bleed Dark Precision Carousel Showcase */}
      <section
        aria-label={currentSlide?.title || 'Engineered Quartz Precision'}
        className="w-full bg-[#0a0b0f] text-white"
      >
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 px-6 py-12 sm:px-10 lg:grid-cols-12 lg:gap-12 lg:px-16 lg:py-16">
          <div className="space-y-4 text-center lg:col-span-5 lg:text-left">
            <div key={slideIdx} aria-live="polite" className="space-y-3 animate-aplus-fade">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#e6dccb]/85">
                {currentSlide?.eyebrow}
              </p>
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-[34px] lg:leading-tight">
                {currentSlide?.title}
              </h2>
              <p className="mx-auto max-w-xl text-sm leading-relaxed text-neutral-300 lg:mx-0">
                {currentSlide?.description}
              </p>
            </div>

            {slides.length > 1 && (
              <div className="flex items-center justify-center gap-3 pt-2 lg:justify-start">
                <div className="flex items-center gap-2">
                  {slides.map((s, idx) => (
                    <button
                      key={s.src + idx}
                      type="button"
                      onClick={() => setSlideIdx(idx)}
                      aria-label={`View slide ${idx + 1}: ${s.title}`}
                      className={`h-1.5 cursor-pointer rounded-full transition-all ${
                        idx === slideIdx ? 'w-7 bg-[#f5efe6]' : 'w-2 bg-white/30 hover:bg-white/60'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[11px] font-semibold tracking-widest text-white/55">
                  {String(slideIdx + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
                </span>
              </div>
            )}
          </div>

          <div className="relative lg:col-span-7">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-white/10 bg-[#14161c] sm:aspect-[16/10]">
              {currentSlide?.src && (
                <img
                  key={currentSlide.src + slideIdx}
                  src={currentSlide.src}
                  alt={currentSlide.caption}
                  className="h-full w-full object-cover object-center animate-aplus-fade"
                />
              )}
            </div>

            {slides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous A+ highlight"
                  className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/45 bg-black/65 text-white backdrop-blur-sm transition hover:bg-white hover:text-[#111111] lg:-left-5"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next A+ highlight"
                  className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/45 bg-black/65 text-white backdrop-blur-sm transition hover:bg-white hover:text-[#111111] lg:-right-5"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 2. Full-Bleed Alternating 2-Column Editorial Feature Checkerboard */}
      <section
        aria-label="Product Craftsmanship Highlights"
        className="mt-10 w-full border-y border-[#e6dccb] bg-white sm:mt-12"
      >
        {/* Row 1: Image Left | Text Right (Classic/Dial) */}
        <div className="grid grid-cols-1 lg:grid-cols-2">
          <div className="flex flex-col items-center justify-center gap-6 bg-[#f4f1ec] p-6 sm:flex-row sm:p-10">
            <div className="h-52 w-52 shrink-0 overflow-hidden rounded-2xl bg-white p-2 shadow-sm sm:h-60 sm:w-60">
              <img
                src={data.dialSection.mainImage}
                alt={data.dialSection.heading}
                className="h-full w-full rounded-xl object-cover"
              />
            </div>
            <div className="flex flex-row gap-4 sm:flex-col sm:gap-5">
              {data.dialSection.highlights.map((label) => (
                <div key={label} className="flex items-center gap-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-white bg-white shadow-sm">
                    <img
                      src={data.dialSection.mainImage}
                      alt=""
                      className="h-full w-full scale-150 object-cover"
                    />
                  </div>
                  <span className="text-xs font-semibold text-[#232325] sm:text-sm">
                    · {label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-center p-8 sm:p-12 lg:px-16">
            <div className="mx-auto w-full max-w-lg lg:mx-0">
              <h3 className="text-sm font-bold uppercase tracking-[0.16em] text-[#232325] sm:text-base">
                {data.dialSection.heading}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#55555a]">
                {data.dialSection.body}
              </p>
            </div>
          </div>
        </div>

        {/* Row 2: Text Left | Image Right (Seamless Functionality + Crown Callout) */}
        <div className="grid grid-cols-1 border-t border-[#e6dccb] lg:grid-cols-2">
          <div className="order-2 flex flex-col justify-center p-8 sm:p-12 lg:order-1 lg:px-16">
            <div className="mx-auto w-full max-w-lg lg:ml-auto lg:mr-0">
              <h3 className="text-sm font-bold uppercase tracking-[0.16em] text-[#232325] sm:text-base">
                {data.functionalitySection.heading}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#55555a]">
                {data.functionalitySection.body}
              </p>
            </div>
          </div>

          <div className="order-1 flex items-center justify-center bg-[#f4f1ec] p-6 sm:p-10 lg:order-2">
            <div className="relative flex items-center justify-center">
              <div className="h-60 w-60 overflow-hidden rounded-2xl bg-white p-2 shadow-sm sm:h-64 sm:w-64">
                <img
                  src={data.functionalitySection.image}
                  alt={data.functionalitySection.heading}
                  className="h-full w-full rounded-xl object-contain"
                />
              </div>
              <div className="hidden items-center sm:flex">
                <span className="-ml-4 h-2.5 w-2.5 rounded-full border-2 border-[#232325] bg-white" />
                <span className="h-[1.5px] w-10 bg-[#232325]" />
                <span className="ml-2 text-xs font-bold uppercase tracking-wider text-[#232325]">
                  {data.functionalitySection.calloutLabel}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Row 3: Image Left | Text Right (Strap / Bracelet) */}
        <div className="grid grid-cols-1 border-t border-[#e6dccb] lg:grid-cols-2">
          <div className="flex items-center justify-center bg-[#f4f1ec] p-6 sm:p-10">
            <div className="h-60 w-60 overflow-hidden rounded-2xl bg-white p-2 shadow-sm sm:h-64 sm:w-64">
              <img
                src={data.strapSection.image}
                alt={data.strapSection.heading}
                className="h-full w-full rounded-xl object-cover"
              />
            </div>
          </div>

          <div className="flex flex-col justify-center p-8 sm:p-12 lg:px-16">
            <div className="mx-auto w-full max-w-lg lg:mx-0">
              <h3 className="text-sm font-bold uppercase tracking-[0.16em] text-[#232325] sm:text-base">
                {data.strapSection.heading}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#55555a]">
                {data.strapSection.body}
              </p>
            </div>
          </div>
        </div>

        {/* Row 4: Text Left | Image Right (Ready-to-Gift Box) */}
        <div className="grid grid-cols-1 border-t border-[#e6dccb] lg:grid-cols-2">
          <div className="order-2 flex flex-col justify-center p-8 sm:p-12 lg:order-1 lg:px-16">
            <div className="mx-auto w-full max-w-lg lg:ml-auto lg:mr-0">
              <h3 className="text-sm font-bold uppercase tracking-[0.16em] text-[#232325] sm:text-base">
                {data.boxSection.heading}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#55555a]">
                {data.boxSection.body}
              </p>
            </div>
          </div>

          <div className="order-1 flex flex-col items-center justify-center gap-5 bg-[#f4f1ec] p-6 sm:flex-row sm:p-10 lg:order-2">
            <div className="flex items-center gap-4">
              <div className="flex h-44 w-32 flex-col items-center justify-between rounded-xl border border-[#e6dccb]/40 bg-[#232325] p-3.5 text-center shadow-lg">
                <img
                  src={BRAND_INFO.logo}
                  alt={BRAND_INFO.name}
                  className="mt-2 h-8 w-auto object-contain"
                />
                <div className="space-y-1">
                  <div className="mx-auto h-0.5 w-8 bg-[#e6dccb]/50" />
                  <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#f5efe6]">
                    {BRAND_INFO.name}
                  </p>
                  <p className="text-[8px] text-[#cfc6b8]">Signature Box</p>
                </div>
              </div>

              <div className="h-44 w-44 overflow-hidden rounded-xl bg-white p-2 shadow-sm">
                <img
                  src={data.boxSection.image}
                  alt="Watch in signature gift box"
                  className="h-full w-full object-contain"
                />
              </div>
            </div>

            <div className="text-left text-xs text-[#232325]">
              <p className="font-bold">Package Contains:</p>
              <ul className="mt-2 space-y-1 text-[#55555a]">
                <li>· 1 Signature Gift Box</li>
                <li>· 1 Timepiece</li>
                <li>· 1 Care Guide</li>
                <li>· 1 Warranty Card</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Full-Bleed Water Resistance Guide */}
      <section aria-label="Water Resistance Guide" className="w-full pt-12 sm:pt-14">
        <h2 className="px-4 text-center text-xs font-bold uppercase tracking-[0.22em] text-[#232325] sm:text-sm">
          Water Resistance Guide
        </h2>

        <div className="mt-6 grid w-full grid-cols-2 border-y border-[#e6dccb] bg-white lg:grid-cols-4">
          {WATER_TIERS.map((tier) => {
            const isActiveTier = tier.id === data.waterRating;
            return (
              <div
                key={tier.id}
                className={`flex flex-col border-b border-r border-[#e6dccb]/70 last:border-r-0 lg:border-b-0 ${
                  isActiveTier ? 'bg-[#1b1b1e] text-[#faf7f2]' : 'bg-white text-[#232325]'
                }`}
              >
                <WaterSceneArtwork tier={tier} />
                <div className="flex-1 p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold tracking-wider sm:text-sm">
                      {tier.id}
                    </span>
                    {isActiveTier && (
                      <span className="rounded-full bg-[#f5efe6] px-2 py-0.5 text-[10px] font-bold text-[#232325]">
                        This Watch
                      </span>
                    )}
                  </div>
                  <p
                    className={`mt-1.5 text-sm font-bold ${
                      isActiveTier ? 'text-white' : 'text-[#232325]'
                    }`}
                  >
                    {tier.depth}
                  </p>
                  <p
                    className={`mt-1 text-xs leading-relaxed ${
                      isActiveTier ? 'text-[#cfc6b8]' : 'text-[#55555a]'
                    }`}
                  >
                    {tier.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
