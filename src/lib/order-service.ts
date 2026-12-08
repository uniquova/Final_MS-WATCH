import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { DATA_DIR } from './catalog';
import { describeRazorpayPayment, type RazorpayPayment } from './razorpay';
import { shopifyAdminFetch } from './shopify/client';
import { isAdminConfigured } from './shopify/config';
import { toVariantGid } from './shopify/mappers';
import type { CartState } from './shopify/types';

/**
 * Shared order finalisation used by both the browser checkout (/api/checkout) and the
 * Razorpay webhook. Finalising the same Razorpay payment twice returns the first order.
 */

export interface CheckoutContact {
  email: string;
  phone: string;
  fullName: string;
  address: string;
  apartment: string;
  city: string;
  state: string;
  pincode: string;
}

export interface StoredOrder {
  orderId: string;
  createdAt: string;
  status: string;
  source: 'browser' | 'webhook';
  customer: { fullName: string; email: string; phone: string };
  shippingAddress: { address: string; apartment: string; city: string; state: string; pincode: string };
  payment: {
    method: string;
    detail: string;
    gateway: 'razorpay' | 'cod';
    razorpayPaymentId?: string;
    razorpayOrderId?: string;
  };
  items: Array<{ title: string; variant: string | null; quantity: number; price: number; lineTotal: number; image: string }>;
  totals: { mrpTotal: number; subtotal: number; discount: number; shipping: number; grandTotal: number; currency: string };
  discountCodes: Array<{ code: string; applicable: boolean }>;
  note: string | null;
  shopifyOrderId?: string;
  shopifyOrderName?: string;
  shopifySyncError?: string;
}

interface PendingCheckout {
  razorpayOrderId: string;
  receipt: string;
  createdAt: string;
  status: 'pending' | 'completed';
  orderId?: string;
  contact: CheckoutContact;
  cart: CartState;
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

export function parseCheckoutContact(body: Record<string, unknown>): CheckoutContact | null {
  const str = (k: string) => String(body[k] ?? '').trim();
  const contact: CheckoutContact = {
    email: str('email'),
    phone: str('phone'),
    fullName: str('fullName'),
    address: str('address'),
    apartment: str('apartment'),
    city: str('city'),
    state: str('state'),
    pincode: str('pincode'),
  };
  const ok =
    contact.email && contact.phone && contact.fullName && contact.address && contact.city && contact.state &&
    /^[1-9][0-9]{5}$/.test(contact.pincode);
  return ok ? contact : null;
}

export const CONTACT_ERROR = 'Please complete all required contact, address, and 6-digit pincode fields.';

// ---------------------------------------------------------------------------
// Local JSON storage (data/.orders.json, data/.pending-payments.json)
// ---------------------------------------------------------------------------

const ORDERS_FILE = () => path.join(DATA_DIR, '.orders.json');
const PENDING_FILE = () => path.join(DATA_DIR, '.pending-payments.json');
const PENDING_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function readJson<T>(file: string, fallback: T): T {
  try {
    return fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, 'utf8')) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(file: string, value: unknown) {
  try {
    fs.writeFileSync(file, JSON.stringify(value, null, 2), 'utf8');
  } catch (e) {
    console.error(`[orders] could not write ${path.basename(file)}:`, e);
  }
}

export function readLocalOrders(): StoredOrder[] {
  return readJson<StoredOrder[]>(ORDERS_FILE(), []);
}

export function findOrderByPaymentId(paymentId: string): StoredOrder | undefined {
  return readLocalOrders().find((o) => o?.payment?.razorpayPaymentId === paymentId);
}

export function savePendingCheckout(entry: Omit<PendingCheckout, 'createdAt' | 'status'>) {
  const all = readJson<Record<string, PendingCheckout>>(PENDING_FILE(), {});
  const cutoff = Date.now() - PENDING_TTL_MS;
  for (const [id, p] of Object.entries(all)) {
    if (Date.parse(p.createdAt) < cutoff) delete all[id];
  }
  all[entry.razorpayOrderId] = { ...entry, createdAt: new Date().toISOString(), status: 'pending' };
  writeJson(PENDING_FILE(), all);
}

export function getPendingCheckout(razorpayOrderId: string): PendingCheckout | undefined {
  return readJson<Record<string, PendingCheckout>>(PENDING_FILE(), {})[razorpayOrderId];
}

function markPendingCompleted(razorpayOrderId: string, orderId: string) {
  const all = readJson<Record<string, PendingCheckout>>(PENDING_FILE(), {});
  if (all[razorpayOrderId]) {
    all[razorpayOrderId] = { ...all[razorpayOrderId], status: 'completed', orderId };
    writeJson(PENDING_FILE(), all);
  }
}

// ---------------------------------------------------------------------------
// Shopify helpers
// ---------------------------------------------------------------------------

const ORDER_CREATE_MUTATION = /* GraphQL */ `
  mutation CheckoutOrderCreate($order: OrderCreateOrderInput!, $options: OrderCreateOptionsInput) {
    orderCreate(order: $order, options: $options) {
      order {
        id
        name
      }
      userErrors {
        field
        message
      }
    }
  }
`;

interface OrderCreateResult {
  orderCreate: {
    order: { id: string; name: string } | null;
    userErrors: Array<{ field: string[] | null; message: string }>;
  };
}

/** Normalise Indian mobile numbers to E.164; returns undefined if it can't be made valid. */
function toE164(phone: string): string | undefined {
  const digits = phone.replace(/\D/g, '');
  if (phone.trim().startsWith('+') && digits.length >= 10 && digits.length <= 15) return `+${digits}`;
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) return `+91${digits.slice(1)}`;
  return undefined;
}

