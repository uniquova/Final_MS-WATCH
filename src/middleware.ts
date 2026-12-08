import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === '/cart.js') {
    return NextResponse.rewrite(new URL('/api/storefront/cart', request.url));
  }
  if (pathname === '/cart/add.js') {
    return NextResponse.rewrite(new URL('/api/storefront/cart/add', request.url));
  }
  if (pathname === '/cart/update.js') {
    return NextResponse.rewrite(new URL('/api/storefront/cart/update', request.url));
  }
  if (pathname === '/cart/change.js' || pathname === '/cart/change') {
    const dest = new URL('/api/storefront/cart/change', request.url);
    dest.search = request.nextUrl.search;
    return NextResponse.rewrite(dest);
  }
  if (pathname === '/cart/clear.js') {
    return NextResponse.rewrite(new URL('/api/storefront/cart/clear', request.url));
  }
  if (pathname.startsWith('/products/') && pathname.endsWith('.js')) {
    const handle = pathname.slice('/products/'.length, -3);
    return NextResponse.rewrite(
      new URL(`/api/storefront/product-js/${encodeURIComponent(handle)}`, request.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|cdn/).*)'],
};
