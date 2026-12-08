import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { DATA_DIR, isWatchProduct, loadCatalog, localImagePath, type CatalogCache } from './catalog';
import { amountToPaise } from './shopify/mappers';
import type { CartLineItem, CartState } from './shopify/types';

export const LOCAL_CART_COOKIE = 'watch_cart_sid';
export const SHOPIFY_CART_COOKIE = 'shopify_cart_id';

interface LocalSessionCart {
  token: string;
  items: Record<string, { quantity: number; properties: Record<string, string> }>;
  note: string;
  attributes: Record<string, string>;
  discount: string;
}

const CARTS_FILE = path.join(DATA_DIR, '.carts.json');
const localCarts = new Map<string, LocalSessionCart>();

function loadLocalCarts() {
  if (localCarts.size > 0) return;
  if (!fs.existsSync(CARTS_FILE)) return;
  try {
    const saved = JSON.parse(fs.readFileSync(CARTS_FILE, 'utf8')) as Record<string, LocalSessionCart>;
    for (const [k, v] of Object.entries(saved)) {
      localCarts.set(k, v);
    }
  } catch {
    // ignore corrupt cart cache
  }
}

function saveLocalCarts() {
  try {
    const obj: Record<string, LocalSessionCart> = {};
    for (const [k, v] of localCarts.entries()) obj[k] = v;
    fs.writeFileSync(CARTS_FILE, JSON.stringify(obj), 'utf8');
  } catch {
    // ignore write failure
  }
}

function getOrCreateLocalSession(existingSid?: string): { session: LocalSessionCart; newCookieSid?: string } {
  loadLocalCarts();
  let sid = existingSid || '';
  let newCookieSid: string | undefined;
  if (!sid || !localCarts.has(sid)) {
    if (!sid) sid = crypto.randomBytes(16).toString('hex');
    if (!localCarts.has(sid)) {
      localCarts.set(sid, { token: sid, items: {}, note: '', attributes: {}, discount: '' });
    }
    newCookieSid = sid;
  }
  return { session: localCarts.get(sid)!, newCookieSid };
}

function buildLocalCartState(session: LocalSessionCart, { variantById }: CatalogCache): CartState {
  const items: CartLineItem[] = [];
  let originalTotal = 0;
  let mrpTotal = 0;
  let totalWeight = 0;
  let itemCount = 0;

  for (const [vid, entry] of Object.entries(session.items)) {
    const found = variantById.get(String(vid));
    if (!found || entry.quantity <= 0 || !isWatchProduct(found.product)) continue;
    const { product, variant } = found;
    const qty = entry.quantity;
    const price = amountToPaise(variant.price);
    const compare = Math.max(amountToPaise(variant.compare_at_price), price);
    const imgObj = product.images?.[0] || null;
    const imgUrl = localImagePath(variant.featured_image?.src || imgObj?.src || '');
    const vTitle = variant.title && variant.title !== 'Default Title' ? variant.title : null;
    const fullTitle = vTitle ? `${product.title} - ${vTitle}` : product.title;
    const key = `${vid}:local`;

    originalTotal += price * qty;
    mrpTotal += compare * qty;
    totalWeight += (variant.grams || 0) * qty;
    itemCount += qty;

    const isJewel = false;

    items.push({
      id: Number(vid),
      properties: entry.properties || {},
      quantity: qty,
      variant_id: Number(vid),
      key,
      title: fullTitle,
      product_title: product.title,
      variant_title: vTitle,
      price,
      original_price: price,
      discounted_price: price,
      line_price: price * qty,
      original_line_price: price * qty,
      presentment_price: price / 100,
      total_discount: 0,
      discounts: [],
      sku: variant.sku || '',
      grams: variant.grams || 0,
      vendor: product.vendor && !/carlington/i.test(product.vendor) ? product.vendor : 'MS Watches',
      taxable: true,
      product_id: product.id,
      product_has_only_default_variant: (product.variants || []).length <= 1 && !vTitle,
      gift_card: false,
      final_price: price,
      final_line_price: price * qty,
      url: `/products/${product.handle}?variant=${vid}`,
      featured_image: {
        alt: product.title,
        aspect_ratio: (imgObj?.width || 1) / (imgObj?.height || 1),
        height: imgObj?.height || 1000,
        url: imgUrl,
        width: imgObj?.width || 1000,
      },
      image: imgUrl,
      handle: product.handle,
      requires_shipping: true,
      product_type: product.product_type || '',
      compare_at_price: compare,
      is_jewellery: isJewel,
    });
  }

  const bogoFreeCount = 0;
  const bogoDiscount = 0;

  const discountCodes: Array<{ code: string; applicable: boolean }> = [];
  let couponDiscount = 0;
  const code = (session.discount || '').trim().toUpperCase();
  if (code) {
    if (code === 'CARLINGTON10' || code === 'WELCOME10' || code === 'MS10') {
      couponDiscount = Math.round(originalTotal * 0.1);
      discountCodes.push({ code, applicable: true });
    } else {
      discountCodes.push({ code, applicable: false });
    }
  }

  const totalDiscount = couponDiscount;
  const totalPrice = Math.max(0, originalTotal - totalDiscount);

  return {
    token: session.token,
    checkoutUrl: '/cart',
    note: session.note || null,
    attributes: session.attributes || {},
    original_total_price: originalTotal,
    total_price: totalPrice,
    total_discount: totalDiscount,
    bogo_discount: bogoDiscount,
    bogo_free_count: bogoFreeCount,
    jewel_count: 0,
    mrp_total_price: mrpTotal,
    total_weight: totalWeight,
    item_count: itemCount,
    items,
    requires_shipping: true,
    currency: 'INR',
    items_subtotal_price: originalTotal,
    cart_level_discount_applications: [],
    discount_codes: discountCodes,
  };
}

