import { NextRequest, NextResponse } from 'next/server';
import { updateCart } from '@/lib/cart-store';
import { applyCartCookies, getCartCookies, parseFlexibleBody } from '@/lib/http-helpers';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const body = await parseFlexibleBody(request);
  const res = await updateCart(getCartCookies(request), {
    updates: body.updates,
    note: typeof body.note === 'string' ? body.note : undefined,
    discount: typeof body.discount === 'string' ? body.discount : undefined,
  });

  return applyCartCookies(
    NextResponse.json(res.cart, { headers: { 'Cache-Control': 'no-store' } }),
    res
  );
}
