import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getCart } from '@/lib/cart-store';
import { getCartCookies } from '@/lib/http-helpers';
import { CONTACT_ERROR, parseCheckoutContact, savePendingCheckout } from '@/lib/order-service';
import { createRazorpayOrder, getRazorpayConfig, isRazorpayConfigured } from '@/lib/razorpay';

export const dynamic = 'force-dynamic';

/**
 * Creates a Razorpay order for the current cart total. The amount always comes from the
 * server-side cart, never from the browser. The cart and address are saved against the
 * Razorpay order id for the webhook (see /api/payments/razorpay/webhook).
 */
export async function POST(request: NextRequest) {
  try {
    if (!isRazorpayConfigured()) {
      return NextResponse.json(
        { error: 'Online payments are not available right now. Please choose Cash on Delivery.' },
        { status: 503 }
      );
    }

    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const contact = parseCheckoutContact(body);
    if (!contact) {
      return NextResponse.json({ error: CONTACT_ERROR }, { status: 400 });
    }

    const { cart } = await getCart(getCartCookies(request));
    if (!cart.items.length) {
      return NextResponse.json({ error: 'Your cart is empty.' }, { status: 400 });
    }
    if (!(cart.total_price > 0)) {
      return NextResponse.json({ error: 'Order total must be greater than zero.' }, { status: 400 });
    }

    const receipt = `CARL-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const order = await createRazorpayOrder({
      amount: cart.total_price,
      currency: cart.currency || 'INR',
      receipt,
      notes: { cart_items: String(cart.item_count) },
    });

    // Saved so the webhook can create the order even if the browser never comes back.
    savePendingCheckout({ razorpayOrderId: order.id, receipt, contact, cart });

    return NextResponse.json({
      keyId: getRazorpayConfig().keyId,
      razorpayOrderId: order.id,
      amount: order.amount,
      currency: order.currency,
      receipt,
    });
  } catch (err) {
    console.error('[razorpay] order create failed:', err);
    return NextResponse.json(
      { error: 'Could not start the payment. Please try again.' },
      { status: 502 }
    );
  }
}
