import { NextRequest, NextResponse } from 'next/server';
import { finalizeOrder, findOrderByPaymentId, getPendingCheckout } from '@/lib/order-service';
import {
  isRazorpayWebhookConfigured,
  verifyRazorpayWebhookSignature,
  type RazorpayPayment,
} from '@/lib/razorpay';

export const dynamic = 'force-dynamic';

const HANDLED_EVENTS = new Set(['payment.captured', 'payment.authorized', 'order.paid']);

interface RazorpayWebhookEvent {
  event: string;
  payload?: {
    payment?: { entity?: RazorpayPayment };
  };
}

/**
 * Razorpay webhook. Creates the order server-side when a payment succeeds, so a paid order
 * is never lost if the customer closes the browser before /api/checkout runs.
 * Configure in Razorpay Dashboard -> Webhooks with events: payment.captured, payment.authorized, order.paid.
 *
 * Responds 2xx for anything that shouldn't be retried; 5xx only for failures worth retrying.
 */
export async function POST(request: NextRequest) {
  if (!isRazorpayWebhookConfigured()) {
    return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 503 });
  }

  const rawBody = await request.text();
  if (!verifyRazorpayWebhookSignature(rawBody, request.headers.get('x-razorpay-signature'))) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  let event: RazorpayWebhookEvent;
  try {
    event = JSON.parse(rawBody) as RazorpayWebhookEvent;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  if (!HANDLED_EVENTS.has(event.event)) {
    return NextResponse.json({ ok: true, ignored: event.event });
  }

  const payment = event.payload?.payment?.entity;
  if (!payment?.id || !payment.order_id) {
    return NextResponse.json({ ok: true, ignored: 'no payment/order id' });
  }
  if (payment.status !== 'captured' && payment.status !== 'authorized') {
    return NextResponse.json({ ok: true, ignored: `payment status ${payment.status}` });
  }

  const existing = findOrderByPaymentId(payment.id);
  if (existing) {
    return NextResponse.json({ ok: true, orderId: existing.orderId, duplicate: true });
  }

  const pending = getPendingCheckout(payment.order_id);
  if (!pending) {
    // Not created by this storefront (or older than 7 days): nothing to build the order from.
    console.warn('[razorpay-webhook] no pending checkout for', payment.order_id, payment.id);
    return NextResponse.json({ ok: true, ignored: 'unknown order' });
  }

  if (payment.amount !== pending.cart.total_price || payment.currency !== (pending.cart.currency || 'INR')) {
    console.error('[razorpay-webhook] amount mismatch, needs manual review', {
      paymentId: payment.id,
      paid: payment.amount,
      expected: pending.cart.total_price,
    });
    return NextResponse.json({ ok: true, ignored: 'amount mismatch' });
  }

  try {
    const order = await finalizeOrder({
      cart: pending.cart,
      contact: pending.contact,
      payment,
      source: 'webhook',
    });
    console.info('[razorpay-webhook] order finalised', order.orderId, 'for payment', payment.id);
    return NextResponse.json({ ok: true, orderId: order.orderId });
  } catch (e) {
    console.error('[razorpay-webhook] finalise failed (Razorpay will retry):', e);
    return NextResponse.json({ error: 'Could not finalise order' }, { status: 500 });
  }
}
