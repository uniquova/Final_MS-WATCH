'use client';

import React, { useState } from 'react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';

export default function WarrantyFormClient() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    orderId: '',
    model: '',
    purchaseDate: '',
    marketplace: 'MS Watches Website',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<{ mode: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/shopify/warranty', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Submission failed');
      }
      setSubmitted({ mode: data.mode || 'local-mirror' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to register warranty.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        <h2 className="mt-4 text-xl font-bold text-neutral-900">
          Warranty Registered Successfully
        </h2>
        <p className="mt-2 text-sm text-neutral-600">
          Your 1-year MS Watches Warranty registration has been recorded (mode:{' '}
          <span className="font-semibold">{submitted.mode}</span>).
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(null);
            setForm({
              name: '',
              email: '',
              phone: '',
              orderId: '',
              model: '',
              purchaseDate: '',
              marketplace: 'MS Watches Website',
            });
          }}
          className="mt-5 rounded-full bg-[#232325] px-6 py-2.5 text-xs font-bold text-[#faf7f2] transition hover:bg-[#f5efe6] hover:text-[#232325]"
        >
          Register Another Watch
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6 flex items-center justify-center gap-2 rounded-full border border-[#e6dccb] bg-[#f5efe6] px-4 py-2 text-xs font-bold text-[#232325]">
        <ShieldCheck className="h-4 w-4 text-[#232325]" />
        1 Year Official Manufacturing Warranty Coverage
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div>
          <label className="block text-xs font-bold text-neutral-800">Full Name *</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Enter your full name"
            className="mt-1.5 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-neutral-900 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-neutral-800">Email Address *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-neutral-900 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-neutral-800">Phone Number *</label>
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98XXXXXXXX"
              className="mt-1.5 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-neutral-900 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-neutral-800">Order ID *</label>
            <input
              type="text"
              required
              value={form.orderId}
              onChange={(e) => setForm({ ...form, orderId: e.target.value })}
              placeholder="e.g. OD12345"
              className="mt-1.5 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-neutral-900 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-neutral-800">
              Watch Model Number *
            </label>
            <input
              type="text"
              required
              value={form.model}
              onChange={(e) => setForm({ ...form, model: e.target.value })}
              placeholder="e.g. CT_9105, CT_2017"
              className="mt-1.5 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-neutral-900 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-neutral-800">Purchase Date *</label>
            <input
              type="date"
              required
              value={form.purchaseDate}
              onChange={(e) => setForm({ ...form, purchaseDate: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-neutral-900 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-neutral-800">Purchased From</label>
            <select
              value={form.marketplace}
              onChange={(e) => setForm({ ...form, marketplace: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm focus:border-neutral-900 focus:outline-none"
            >
              <option value="MS Watches Website">MS Watches Website</option>
              <option value="Amazon">Amazon</option>
              <option value="Flipkart">Flipkart</option>
              <option value="Myntra">Myntra</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-[#232325] py-3.5 text-sm font-bold text-[#faf7f2] transition hover:bg-[#f5efe6] hover:text-[#232325] disabled:opacity-50"
        >
          {submitting ? 'Submitting...' : 'Register Warranty'}
        </button>
      </form>
    </div>
  );
}
