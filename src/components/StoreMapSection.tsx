'use client';

import React, { useState } from 'react';
import {
  Clock,
  ExternalLink,
  LocateFixed,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Store,
  Truck,
} from 'lucide-react';
import { BRAND_INFO } from '@/data/storefront-config';
import { haversineKm, STORE_COORDS } from '@/lib/geo';

export default function StoreMapSection() {
  const [pincode, setPincode] = useState('');
  const [loading, setLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [result, setResult] = useState<{
    label: string;
    distanceKm: number | null;
    etaText: string;
    sameDay: boolean;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handlePincodeCheck(e: React.FormEvent) {
    e.preventDefault();
    const clean = pincode.trim();
    if (!/^[1-9][0-9]{5}$/.test(clean)) {
      setError('Please enter a valid 6-digit Indian pincode.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/pincode?pincode=${clean}`);
      const data = await res.json();
      if (!res.ok || data.error) throw new Error();
      const locLabel = [data.city, data.state].filter(Boolean).join(', ') || `Pincode ${clean}`;
      const etaText = data.same_day_pickup
        ? 'Same-day Ajmer delivery & Free Store Pickup available'
        : `Estimated delivery in ${data.min_days}–${data.days} days (COD available)`;
      setResult({
        label: locLabel,
        distanceKm: typeof data.distance_km === 'number' ? data.distance_km : null,
        etaText,
        sameDay: Boolean(data.same_day_pickup),
      });
    } catch {
      setError('Could not calculate distance for this pincode right now.');
    } finally {
      setLoading(false);
    }
  }

  function handleUseMyLocation() {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    setError(null);
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const km = haversineKm(
          STORE_COORDS.lat,
          STORE_COORDS.lng,
          pos.coords.latitude,
          pos.coords.longitude
        );
        const sameDay = km <= 25;
        setResult({
          label: 'Your Current GPS Location',
          distanceKm: km,
          etaText: sameDay
            ? 'You are near our Ajmer store! Same-day delivery & store pickup ready.'
            : km <= 350
            ? 'Estimated courier delivery in 1–3 days from Ajmer.'
            : 'Pan-India insured express shipping in 3–6 days from Ajmer.',
          sameDay,
        });
        setGpsLoading(false);
      },
      () => {
        setError('Location permission denied. Please enter your 6-digit pincode instead.');
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  return (
    <section
      id="store-locator"
      className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-14 transition-colors duration-300"
    >
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent-gold)]">
              Visit Our Flagship Store
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              {BRAND_INFO.name} · {BRAND_INFO.legalName}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Check your exact distance in km from our Madar Gate, Ajmer showroom &amp; delivery ETA.
            </p>
          </div>
          <a
            href={STORE_COORDS.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 self-start rounded-full bg-[var(--btn-primary-bg)] px-5 py-2.5 text-xs font-bold text-[var(--btn-primary-text)] shadow-sm transition hover:opacity-90"
          >
            <Navigation className="h-3.5 w-3.5" />
            Get Directions on Google Maps
            <ExternalLink className="h-3 w-3 opacity-75" />
          </a>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Interactive Map Embed */}
          <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-sm lg:col-span-7">
            <div className="relative h-[320px] w-full sm:h-[380px]">
              <iframe
                title="MahaShakti Watch Company Madar Gate Ajmer Map"
                src={STORE_COORDS.osmEmbedUrl}
                className="h-full w-full border-0 dark:brightness-90 dark:contrast-110"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/95 px-4 py-2.5 backdrop-blur-md shadow-md">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent-gold)]/15 text-[var(--accent-gold)]">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[var(--text-primary)]">
                      {BRAND_INFO.legalName}
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      Madar Gate, Ajmer, Rajasthan 305001
                    </p>
                  </div>
                </div>
                <a
                  href={STORE_COORDS.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-[11px] font-bold text-[var(--text-primary)] transition hover:bg-[var(--bg-surface)]"
                >
                  Open Maps
                </a>
              </div>
            </div>
          </div>

          {/* Distance (km) Calculator + Store Details */}
          <div className="flex flex-col justify-between gap-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-sm lg:col-span-5">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-gold)]/15 text-[var(--accent-gold)]">
                  <Store className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    Distance &amp; Delivery Calculator (km)
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Calculate distance from our Ajmer showroom
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleUseMyLocation}
                  disabled={gpsLoading}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs font-bold text-[var(--text-primary)] transition hover:border-[var(--accent-gold)] disabled:opacity-50"
                >
                  <LocateFixed className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                  {gpsLoading ? 'Detecting GPS...' : 'Use My Current Location'}
                </button>
              </div>

              <form onSubmit={handlePincodeCheck} className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  inputMode="numeric"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="Enter 6-digit pincode (e.g. 305001)"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-gold)] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="shrink-0 rounded-xl bg-[var(--btn-primary-bg)] px-4 py-2.5 text-xs font-bold text-[var(--btn-primary-text)] transition hover:opacity-90 disabled:opacity-50"
                >
                  {loading ? '...' : 'Check km'}
                </button>
              </form>

              {error && <p className="text-xs font-medium text-red-500">{error}</p>}

              {result && (
                <div className="rounded-xl border border-[var(--accent-gold)]/40 bg-[var(--accent-gold)]/10 p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[var(--text-primary)]">
                      {result.label}
                    </span>
                    {result.distanceKm !== null && (
                      <span className="rounded-full bg-[var(--btn-primary-bg)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--btn-primary-text)]">
                        {result.distanceKm} km away
                      </span>
                    )}
                  </div>
                  <p className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                    <Truck className="h-3.5 w-3.5 shrink-0 text-[var(--accent-gold)]" />
                    {result.etaText}
                  </p>
                </div>
              )}
            </div>

            {/* Store Contact Quick Actions */}
            <div className="space-y-2.5 border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-secondary)]">
              <div className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                <span>{BRAND_INFO.supportHours}</span>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <a
                  href={`tel:${BRAND_INFO.whatsappDisplay.replace(/\s+/g, '')}`}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-bold text-[var(--text-primary)] transition hover:border-[var(--accent-gold)]"
                >
                  <Phone className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                  {BRAND_INFO.whatsappDisplay}
                </a>
                <a
                  href={`https://api.whatsapp.com/send?phone=${BRAND_INFO.whatsappNumber}&text=${encodeURIComponent(
                    'Hello Watches By MS, I would like to inquire about a watch.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 font-bold text-white transition hover:bg-emerald-700"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp Store
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
