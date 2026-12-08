export interface ShopifyConfig {
  storeDomain: string;
  storefrontToken: string;
  adminToken: string;
  clientId: string;
  clientSecret: string;
  apiVersion: string;
  webhookSecret: string;
  watchesOnly: boolean;
}

export function getShopifyConfig(): ShopifyConfig {
  const rawDomain = (process.env.SHOPIFY_STORE_DOMAIN || '').trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
  const storefrontToken = (process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN || '').trim();
  const adminToken = (process.env.SHOPIFY_ADMIN_ACCESS_TOKEN || '').trim();
  const clientId = (process.env.SHOPIFY_CLIENT_ID || '').trim();
  const clientSecret = (process.env.SHOPIFY_CLIENT_SECRET || '').trim();
  const apiVersion = (process.env.SHOPIFY_API_VERSION || '2025-01').trim();
  const webhookSecret = (process.env.SHOPIFY_WEBHOOK_SECRET || '').trim();
  const watchesOnly = (process.env.SHOPIFY_WATCHES_ONLY || 'true').trim().toLowerCase() !== 'false';

  return {
    storeDomain: rawDomain,
    storefrontToken,
    adminToken,
    clientId,
    clientSecret,
    apiVersion,
    webhookSecret,
    watchesOnly,
  };
}

export function isWatchesOnlyMode(): boolean {
  return getShopifyConfig().watchesOnly;
}

export function isShopifyConfigured(): boolean {
  const cfg = getShopifyConfig();
  return Boolean(cfg.storeDomain && cfg.storeDomain !== 'your-store.myshopify.com' && cfg.storefrontToken);
}

export function isAdminConfigured(): boolean {
  const cfg = getShopifyConfig();
  const hasDomain = Boolean(cfg.storeDomain && cfg.storeDomain !== 'your-store.myshopify.com');
  return hasDomain && Boolean(cfg.adminToken || (cfg.clientId && cfg.clientSecret));
}

/** Which Admin auth mode is active: static token wins over client credentials. */
export function getAdminAuthMode(): 'static-token' | 'client-credentials' | 'none' {
  if (!isAdminConfigured()) return 'none';
  return getShopifyConfig().adminToken ? 'static-token' : 'client-credentials';
}
