import { NextRequest, NextResponse } from 'next/server';
import {
  estimateCoordsFromState,
  estimateLocationFromPincode,
  haversineKm,
  STORE_COORDS,
} from '@/lib/geo';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const pin = (request.nextUrl.searchParams.get('pincode') || '').trim();
  if (!/^[1-9][0-9]{5}$/.test(pin)) {
    return NextResponse.json({ error: 'invalid' }, { status: 400 });
  }

  let city = '';
  let state = '';
  let distanceKm: number | null = null;

  // 1. Instant local estimate from pincode prefix
  const localEst = estimateLocationFromPincode(pin);
  if (localEst) {
    city = localEst.city;
    state = localEst.state;
    distanceKm = localEst.distanceKm;
  }

  // 2. Try India Post API for exact post office city/state (fast 2.5s timeout)
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`, {
      signal: controller.signal,
      next: { revalidate: 86400 },
    });
    clearTimeout(timer);
    if (res.ok) {
      const json = await res.json();
      const postOffice = json?.[0]?.PostOffice?.[0];
      if (postOffice) {
        city = postOffice.District || postOffice.Block || city;
        state = postOffice.State || state;
        if (distanceKm === null) {
          const stateEst = estimateCoordsFromState(state);
          if (stateEst) distanceKm = stateEst.distanceKm;
        }
      }
    }
  } catch {
    // Offline or timeout — keep fallback
  }

  // 3. Try OpenStreetMap Nominatim for exact pincode coordinates if we still don't have km
  if (distanceKm === null || (pin.startsWith('305') && pin !== '305001')) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2000);
      const nomRes = await fetch(
        `https://nominatim.openstreetmap.org/search?postalcode=${pin}&country=India&format=json&limit=1`,
        {
          headers: { 'User-Agent': 'WatchesByMS-Storefront/1.0' },
          signal: controller.signal,
        }
      );
      clearTimeout(timer);
      if (nomRes.ok) {
        const hits = await nomRes.json();
        if (Array.isArray(hits) && hits[0]?.lat && hits[0]?.lon) {
          distanceKm = haversineKm(
            STORE_COORDS.lat,
            STORE_COORDS.lng,
            Number(hits[0].lat),
            Number(hits[0].lon)
          );
        }
      }
    } catch {
      // Keep estimate
    }
  }

  const sameDayPickup = distanceKm !== null && distanceKm <= 25;
  let minDays = 3;
  let days = 5;
  if (distanceKm !== null) {
    if (distanceKm <= 25) {
      minDays = 0;
      days = 1;
    } else if (distanceKm <= 350) {
      minDays = 1;
      days = 3;
    } else if (distanceKm <= 1000) {
      minDays = 2;
      days = 4;
    } else {
      minDays = 4;
      days = 6;
    }
  }

  return NextResponse.json({
    serviceable: true,
    pincode: pin,
    city: city || null,
    state: state || null,
    distance_km: distanceKm,
    min_days: minDays,
    days,
    cod: true,
    same_day_pickup: sameDayPickup,
    store_name: STORE_COORDS.name,
    store_address: STORE_COORDS.address,
  });
}
