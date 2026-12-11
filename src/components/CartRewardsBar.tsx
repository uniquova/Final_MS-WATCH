'use client';

import React from 'react';
import { CheckCircle2, Gift, Truck } from 'lucide-react';
import { formatINR } from '@/lib/format';

export const FREE_SHIPPING_THRESHOLD_PAISE = 99900;
export const FREE_GIFT_THRESHOLD_PAISE = 159900;

function computeRewardsProgress(totalPaise: number): number {
  if (totalPaise <= 0) return 0;
  if (totalPaise <= FREE_SHIPPING_THRESHOLD_PAISE) {
    return (totalPaise / FREE_SHIPPING_THRESHOLD_PAISE) * 50;
  }
  const tierTwoSpan = FREE_GIFT_THRESHOLD_PAISE - FREE_SHIPPING_THRESHOLD_PAISE;
  const tierTwoRatio = Math.min(
    1,
    (totalPaise - FREE_SHIPPING_THRESHOLD_PAISE) / tierTwoSpan
  );
  return 50 + tierTwoRatio * 50;
}

/** Two-tier cart rewards banner (Free Shipping at ₹999, Free Gift at ₹1,599). */
export default function CartRewardsBar({ totalPaise }: { totalPaise: number }) {
  const hasFreeShipping = totalPaise >= FREE_SHIPPING_THRESHOLD_PAISE;
  const hasFreeGift = totalPaise >= FREE_GIFT_THRESHOLD_PAISE;
  const progressPct = computeRewardsProgress(totalPaise);

  let statusMessage = '';
  if (!hasFreeShipping) {
    statusMessage = `Add ${formatINR(FREE_SHIPPING_THRESHOLD_PAISE - totalPaise)} more to unlock Free Shipping!`;
  } else if (!hasFreeGift) {
    statusMessage = `Free Shipping unlocked! Add ${formatINR(FREE_GIFT_THRESHOLD_PAISE - totalPaise)} more for a Free Gift!`;
  } else {
    statusMessage = 'You have unlocked all rewards!';
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#e6dccb] bg-white shadow-xs">
      {/* Top Promo Banner */}
      <div className="border-b border-[#e6dccb]/50 bg-gradient-to-r from-[#1d1d20] via-[#28282c] to-[#1d1d20] px-4 py-2.5 text-center text-[#faf7f2]">
        <p className="text-sm font-bold tracking-tight text-white sm:text-[15px]">
          Shop for ₹1,599 &amp; Get a Free Gift
        </p>
        <p className="mt-0.5 text-[11px] font-medium text-[#e6dccb] sm:text-xs">
          Free Shipping on ₹999+ · Applicable on all Watches By MS
        </p>
      </div>

      {/* Rewards Progress Body */}
      <div className="px-4 pt-3.5 pb-4">
        <p className="text-center text-sm font-bold text-[#232325]">
          {statusMessage}
        </p>

        {/* Progress Track with ₹999.00 (Free Shipping) & ₹1,599.00 (Free Gift) */}
        <div className="relative mt-9 mb-14 mr-6 ml-1 h-2 rounded-full bg-[#efe7d8]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#232325] via-[#4c4234] to-[#b08d57] transition-all duration-500 ease-out"
            style={{ width: `${progressPct}%` }}
          />

          {/* Milestone 1: ₹999.00 Free Shipping */}
          <div className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
            <span className="absolute bottom-full mb-1.5 whitespace-nowrap text-xs font-medium text-[#232325]">
              ₹999.00
            </span>
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full border-2 shadow-xs transition-colors ${
                hasFreeShipping
                  ? 'border-[#232325] bg-[#f5efe6] text-[#232325]'
                  : 'border-[#ddd2bf] bg-white text-neutral-400'
              }`}
            >
              <Truck className="h-4 w-4" />
            </span>
            <span className="absolute top-full mt-1.5 text-center text-[11px] leading-tight font-medium text-[#232325]">
              Free
              <br />
              Shipping
            </span>
          </div>

          {/* Milestone 2: ₹1,599.00 Free Gift */}
          <div className="absolute top-1/2 right-0 flex translate-x-1/2 -translate-y-1/2 flex-col items-center">
            <span className="absolute bottom-full mb-1.5 whitespace-nowrap text-xs font-medium text-[#232325]">
              ₹1,599.00
            </span>
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full border-2 shadow-xs transition-colors ${
                hasFreeGift
                  ? 'border-[#9e7c44] bg-[#f5efe6] text-[#232325]'
                  : 'border-[#ddd2bf] bg-white text-neutral-400'
              }`}
            >
              <Gift className="h-4 w-4" />
            </span>
            <span className="absolute top-full mt-1.5 whitespace-nowrap text-center text-[11px] leading-tight font-medium text-[#232325]">
              Free Gift
            </span>
          </div>
        </div>

        {hasFreeGift && (
          <div className="mt-2 flex items-center justify-center gap-1.5 rounded-lg border border-[#e6dccb] bg-[#faf7f2] px-3 py-1.5 text-xs font-semibold text-[#232325]">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#9e7c44]" />
            <span>Free Watch Gift Box included with your order!</span>
          </div>
        )}
      </div>
    </div>
  );
}