const INDIAN_STATE_CODES: Record<string, string> = {
  'andaman and nicobar islands': 'AN', 'andhra pradesh': 'AP', 'arunachal pradesh': 'AR', assam: 'AS',
  bihar: 'BR', chandigarh: 'CH', chhattisgarh: 'CG', 'dadra and nagar haveli': 'DN', 'daman and diu': 'DD',
  delhi: 'DL', 'new delhi': 'DL', goa: 'GA', gujarat: 'GJ', haryana: 'HR', 'himachal pradesh': 'HP',
  'jammu and kashmir': 'JK', jharkhand: 'JH', karnataka: 'KA', kerala: 'KL', ladakh: 'LA', lakshadweep: 'LD',
  'madhya pradesh': 'MP', maharashtra: 'MH', manipur: 'MN', meghalaya: 'ML', mizoram: 'MZ', nagaland: 'NL',
  odisha: 'OR', orissa: 'OR', puducherry: 'PY', pondicherry: 'PY', punjab: 'PB', rajasthan: 'RJ', sikkim: 'SK',
  'tamil nadu': 'TN', telangana: 'TS', tripura: 'TR', 'uttar pradesh': 'UP', uttarakhand: 'UK', 'west bengal': 'WB',
};

function toIndianProvinceCode(state: string): string | undefined {
  const key = state.trim().toLowerCase().replace(/&/g, 'and').replace(/\s+/g, ' ');
  if (INDIAN_STATE_CODES[key]) return INDIAN_STATE_CODES[key];
  const upper = state.trim().toUpperCase();
  return Object.values(INDIAN_STATE_CODES).includes(upper) ? upper : undefined;
}

const paiseToAmount = (paise: number) => (Number(paise || 0) / 100).toFixed(2);

async function createShopifyOrder(order: StoredOrder, cart: CartState, payment: RazorpayPayment | null) {
  const { customer, shippingAddress } = order;
  const [firstName, ...rest] = customer.fullName.split(/\s+/);
  const lastName = rest.join(' ') || firstName;
  const e164 = toE164(customer.phone);
  const currencyCode = cart.currency || 'INR';
  const money = (paise: number) => ({ shopMoney: { amount: paiseToAmount(paise), currencyCode } });
  const captured = payment?.status === 'captured';
  const appliedCode = (cart.discount_codes || []).find((d) => d.applicable)?.code;

  const mailingAddress = {
    firstName,
    lastName,
    address1: shippingAddress.address,
    address2: shippingAddress.apartment || undefined,
    city: shippingAddress.city,
    provinceCode: toIndianProvinceCode(shippingAddress.state),
    zip: shippingAddress.pincode,
    countryCode: 'IN',
    phone: e164,
  };

  const orderInput: Record<string, unknown> = {
    email: customer.email,
    phone: e164,
    currency: currencyCode,
    financialStatus: payment ? (captured ? 'PAID' : 'AUTHORIZED') : 'PENDING',
    lineItems: cart.items.map((it) => ({
      variantId: toVariantGid(it.variant_id),
      quantity: it.quantity,
      priceSet: money(it.price),
    })),
    customer: { toUpsert: { email: customer.email, firstName, lastName, phone: e164 } },
    shippingAddress: mailingAddress,
    billingAddress: mailingAddress,
    sourceIdentifier: order.orderId,
    tags: ['headless-checkout', `payment-${order.payment.method}`],
    note:
      [cart.note, `Storefront order ${order.orderId} · Payment: ${order.payment.detail}`].filter(Boolean).join(' | ') ||
      undefined,
  };

  if (cart.total_discount > 0) {
    orderInput.discountCode = {
      itemFixedDiscountCode: { code: appliedCode || 'STOREFRONT-DISCOUNT', amountSet: money(cart.total_discount) },
    };
  }

  if (payment) {
    orderInput.transactions = [
      {
        kind: captured ? 'SALE' : 'AUTHORIZATION',
        status: 'SUCCESS',
        gateway: 'Razorpay',
        authorizationCode: payment.id,
        amountSet: money(payment.amount),
      },
    ];
  }

  const result = await shopifyAdminFetch<OrderCreateResult>({
    query: ORDER_CREATE_MUTATION,
    variables: {
      order: orderInput,
      options: { sendReceipt: false, inventoryBehaviour: 'DECREMENT_IGNORING_POLICY' },
    },
  });
  const errs = result.orderCreate.userErrors;
  if (errs.length > 0 || !result.orderCreate.order) {
    throw new Error(errs.map((e) => e.message).join('; ') || 'orderCreate returned no order');
  }
  return result.orderCreate.order;
}

