import React from 'react';
import { CheckCircle2, Quote, Star } from 'lucide-react';

interface ReviewItem {
  rating: number;
  title: string;
  body: string;
  author: string;
  initials: string;
  city: string;
  date: string;
}

const CUSTOMER_REVIEWS: ReviewItem[] = [
  {
    rating: 5,
    title: 'Clean dial and sturdy strap',
    body: 'Picked up the brushed steel watch for daily office wear. The weight feels well balanced on the wrist and the clasp locks firmly without pinching.',
    author: 'Rohan Kulkarni',
    initials: 'RK',
    city: 'Pune',
    date: 'Nov 18, 2026',
  },
  {
    rating: 5,
    title: 'Thoughtful gift, neat packaging',
    body: "Ordered a rose-gold piece for my sister's birthday. It arrived in four days inside a protective box and looks even more refined in daylight.",
    author: 'Ananya Sharma',
    initials: 'AS',
    city: 'Jaipur',
    date: 'Oct 24, 2026',
  },
  {
    rating: 4,
    title: 'Reliable everyday timepiece',
    body: 'The matte case holds up well against daily wear and keeps steady time. Slightly heftier than my previous watch, which gives it a solid feel.',
    author: 'Vikramaditya Joshi',
    initials: 'VJ',
    city: 'Ahmedabad',
    date: 'Sep 14, 2026',
  },
];

/** Editorial customer reviews grid aligned with the MS Watches cream-and-charcoal theme. */
export default function CustomerReviews() {
  return (
    <section
      id="customer-reviews"
      aria-label="Customer Reviews"
      className="mt-14 scroll-mt-24 border-t border-[#e6dccb] pt-14 pb-6"
    >
      <h2 className="text-center text-2xl font-medium tracking-tight text-[#232325] sm:text-[26px]">
        Hear From Our Customers!
      </h2>

      <div className="mx-auto mt-8 grid max-w-[1200px] grid-cols-1 gap-6 md:grid-cols-3">
        {CUSTOMER_REVIEWS.map((review) => (
          <article
            key={`${review.author}-${review.date}`}
            className="flex flex-col justify-between rounded-2xl border border-[#e6dccb] bg-gradient-to-b from-[#faf7f2] to-white p-6 shadow-[0_8px_24px_-14px_rgba(35,35,37,0.18)] transition duration-200 hover:-translate-y-0.5 hover:border-[#232325]/40 hover:shadow-[0_14px_30px_-14px_rgba(35,35,37,0.26)]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div
                  className="inline-flex items-center gap-1 rounded-full border border-[#e6dccb] bg-white px-2.5 py-1"
                  aria-label={`${review.rating} out of 5 stars`}
                >
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`h-3.5 w-3.5 ${
                        idx < review.rating
                          ? 'fill-amber-500 text-amber-500'
                          : 'fill-neutral-200 text-neutral-200'
                      }`}
                    />
                  ))}
                </div>
                <Quote className="h-5 w-5 text-[#d6ccbc]" aria-hidden="true" />
              </div>

              <h3 className="mt-4 text-base font-bold leading-snug text-[#232325]">
                {review.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#55555a]">
                &ldquo;{review.body}&rdquo;
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#e6dccb]/80 pt-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#232325] text-xs font-bold tracking-wide text-[#f5efe6]">
                  {review.initials}
                </div>
                <div>
                  <p className="text-xs font-bold text-[#232325]">{review.author}</p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#55555a]">
                    <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                    {review.city} · Verified
                  </p>
                </div>
              </div>
              <span className="shrink-0 text-[11px] font-medium text-neutral-400">
                {review.date}
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
