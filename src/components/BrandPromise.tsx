import React from 'react';
import { Clock, ShieldCheck, Truck, Users } from 'lucide-react';

const PROMISE_ITEMS = [
  {
    title: '25+ Years of Legacy',
    description: 'Crafting watches for over 25 years',
    Icon: Clock,
  },
  {
    title: '3 Lakh+ Happy Customers',
    description: 'Trusted in homes across India',
    Icon: Users,
  },
  {
    title: '1-Year Warranty',
    description: 'Register online in minutes',
    Icon: ShieldCheck,
  },
  {
    title: 'Free Shipping',
    description: 'Delivered in 3–7 days',
    Icon: Truck,
  },
];

/** Deep midnight-blue and brushed metallic silver brand-promise banner. */
export default function BrandPromise() {
  return (
    <section
      aria-label="The MS Watches Promise"
      className="relative mt-12 overflow-hidden rounded-2xl border border-[#cbd5e1]/30 bg-gradient-to-br from-[#0b1930] via-[#0f2347] to-[#081326] px-6 py-8 shadow-[0_18px_40px_-14px_rgba(11,25,48,0.65)] sm:px-10 sm:py-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(226,232,240,0.16),transparent_65%)]"
      />

      <div className="relative text-center">
        <h2 className="text-xl font-bold tracking-tight text-[#f8fafc] sm:text-2xl">
          The MS Watches Promise
        </h2>
        <div className="mx-auto mt-2.5 h-[2.5px] w-14 rounded-full bg-gradient-to-r from-[#64748b] via-[#f1f5f9] to-[#64748b] shadow-[0_0_12px_rgba(226,232,240,0.45)]" />
      </div>

      <div className="relative mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#cbd5e1]/20">
        {PROMISE_ITEMS.map(({ title, description, Icon }) => (
          <div
            key={title}
            className="group flex items-center gap-4 lg:px-6 lg:first:pl-2 lg:last:pr-2"
          >
            <div className="shrink-0 rounded-[14px] border border-[#e2e8f0]/60 bg-[#0d1d3a] p-[3px] shadow-[0_0_22px_rgba(203,213,225,0.22)] transition duration-200 group-hover:border-white/80 group-hover:shadow-[0_0_26px_rgba(226,232,240,0.35)]">
              <div className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#ffffff] via-[#cbd5e1] to-[#94a3b8] text-[#0b1930] ring-1 ring-inset ring-white/70">
                <Icon className="h-5 w-5 stroke-[2.1]" />
              </div>
            </div>
            <div>
              <h3 className="text-sm font-bold leading-snug text-[#f1f5f9] sm:text-[15px]">
                {title}
              </h3>
              <p className="mt-0.5 text-xs leading-relaxed text-[#cbd5e1]">
                {description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
