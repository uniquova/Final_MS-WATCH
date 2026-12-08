import { NextRequest, NextResponse } from 'next/server';
import { LOCAL_CART_COOKIE, SHOPIFY_CART_COOKIE } from './cart-store';

export function toUrlSearchParams(sp: Record<string, string | string[] | undefined>): URLSearchParams {
  const out = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) {
    if (Array.isArray(v)) {
      v.forEach((item) => out.append(k, item));
    } else if (typeof v === 'string') {
      out.set(k, v);
    }
  }
  return out;
}

export function getCartCookies(request: NextRequest): { localSid?: string; shopifyCartId?: string } {
  return {
    localSid: request.cookies.get(LOCAL_CART_COOKIE)?.value,
    shopifyCartId: request.cookies.get(SHOPIFY_CART_COOKIE)?.value,
  };
}

export function applyCartCookies(
  response: NextResponse,
  tokens: { newLocalSid?: string; newShopifyCartId?: string }
): NextResponse {
  if (tokens.newLocalSid) {
    response.cookies.set(LOCAL_CART_COOKIE, tokens.newLocalSid, {
      path: '/',
      maxAge: 2592000,
      sameSite: 'lax',
    });
  }
  if (tokens.newShopifyCartId) {
    response.cookies.set(SHOPIFY_CART_COOKIE, tokens.newShopifyCartId, {
      path: '/',
      maxAge: 2592000,
      sameSite: 'lax',
    });
  }
  return response;
}

function assignNestedField(obj: Record<string, any>, key: string, value: string) {
  const bracketMatch = key.match(/^([^\[\]]+)\[([^\[\]]*)\](?:\[([^\[\]]*)\])?$/);
  if (!bracketMatch) {
    obj[key] = value;
    return;
  }
  const [, root, k1, k2] = bracketMatch;
  if (k2 !== undefined && /^\d+$/.test(k1)) {
    const idx = Number(k1);
    if (!Array.isArray(obj[root])) obj[root] = [];
    if (!obj[root][idx] || typeof obj[root][idx] !== 'object') obj[root][idx] = {};
    obj[root][idx][k2] = value;
  } else if (k1) {
    if (!obj[root] || typeof obj[root] !== 'object' || Array.isArray(obj[root])) obj[root] = {};
    obj[root][k1] = value;
  } else {
    if (!Array.isArray(obj[root])) obj[root] = [];
    obj[root].push(value);
  }
}

export async function parseFlexibleBody(request: NextRequest): Promise<Record<string, any>> {
  const ct = (request.headers.get('content-type') || '').toLowerCase();
  if (ct.includes('application/json')) {
    try {
      return (await request.json()) as Record<string, any>;
    } catch {
      return {};
    }
  }
  if (ct.includes('multipart/form-data') || ct.includes('application/x-www-form-urlencoded')) {
    try {
      const fd = await request.formData();
      const obj: Record<string, any> = {};
      fd.forEach((value, key) => {
        assignNestedField(obj, key, typeof value === 'string' ? value : value.name);
      });
      return obj;
    } catch {
      // fall through
    }
  }
  try {
    const txt = await request.text();
    if (!txt) return {};
    if (txt.trim().startsWith('{')) return JSON.parse(txt) as Record<string, any>;
    const sp = new URLSearchParams(txt);
    const obj: Record<string, any> = {};
    sp.forEach((v, k) => {
      assignNestedField(obj, k, v);
    });
    return obj;
  } catch {
    return {};
  }
}
