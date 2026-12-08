import crypto from 'crypto';
import dns from 'dns';
import net from 'net';
import { getShopifyConfig, isAdminConfigured, isShopifyConfigured } from './config';

try {
  dns.setDefaultResultOrder('ipv4first');
  if (typeof net.setDefaultAutoSelectFamilyAttemptTimeout === 'function') {
    net.setDefaultAutoSelectFamilyAttemptTimeout(1500);
  }
} catch {
  // ignore in edge runtimes
}

export interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{ message: string }>;
}

async function fetchWithRetry(url: string, init: RequestInit, retries = 1): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fetch(url, init);
    } catch (err) {
      lastError = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 250));
      }
    }
  }
  throw lastError;
}

export async function shopifyStorefrontFetch<T>({
  query,
  variables = {},
  cache = 'no-store',
}: {
  query: string;
  variables?: Record<string, unknown>;
  cache?: RequestCache;
}): Promise<T> {
  if (!isShopifyConfigured()) {
    throw new Error('Shopify Storefront API is not configured. Set SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_ACCESS_TOKEN in .env.local.');
  }

  const { storeDomain, storefrontToken, apiVersion } = getShopifyConfig();
  const endpoint = `https://${storeDomain}/api/${apiVersion}/graphql.json`;

  const response = await fetchWithRetry(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': storefrontToken,
    },
    body: JSON.stringify({ query, variables }),
    cache,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Shopify Storefront API error (${response.status}): ${text.slice(0, 300)}`);
  }

  const json = (await response.json()) as GraphQLResponse<T>;
  if (json.errors && json.errors.length > 0) {
    throw new Error(`Shopify GraphQL error: ${json.errors.map((e) => e.message).join('; ')}`);
  }
  if (!json.data) {
    throw new Error('Empty response data from Shopify Storefront API');
  }
  return json.data;
}

// In-memory cache for Dev Dashboard client-credentials tokens (valid ~24h).
let cachedAdminToken: { token: string; expiresAt: number; key: string } | null = null;
let pendingAdminToken: Promise<string> | null = null;
const TOKEN_REFRESH_SKEW_MS = 60_000;

async function requestClientCredentialsToken(storeDomain: string, clientId: string, clientSecret: string): Promise<string> {
  const response = await fetchWithRetry(`https://${storeDomain}/admin/oauth/access_token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, grant_type: 'client_credentials' }),
    cache: 'no-store',
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Shopify client-credentials token request failed (${response.status}): ${text.slice(0, 300)}`);
  }
  const json = (await response.json()) as { access_token?: string; expires_in?: number };
  if (!json.access_token) {
    throw new Error('Shopify client-credentials response did not include access_token');
  }
  const ttlMs = (Number(json.expires_in) > 0 ? Number(json.expires_in) : 86_400) * 1000;
  cachedAdminToken = {
    token: json.access_token,
    expiresAt: Date.now() + ttlMs,
    key: `${storeDomain}|${clientId}`,
  };
  return json.access_token;
}

/**
 * Returns an Admin API access token: the static SHOPIFY_ADMIN_ACCESS_TOKEN if set,
 * otherwise a cached 24h token minted from SHOPIFY_CLIENT_ID + SHOPIFY_CLIENT_SECRET
 * (refreshed ~60s before expiry).
 */
export async function getAdminAccessToken(forceRefresh = false): Promise<string> {
  const { storeDomain, adminToken, clientId, clientSecret } = getShopifyConfig();
  if (adminToken) return adminToken;
  if (!clientId || !clientSecret) {
    throw new Error('Shopify Admin API is not configured. Set SHOPIFY_ADMIN_ACCESS_TOKEN or SHOPIFY_CLIENT_ID + SHOPIFY_CLIENT_SECRET in .env.local.');
  }
  const key = `${storeDomain}|${clientId}`;
  if (
    !forceRefresh &&
    cachedAdminToken &&
    cachedAdminToken.key === key &&
    Date.now() < cachedAdminToken.expiresAt - TOKEN_REFRESH_SKEW_MS
  ) {
    return cachedAdminToken.token;
  }
  if (!pendingAdminToken) {
    pendingAdminToken = requestClientCredentialsToken(storeDomain, clientId, clientSecret).finally(() => {
      pendingAdminToken = null;
    });
  }
  return pendingAdminToken;
}

export async function shopifyAdminFetch<T>({
  query,
  variables = {},
}: {
  query: string;
  variables?: Record<string, unknown>;
}): Promise<T> {
  if (!isAdminConfigured()) {
    throw new Error('Shopify Admin API is not configured. Set SHOPIFY_STORE_DOMAIN plus SHOPIFY_ADMIN_ACCESS_TOKEN (or SHOPIFY_CLIENT_ID + SHOPIFY_CLIENT_SECRET) in .env.local.');
  }

  const { storeDomain, adminToken, apiVersion } = getShopifyConfig();
  const endpoint = `https://${storeDomain}/admin/api/${apiVersion}/graphql.json`;

  const send = async (token: string) =>
    fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': token,
      },
      body: JSON.stringify({ query, variables }),
      cache: 'no-store',
    });

  let response = await send(await getAdminAccessToken());
  // A client-credentials token may have been revoked/rotated early: refresh once and retry.
  if (response.status === 401 && !adminToken) {
    response = await send(await getAdminAccessToken(true));
  }

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Shopify Admin API error (${response.status}): ${text.slice(0, 300)}`);
  }

  const json = (await response.json()) as GraphQLResponse<T>;
  if (json.errors && json.errors.length > 0) {
    throw new Error(`Shopify Admin GraphQL error: ${json.errors.map((e) => e.message).join('; ')}`);
  }
  if (!json.data) {
    throw new Error('Empty response data from Shopify Admin API');
  }
  return json.data;
}

export function verifyShopifyWebhookHmac(rawBody: string, hmacHeader: string | null): boolean {
  const { webhookSecret } = getShopifyConfig();
  if (!webhookSecret || !hmacHeader) return false;
  const digest = crypto.createHmac('sha256', webhookSecret).update(rawBody, 'utf8').digest('base64');
  const a = Buffer.from(digest, 'utf8');
  const b = Buffer.from(hmacHeader, 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
