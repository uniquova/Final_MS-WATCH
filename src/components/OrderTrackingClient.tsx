'use client';

import React, { useState } from 'react';
import { PackageSearch } from 'lucide-react';

export default function OrderTrackingClient() {
  const [mode, setMode] = useState<'order' | 'awb'>('order');
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = value.trim().replace(/^#/, '');
    if (!cleaned) {
      setError(mode === 'order' ? 'Please enter your Order ID.' : 'Please enter your AWB number.');
      return;
    }
    setError(null);
    const base = 'https://carlington.shiprocket.co/tracking';
    const url =
      mode === 'order'
        ? `${base}/order/${encodeURIComponent(cleaned)}`
        : `${base}/${encodeURIComponent(cleaned)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f5efe6] text-[#232325]">
          <PackageSearch className="h-6 w-6" />
        </div>
        <p className="mt-3 text-sm text-neutral-600">
          Enter your Order ID or AWB number to see the latest status of your MS Watches order.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="flex items-center justify-center gap-6 text-sm font-semibold">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="radio"
              name="trackMode"
              checked={mode === 'order'}
              onChange={() => {
                setMode('order');
                setError(null);
              }}
              className="h-4 w-4 accent-[#232325]"
            />
            Order ID
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="radio"
              name="trackMode"
              checked={mode === 'awb'}
              onChange={() => {
                setMode('awb');
                setError(null);
              }}
              className="h-4 w-4 accent-[#232325]"
            />
            AWB Number
          </label>
        </div>

        <div>
          <label className="block text-xs font-bold text-neutral-700">
            {mode === 'order' ? 'Order ID (e.g. OD12345)' : 'AWB / Tracking number'}
          </label>
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={mode === 'order' ? 'OD12345' : 'Enter AWB number'}
            className="mt-1.5 w-full rounded-xl border border-neutral-300 px-3.5 py-3 text-sm font-medium focus:border-neutral-900 focus:outline-none"
          />
        </div>

        {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

        <button
          type="submit"
          className="w-full rounded-full bg-[#232325] py-3.5 text-sm font-bold text-[#faf7f2] transition hover:bg-[#f5efe6] hover:text-[#232325]"
        >
          Track Order
        </button>

        <p className="text-center text-xs text-neutral-500">
          You will find your Order ID and AWB number in the email, SMS or WhatsApp we sent you.
        </p>
      </form>
    </div>
  );
}