export async function getCart(cookiesMap: { localSid?: string; shopifyCartId?: string }): Promise<{
  cart: CartState;
  newLocalSid?: string;
  newShopifyCartId?: string;
}> {
  const { session, newCookieSid } = getOrCreateLocalSession(cookiesMap.localSid);
  return { cart: buildLocalCartState(session, await loadCatalog()), newLocalSid: newCookieSid };
}

export async function addToCart(
  cookiesMap: { localSid?: string; shopifyCartId?: string },
  itemsToAdd: Array<{ id: string | number; quantity: number; properties?: Record<string, string> }>
): Promise<{
  cart: CartState;
  addedVariantIds: string[];
  newLocalSid?: string;
  newShopifyCartId?: string;
}> {
  const { session, newCookieSid } = getOrCreateLocalSession(cookiesMap.localSid);
  const catalog = await loadCatalog();
  const { variantById } = catalog;
  const addedVariantIds: string[] = [];

  for (const it of itemsToAdd) {
    const vid = String(it.id);
    const qty = Math.max(1, Number(it.quantity) || 1);
    if (variantById.has(vid)) {
      session.items[vid] = {
        quantity: (session.items[vid]?.quantity || 0) + qty,
        properties: it.properties || {},
      };
      addedVariantIds.push(vid);
    }
  }
  saveLocalCarts();
  return {
    cart: buildLocalCartState(session, catalog),
    addedVariantIds,
    newLocalSid: newCookieSid,
  };
}

export async function updateCart(
  cookiesMap: { localSid?: string; shopifyCartId?: string },
  payload: { updates?: Record<string, number>; note?: string; discount?: string }
): Promise<{ cart: CartState; newLocalSid?: string; newShopifyCartId?: string }> {
  const { session, newCookieSid } = getOrCreateLocalSession(cookiesMap.localSid);
  const catalog = await loadCatalog();
  const { variantById } = catalog;
  if (payload.updates) {
    for (const [k, q] of Object.entries(payload.updates)) {
      const vid = String(k).split(':')[0];
      const qty = Math.max(0, Number(q) || 0);
      if (qty === 0) delete session.items[vid];
      else if (variantById.has(vid)) {
        session.items[vid] = { quantity: qty, properties: session.items[vid]?.properties || {} };
      }
    }
  }
  if (typeof payload.note === 'string') session.note = payload.note;
  if (typeof payload.discount === 'string') session.discount = payload.discount;
  saveLocalCarts();
  return { cart: buildLocalCartState(session, catalog), newLocalSid: newCookieSid };
}

export async function changeCartLine(
  cookiesMap: { localSid?: string; shopifyCartId?: string },
  payload: { id?: string; line?: number; quantity: number }
): Promise<{ cart: CartState; newLocalSid?: string; newShopifyCartId?: string }> {
  const { session, newCookieSid } = getOrCreateLocalSession(cookiesMap.localSid);
  const rawId = String(payload.id || '');
  const vid = rawId.split(':')[0];
  const qty = Math.max(0, Number(payload.quantity) || 0);
  if (vid && session.items[vid]) {
    if (qty === 0) delete session.items[vid];
    else session.items[vid].quantity = qty;
  } else if (payload.line && payload.line > 0) {
    const keys = Object.keys(session.items);
    const k = keys[payload.line - 1];
    if (k) {
      if (qty === 0) delete session.items[k];
      else session.items[k].quantity = qty;
    }
  }
  saveLocalCarts();
  return { cart: buildLocalCartState(session, await loadCatalog()), newLocalSid: newCookieSid };
}

export async function clearCart(cookiesMap: { localSid?: string; shopifyCartId?: string }): Promise<{
  cart: CartState;
  newLocalSid?: string;
  newShopifyCartId?: string;
}> {
  const { session, newCookieSid } = getOrCreateLocalSession(cookiesMap.localSid);
  session.items = {};
  session.discount = '';
  saveLocalCarts();
  return { cart: buildLocalCartState(session, await loadCatalog()), newLocalSid: newCookieSid };
}
