import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import FaqAccordion from '@/components/FaqAccordion';
import HeroSlideshow from '@/components/HeroSlideshow';
import ProductCard from '@/components/ProductCard';
import StoreMapSection from '@/components/StoreMapSection';
import faqs from '@/data/faqs.json';
import { BRAND_INFO, HERO_SLIDES } from '@/data/storefront-config';
import { listProducts } from '@/lib/storefront-service';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const { products } = await listProducts({ first: 12 });

  return (
    <div>
      {/* Hero Slideshow */}
      <HeroSlideshow slides={HERO_SLIDES} />

      {/* Featured Watches */}
      <section className="mx-auto max-w-[1600px] px-4 py-12 sm:px-6 lg:px-10">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Our Signature Watches
          </h2>
          <Link
            href="/collections/all"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--text-primary)] transition hover:text-[var(--accent-gold)]"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-5">
          {products.map((p) => (
            <ProductCard key={p.handle} product={p} />
          ))}
        </div>
      </section>

      {/* Impact Statement */}
      <section className="bg-[var(--bg-surface)] py-16 text-center transition-colors">
        <div className="mx-auto max-w-4xl px-4">
          <p className="bg-gradient-to-b from-[var(--text-primary)]/25 to-[var(--text-primary)]/5 bg-clip-text text-7xl font-extrabold tracking-tight text-transparent sm:text-8xl lg:text-9xl">
            100%
          </p>
          <h2 className="-mt-3 text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
            Timeless Elegance, Crafted to Perfection.
          </h2>
        </div>
      </section>

      {/* Interactive Store Map & Distance (km) Calculator */}
      <StoreMapSection />

      {/* FAQ Section */}
      <section className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            <h2 className="text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">FAQ&apos;s</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Our customer support is available {BRAND_INFO.supportHours}.
            </p>
            <Link
              href="/pages/faq-support"
              className="inline-flex items-center gap-1 text-sm font-bold text-[var(--text-primary)] underline underline-offset-4 transition hover:text-[var(--accent-gold)]"
            >
              Visit full FAQ &amp; Support <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="lg:col-span-7">
            <FaqAccordion items={faqs} />
          </div>
        </div>
      </section>
    </div>
  );
}
