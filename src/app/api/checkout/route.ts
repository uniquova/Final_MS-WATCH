import { NextRequest, NextResponse } from 'next/server';
import { clearCart, getCart } from '@/lib/cart-store';
import { applyCartCookies, getCartCookies } from '@/lib/http-helpers';
import {
  CONTACT_ERROR,
  finalizeOrder,
  findOrderByPaymentId,
  getPendingCheckout,
  parseCheckoutContact,
  type StoredOrder,
} from '@/lib/order-service';
import {
  fetchRazorpayPayment,
  isRazorpayConfigured,
  verifyRazorpaySignature,
  type RazorpayPayment,
} from '@/lib/razorpay';

export const dynamic = 'force-dynamic';

interface CheckoutBody {
  email?: string;
  phone?: string;
  fullName?: string;
  address?: string;
  apartment?: string;
  city?: string;
  state?: string;
  pincode?: string;
  /** 'cod' for Cash on Delivery; anything else means a Razorpay online payment. */
  paymentMethod?: 'upi' | 'card' | 'netbanking' | 'cod';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
}

function orderResponse(order: StoredOrder) {
  return NextResponse.json({
    ok: true,
    orderId: order.orderId,
    shopifyOrderId: order.shopifyOrderId ?? null,
    shopifyOrderName: order.shopifyOrderName ?? null,
    order,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CheckoutBody;
    const cookiesMap = getCartCookies(request);
    const isCod = body.paymentMethod === 'cod';

    // --- Cash on Delivery ---------------------------------------------------
    if (isCod) {
      const { cart } = await getCart(cookiesMap);
      if (!cart.items.length) {
        return NextResponse.json({ error: 'Your cart is empty.' }, { status: 400 });
      }
      const contact = parseCheckoutContact(body as Record<string, unknown>);
      if (!contact) return NextResponse.json({ error: CONTACT_ERROR }, { status: 400 });

      const order = await finalizeOrder({ cart, contact, payment: null, source: 'browser' });
      return applyCartCookies(orderResponse(order), await clearCart(cookiesMap));
    }

    // --- Razorpay online payment -------------------------------------------
    if (!isRazorpayConfigured()) {
      return NextResponse.json(
        { error: 'Online payments are not available right now. Please choose Cash on Delivery.' },
        { status: 503 }
      );
    }

    const rzpOrderId = (body.razorpayOrderId || '').trim();
    const rzpPaymentId = (body.razorpayPaymentId || '').trim();
    const rzpSignature = (body.razorpaySignature || '').trim();
    if (!rzpOrderId || !rzpPaymentId || !rzpSignature) {
      return NextResponse.json({ error: 'Payment was not completed.' }, { status: 400 });
    }
    if (!verifyRazorpaySignature(rzpOrderId, rzpPaymentId, rzpSignature)) {
      return NextResponse.json({ error: 'Payment verification failed.' }, { status: 400 });
    }

    // Already placed (double submit, or the webhook got there first).
    const existing = findOrderByPaymentId(rzpPaymentId);
    if (existing) {
      return applyCartCookies(orderResponse(existing), await clearCart(cookiesMap));
    }

    let payment: RazorpayPayment;
    try {
      payment = await fetchRazorpayPayment(rzpPaymentId);
    } catch (e) {
      console.error('[checkout] Razorpay payment lookup failed:', e);
      return NextResponse.json(
        {
          error: `We couldn't confirm your payment yet. Please don't pay again; contact support with payment ID ${rzpPaymentId}.`,
        },
        { status: 502 }
      );
    }

    if (payment.order_id !== rzpOrderId || (payment.status !== 'captured' && payment.status !== 'authorized')) {
      return NextResponse.json({ error: `Payment is not complete (status: ${payment.status}).` }, { status: 402 });
    }

    // Prefer the cart + address saved when the payment started: it's exactly what was paid for.
    const pending = getPendingCheckout(rzpOrderId);
    const cart = pending?.cart ?? (await getCart(cookiesMap)).cart;
    const contact = pending?.contact ?? parseCheckoutContact(body as Record<string, unknown>);
    if (!contact) return NextResponse.json({ error: CONTACT_ERROR }, { status: 400 });

    if (!cart.items.length || payment.amount !== cart.total_price || payment.currency !== (cart.currency || 'INR')) {
      console.error('[checkout] Razorpay amount mismatch', {
        paymentId: rzpPaymentId,
        paid: payment.amount,
        cartTotal: cart.total_price,
      });
      return NextResponse.json(
        {
          error: `Your cart changed after payment. Please contact support with payment ID ${rzpPaymentId} so we can complete or refund it.`,
        },
        { status: 409 }
      );
    }

    const order = await finalizeOrder({ cart, contact, payment, source: 'browser' });
    return applyCartCookies(orderResponse(order), await clearCart(cookiesMap));
  } catch (err) {
    console.error('[checkout] failed:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Checkout failed.' },
      { status: 500 }
    );
  }
}
