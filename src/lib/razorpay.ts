import crypto from 'crypto';

/**
 * Minimal server-side Razorpay client (REST API, no SDK).
 * Docs: https://razorpay.com/docs/api/orders/ and https://razorpay.com/docs/api/payments/
 */

const RAZORPAY_API = 'https://api.razorpay.com/v1';

export function getRazorpayConfig() {
  return {
    keyId: (process.env.RAZORPAY_KEY_ID || '').trim(),
    keySecret: (process.env.RAZORPAY_KEY_SECRET || '').trim(),
  };
}

export function isRazorpayConfigured(): boolean {
  const { keyId, keySecret } = getRazorpayConfig();
  return Boolean(keyId && keySecret);
}

async function razorpayFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { keyId, keySecret } = getRazorpayConfig();
  if (!keyId || !keySecret) {
    throw new Error('Razorpay is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local.');
  }
  const response = await fetch(`${RAZORPAY_API}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`,
      ...(init.headers || {}),
    },
    cache: 'no-store',
  });
  const json = (await response.json().catch(() => ({}))) as T & {
    error?: { description?: string; code?: string };
  };
  if (!response.ok) {
    throw new Error(`Razorpay API error (${response.status}): ${json.error?.description || 'request failed'}`);
  }
  return json;
}

export interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
  receipt: string | null;
  status: string;
}

export interface RazorpayPayment {
  id: string;
  order_id: string | null;
  amount: number;
  currency: string;
  status: 'created' | 'authorized' | 'captured' | 'refunded' | 'failed';
  method: string;
  vpa?: string | null;
  bank?: string | null;
  wallet?: string | null;
  card?: { last4?: string; network?: string } | null;
}

/** Create a Razorpay order. `amount` is in the smallest currency unit (paise). */
export function createRazorpayOrder(input: {
  amount: number;
  currency: string;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<RazorpayOrder> {
  return razorpayFetch<RazorpayOrder>('/orders', {
    method: 'POST',
    body: JSON.stringify({ ...input, amount: Math.round(input.amount) }),
  });
}

export function fetchRazorpayPayment(paymentId: string): Promise<RazorpayPayment> {
  return razorpayFetch<RazorpayPayment>(`/payments/${encodeURIComponent(paymentId)}`);
}

/** Verify the checkout signature: HMAC_SHA256(order_id + "|" + payment_id, key_secret). */
export function verifyRazorpaySignature(orderId: string, paymentId: string, signature: string): boolean {
  const { keySecret } = getRazorpayConfig();
  if (!keySecret || !orderId || !paymentId || !signature) return false;
  const expected = crypto.createHmac('sha256', keySecret).update(`${orderId}|${paymentId}`).digest('hex');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(signature, 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function isRazorpayWebhookConfigured(): boolean {
  return Boolean((process.env.RAZORPAY_WEBHOOK_SECRET || '').trim());
}

/** Verify X-Razorpay-Signature: HMAC_SHA256(raw request body, webhook secret), hex. */
export function verifyRazorpayWebhookSignature(rawBody: string, signature: string | null): boolean {
  const secret = (process.env.RAZORPAY_WEBHOOK_SECRET || '').trim();
  if (!secret || !signature) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody, 'utf8').digest('hex');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(signature, 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** Human-readable payment detail, e.g. "UPI · name@okicici" or "Visa card ending 4242". */
export function describeRazorpayPayment(p: RazorpayPayment): string {
  switch (p.method) {
    case 'upi':
      return p.vpa ? `UPI · ${p.vpa}` : 'UPI';
    case 'card':
      return `${p.card?.network || 'Card'} card ending ${p.card?.last4 || '****'}`;
    case 'netbanking':
      return p.bank ? `NetBanking · ${p.bank}` : 'NetBanking';
    case 'wallet':
      return p.wallet ? `Wallet · ${p.wallet}` : 'Wallet';
    default:
      return p.method || 'Online payment';
  }
}