// ---------------------------------------------------------------------------
// Finalise
// ---------------------------------------------------------------------------

// Serialises finalisation per payment inside this server process, so the browser
// callback and the webhook arriving together can't both create an order.
const inFlight = new Map<string, Promise<StoredOrder>>();

export function finalizeOrder(input: {
  cart: CartState;
  contact: CheckoutContact;
  payment: RazorpayPayment | null;
  source: 'browser' | 'webhook';
}): Promise<StoredOrder> {
  const key = input.payment?.id;
  if (!key) return doFinalize(input);

  const running = inFlight.get(key);
  if (running) return running;
  const p = doFinalize(input).finally(() => inFlight.delete(key));
  inFlight.set(key, p);
  return p;
}

async function doFinalize({
  cart,
  contact,
  payment,
  source,
}: {
  cart: CartState;
  contact: CheckoutContact;
  payment: RazorpayPayment | null;
  source: 'browser' | 'webhook';
}): Promise<StoredOrder> {
  if (payment) {
    const existing = findOrderByPaymentId(payment.id);
    if (existing) return existing;
  }

  const order: StoredOrder = {
    orderId: `CARL-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    createdAt: new Date().toISOString(),
    status: payment ? 'Confirmed (Paid)' : 'Confirmed (Cash on Delivery)',
    source,
    customer: { fullName: contact.fullName, email: contact.email, phone: contact.phone },
    shippingAddress: {
      address: contact.address,
      apartment: contact.apartment,
      city: contact.city,
      state: contact.state,
      pincode: contact.pincode,
    },
    payment: payment
      ? {
          method: payment.method || 'online',
          detail: describeRazorpayPayment(payment),
          gateway: 'razorpay',
          razorpayPaymentId: payment.id,
          razorpayOrderId: payment.order_id ?? undefined,
        }
      : { method: 'cod', detail: 'Cash on Delivery', gateway: 'cod' },
    items: cart.items.map((it) => ({
      title: it.product_title,
      variant: it.variant_title,
      quantity: it.quantity,
      price: it.price,
      lineTotal: it.final_line_price,
      image: it.image,
    })),
    totals: {
      mrpTotal: cart.mrp_total_price,
      subtotal: cart.original_total_price,
      discount: cart.total_discount,
      shipping: 0,
      grandTotal: cart.total_price,
      currency: cart.currency,
    },
    discountCodes: cart.discount_codes || [],
    note: cart.note,
  };

  if (isAdminConfigured()) {
    try {
      const created = await createShopifyOrder(order, cart, payment);
      order.shopifyOrderId = created.id;
      order.shopifyOrderName = created.name;
    } catch (e) {
      order.shopifySyncError = e instanceof Error ? e.message : 'Shopify order sync failed';
      console.error('[orders] Shopify orderCreate failed, keeping local order only:', order.shopifySyncError);
    }
  }

  const all = readLocalOrders();
  all.push(order);
  writeJson(ORDERS_FILE(), all);

  if (payment?.order_id) markPendingCompleted(payment.order_id, order.orderId);
  return order;
}
