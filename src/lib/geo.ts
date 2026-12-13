// Store coordinates: MahaShakti Watch Company (Watches By MS), Madar Gate, Ajmer, Rajasthan 305001
export const STORE_COORDS = {
  lat: 26.4539,
  lng: 74.6368,
  name: 'Watches By MS (MahaShakti Watch Company)',
  address: 'Madar Gate, Ajmer, Rajasthan 305001',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=MahaShakti+Watch+Company+Madar+Gate+Ajmer+Rajasthan+305001',
  osmEmbedUrl:
    'https://www.openstreetmap.org/export/embed.html?bbox=74.6218%2C26.4439%2C74.6518%2C26.4639&layer=mapnik&marker=26.4539%2C74.6368',
};

/** Haversine distance in kilometers between two lat/lng points */
export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

/** Approximate coordinates for major Indian 3-digit pincode prefixes / cities for instant offline fallback */
const PIN_PREFIX_COORDS: Record<string, { lat: number; lng: number; city: string; state: string }> = {
  '305': { lat: 26.4499, lng: 74.6399, city: 'Ajmer', state: 'Rajasthan' },
  '302': { lat: 26.9124, lng: 75.7873, city: 'Jaipur', state: 'Rajasthan' },
  '306': { lat: 25.7711, lng: 73.3234, city: 'Pali', state: 'Rajasthan' },
  '311': { lat: 25.3407, lng: 74.6313, city: 'Bhilwara', state: 'Rajasthan' },
  '313': { lat: 24.5854, lng: 73.7125, city: 'Udaipur', state: 'Rajasthan' },
  '324': { lat: 25.2138, lng: 75.8648, city: 'Kota', state: 'Rajasthan' },
  '342': { lat: 26.2389, lng: 73.0243, city: 'Jodhpur', state: 'Rajasthan' },
  '334': { lat: 28.0229, lng: 73.3119, city: 'Bikaner', state: 'Rajasthan' },
  '301': { lat: 27.553, lng: 76.6346, city: 'Alwar', state: 'Rajasthan' },
  '110': { lat: 28.6139, lng: 77.209, city: 'New Delhi', state: 'Delhi' },
  '122': { lat: 28.4595, lng: 77.0266, city: 'Gurugram', state: 'Haryana' },
  '201': { lat: 28.5355, lng: 77.391, city: 'Noida', state: 'Uttar Pradesh' },
  '380': { lat: 23.0225, lng: 72.5714, city: 'Ahmedabad', state: 'Gujarat' },
  '395': { lat: 21.1702, lng: 72.8311, city: 'Surat', state: 'Gujarat' },
  '400': { lat: 19.076, lng: 72.8777, city: 'Mumbai', state: 'Maharashtra' },
  '411': { lat: 18.5204, lng: 73.8567, city: 'Pune', state: 'Maharashtra' },
  '452': { lat: 22.7196, lng: 75.8577, city: 'Indore', state: 'Madhya Pradesh' },
  '462': { lat: 23.2599, lng: 77.4126, city: 'Bhopal', state: 'Madhya Pradesh' },
  '500': { lat: 17.385, lng: 78.4867, city: 'Hyderabad', state: 'Telangana' },
  '560': { lat: 12.9716, lng: 77.5946, city: 'Bengaluru', state: 'Karnataka' },
  '600': { lat: 13.0827, lng: 80.2707, city: 'Chennai', state: 'Tamil Nadu' },
  '700': { lat: 22.5726, lng: 88.3639, city: 'Kolkata', state: 'West Bengal' },
  '160': { lat: 30.7333, lng: 76.7794, city: 'Chandigarh', state: 'Chandigarh' },
  '226': { lat: 26.8467, lng: 80.9462, city: 'Lucknow', state: 'Uttar Pradesh' },
};

const STATE_FALLBACK_COORDS: Record<string, { lat: number; lng: number }> = {
  Rajasthan: { lat: 26.9124, lng: 75.7873 },
  Delhi: { lat: 28.6139, lng: 77.209 },
  Gujarat: { lat: 23.0225, lng: 72.5714 },
  Maharashtra: { lat: 19.076, lng: 72.8777 },
  'Madhya Pradesh': { lat: 23.2599, lng: 77.4126 },
  Haryana: { lat: 29.0588, lng: 76.0856 },
  'Uttar Pradesh': { lat: 26.8467, lng: 80.9462 },
  Punjab: { lat: 31.1471, lng: 75.3412 },
  Karnataka: { lat: 12.9716, lng: 77.5946 },
  'Tamil Nadu': { lat: 13.0827, lng: 80.2707 },
  Telangana: { lat: 17.385, lng: 78.4867 },
  'West Bengal': { lat: 22.5726, lng: 88.3639 },
};

export function estimateLocationFromPincode(pin: string) {
  const prefix3 = pin.slice(0, 3);
  const match = PIN_PREFIX_COORDS[prefix3];
  if (match) {
    const distanceKm =
      prefix3 === '305' && pin === '305001'
        ? 0.5
        : haversineKm(STORE_COORDS.lat, STORE_COORDS.lng, match.lat, match.lng);
    return {
      city: match.city,
      state: match.state,
      lat: match.lat,
      lng: match.lng,
      distanceKm,
    };
  }
  return null;
}

export function estimateCoordsFromState(stateName?: string) {
  if (!stateName) return null;
  const hit = STATE_FALLBACK_COORDS[stateName];
  if (!hit) return null;
  return {
    ...hit,
    distanceKm: haversineKm(STORE_COORDS.lat, STORE_COORDS.lng, hit.lat, hit.lng),
  };
}
