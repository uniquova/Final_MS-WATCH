import path from 'path';
import {
  SIGNATURE_COLLECTION_PRODUCTS,
  SIGNATURE_COLLECTIONS,
  SIGNATURE_WATCHES,
} from '@/data/signature-watches';
import {
  localImagePath as formatLocalImagePath,
  sanitizeBrandHtml,
  sanitizeBrandText,
  sanitizeBrandVendor,
} from './format';
import { shopifyStorefrontFetch } from './shopify/client';
import { isShopifyConfigured } from './shopify/config';
import { amountToPaise, mapStorefrontCollection, mapStorefrontProduct } from './shopify/mappers';
import { CATALOG_COLLECTIONS_QUERY, PRODUCTS_QUERY } from './shopify/queries';
import type { CatalogCollection, CatalogProduct } from './shopify/types';

export const ROOT_DIR = process.cwd();
export const DATA_DIR = path.join(ROOT_DIR, 'data');

export const JEWELLERY_COLLECTION_HANDLES = new Set([
  'carlington-jewellery',
  'earrings',
  'men-bracelets',
  'rings',
  'bracelets',
  'women-necklace',
  'jewellery',
  'jewelry',
]);

const JEWELLERY_KEYWORDS = [
  'bracelets',
  'bracelet',
  'earrings',
  'earring',
  'necklace',
  'necklaces',
  'rings',
  'jewellery',
  'jewelry',
  'bangle',
  'hoops',
  'choker',
];

export function isWatchProduct(p: Pick<CatalogProduct, 'handle' | 'title' | 'product_type'> | null | undefined): boolean {
  if (!p) return false;
  const pType = (p.product_type || '').toLowerCase();
  const title = (p.title || '').toLowerCase();
  if (JEWELLERY_KEYWORDS.some((kw) => pType.includes(kw))) return false;
  if (!pType.includes('watch') && !title.includes('watch') && JEWELLERY_KEYWORDS.some((kw) => title.includes(kw))) {
    return false;
  }
  return true;
}

export type CatalogSource = 'shopify' | 'local-mirror';

export interface CatalogCache {
  source: CatalogSource;
  products: CatalogProduct[];
  collections: CatalogCollection[];
  collectionProducts: Record<string, string[]>;
  productByHandle: Map<string, CatalogProduct>;
  productById: Map<string, CatalogProduct>;
  variantById: Map<string, { product: CatalogProduct; variant: CatalogProduct['variants'][number] }>;
  collectionByHandle: Map<string, CatalogCollection>;
  jewelleryHandles: Set<string>;
}

function buildCatalog(
  source: CatalogSource,
  rawProducts: CatalogProduct[],
  rawCollections: CatalogCollection[],
  rawCollectionProducts: Record<string, string[]>
): CatalogCache {
  const products = rawProducts.filter(isWatchProduct).map((p) => ({
    ...p,
    title: sanitizeBrandText(p.title),
    body_html: sanitizeBrandHtml(p.body_html),
    vendor: sanitizeBrandVendor(p.vendor),
  }));

  const productByHandle = new Map<string, CatalogProduct>();
  const productById = new Map<string, CatalogProduct>();
  const variantById = new Map<string, { product: CatalogProduct; variant: CatalogProduct['variants'][number] }>();

  for (const p of products) {
    productByHandle.set(p.handle, p);
    productById.set(String(p.id), p);
    for (const v of p.variants || []) {
      variantById.set(String(v.id), { product: p, variant: v });
    }
  }

  const collectionProducts: Record<string, string[]> = {};
  for (const [colHandle, handles] of Object.entries(rawCollectionProducts)) {
    if (JEWELLERY_COLLECTION_HANDLES.has(colHandle)) continue;
    collectionProducts[colHandle] = handles.filter((h) => productByHandle.has(h));
  }

  // Collections left with no watches on sale (e.g. old ones whose products were archived) are hidden.
  const collections = rawCollections
    .filter((c) => !JEWELLERY_COLLECTION_HANDLES.has(c.handle))
    .map((c) => ({
      ...c,
      title: sanitizeBrandText(c.title),
      description: sanitizeBrandText(c.description),
      products_count: c.handle === 'all' ? products.length : (collectionProducts[c.handle] || []).length,
    }))
    .filter((c) => c.products_count > 0);

  const collectionByHandle = new Map<string, CatalogCollection>();
  for (const c of collections) {
    collectionByHandle.set(c.handle, c);
  }

  return {
    source,
    products,
    collections,
    collectionProducts,
    productByHandle,
    productById,
    variantById,
    collectionByHandle,
    jewelleryHandles: new Set<string>(),
  };
}

let localCatalog: CatalogCache | null = null;

/** The catalog in src/data/signature-watches.ts: only used when Shopify can't be reached. */
export function getCatalog(): CatalogCache {
  if (!localCatalog) {
    localCatalog = buildCatalog('local-mirror', SIGNATURE_WATCHES, SIGNATURE_COLLECTIONS, SIGNATURE_COLLECTION_PRODUCTS);
  }
  return localCatalog;
}

interface ProductsPage {
  products: { pageInfo: { hasNextPage: boolean; endCursor: string | null }; nodes: unknown[] };
}

interface CollectionsPage {
  collections: { nodes: Array<{ handle: string; products: { nodes: Array<{ handle: string }> } }> };
}

async function fetchShopifyCatalog(): Promise<CatalogCache> {
  const products: CatalogProduct[] = [];
  let after: string | null = null;
  do {
    const page: ProductsPage = await shopifyStorefrontFetch<ProductsPage>({
      query: PRODUCTS_QUERY,
      variables: { first: 100, after, sortKey: 'ID' },
    });
    products.push(...page.products.nodes.map(mapStorefrontProduct));
    after = page.products.pageInfo.hasNextPage ? page.products.pageInfo.endCursor : null;
  } while (after);

  const { collections } = await shopifyStorefrontFetch<CollectionsPage>({ query: CATALOG_COLLECTIONS_QUERY });
  const shopifyCollections = collections.nodes.filter((c) => c.handle !== 'all');

  // Shopify has no "all" collection object: keep the site's own card for it.
  const allCollection = SIGNATURE_COLLECTIONS.find((c) => c.handle === 'all') || {
    id: 'all',
    handle: 'all',
    title: 'All Watches',
  };
  const collectionProducts: Record<string, string[]> = { all: products.map((p) => p.handle) };
  for (const c of shopifyCollections) {
    collectionProducts[c.handle] = c.products.nodes.map((p) => p.handle);
  }

  return buildCatalog(
    'shopify',
    products,
    [allCollection, ...shopifyCollections.map(mapStorefrontCollection)],
    collectionProducts
  );
}

const SHOPIFY_CATALOG_TTL_MS = 60_000;
const SHOPIFY_RETRY_MS = 15_000;
let shopifyCatalog: { catalog: CatalogCache; expiresAt: number } | null = null;
let pendingCatalog: Promise<CatalogCache> | null = null;

/**
 * The live catalog: products and collections from Shopify (Storefront API), kept for 60s so
 * changes made in Shopify admin reach the site within a minute. When Shopify can't be reached it
 * serves the last copy it got from Shopify, or else the code fallback in src/data/signature-watches.ts.
 */
export async function loadCatalog(): Promise<CatalogCache> {
  if (!isShopifyConfigured()) return getCatalog();
  if (shopifyCatalog && Date.now() < shopifyCatalog.expiresAt) return shopifyCatalog.catalog;
  if (!pendingCatalog) {
    pendingCatalog = fetchShopifyCatalog()
      .then((catalog) => {
        shopifyCatalog = { catalog, expiresAt: Date.now() + SHOPIFY_CATALOG_TTL_MS };
        return catalog;
      })
      .catch((err) => {
        console.warn('[catalog] Shopify unavailable, using fallback catalog:', err instanceof Error ? err.message : err);
        const catalog = shopifyCatalog?.catalog || getCatalog();
        shopifyCatalog = { catalog, expiresAt: Date.now() + SHOPIFY_RETRY_MS };
        return catalog;
      })
      .finally(() => {
        pendingCatalog = null;
      });
  }
  return pendingCatalog;
}

export function isJewelleryProduct(product: Pick<CatalogProduct, 'handle' | 'title' | 'product_type'> | null | undefined): boolean {
  if (!product) return false;
  return !isWatchProduct(product);
}

export function localImagePath(src: string | null | undefined): string {
  return formatLocalImagePath(src);
}

export function productPricePaise(p: CatalogProduct): number {
  const v = (p.variants && p.variants[0]) || null;
  return v ? amountToPaise(v.price) : 0;
}

export function isProductAvailable(p: CatalogProduct): boolean {
  return (p.variants || []).some((v) => v.available !== false);
}

export function filterAndSortLocalProducts(products: CatalogProduct[], params: URLSearchParams): CatalogProduct[] {
  let items = [...products];

  if (params.get('filter.v.availability') === '1') {
    items = items.filter(isProductAvailable);
  }
  const minP = params.get('filter.v.price.gte');
  if (minP !== null && minP !== '') {
    const minPaise = amountToPaise(minP);
    items = items.filter((p) => productPricePaise(p) >= minPaise);
  }
  const maxP = params.get('filter.v.price.lte');
  if (maxP !== null && maxP !== '') {
    const maxPaise = amountToPaise(maxP);
    items = items.filter((p) => productPricePaise(p) <= maxPaise);
  }
  const types = params.getAll('filter.p.product_type');
  if (types.length) {
    const typeSet = new Set(types.map((t) => t.toLowerCase()));
    items = items.filter((p) => typeSet.has((p.product_type || '').toLowerCase()));
  }

  const sortBy = params.get('sort_by') || '';
  if (sortBy === 'price-ascending') {
    items.sort((a, b) => productPricePaise(a) - productPricePaise(b));
  } else if (sortBy === 'price-descending') {
    items.sort((a, b) => productPricePaise(b) - productPricePaise(a));
  } else if (sortBy === 'title-ascending') {
    items.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
  } else if (sortBy === 'title-descending') {
    items.sort((a, b) => (b.title || '').localeCompare(a.title || ''));
  } else if (sortBy === 'created-descending') {
    items.sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
  } else if (sortBy === 'created-ascending') {
    items.sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || '')));
  }
  return items;
}

export function searchLocalProducts(query: string, products: CatalogProduct[]): CatalogProduct[] {
  const q = (query || '').trim().toLowerCase();
  if (!q) return [];
  const terms = q.split(/\s+/).filter(Boolean);
  const scored: Array<{ p: CatalogProduct; score: number }> = [];

  for (const p of products) {
    const hay = `${p.title} ${p.handle} ${p.product_type || ''} ${p.vendor || ''} ${(p.tags || []).join(' ')} ${(p.variants || []).map((v) => v.sku || '').join(' ')}`.toLowerCase();
    let ok = true;
    let score = 0;
    for (const t of terms) {
      if (!hay.includes(t)) {
        ok = false;
        break;
      }
      score += (p.title || '').toLowerCase().includes(t) ? 3 : 1;
    }
    if (ok) scored.push({ p, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.map((x) => x.p);
}

export function buildLocalProductJs(p: CatalogProduct) {
  const variants = (p.variants || []).map((v) => {
    const price = amountToPaise(v.price);
    const compare = v.compare_at_price ? amountToPaise(v.compare_at_price) : null;
    return {
      id: v.id,
      title: v.title || 'Default Title',
      option1: v.option1 ?? null,
      option2: v.option2 ?? null,
      option3: v.option3 ?? null,
      sku: v.sku || '',
      requires_shipping: v.requires_shipping !== false,
      taxable: v.taxable !== false,
      featured_image: v.featured_image ? { ...v.featured_image, src: localImagePath(v.featured_image.src) } : null,
      available: v.available !== false,
      name: `${p.title}${v.title && v.title !== 'Default Title' ? ' - ' + v.title : ''}`,
      public_title: v.title && v.title !== 'Default Title' ? v.title : null,
      options: [v.option1, v.option2, v.option3].filter(Boolean),
      price,
      weight: v.grams || 0,
      compare_at_price: compare,
      inventory_management: 'shopify',
      barcode: null,
    };
  });
  const prices = variants.map((v) => v.price);
  const compares = variants.map((v) => v.compare_at_price || v.price);
  const imgs = (p.images || []).map((i) => localImagePath(i.src));
  return {
    id: p.id,
    title: sanitizeBrandText(p.title),
    handle: p.handle,
    description: sanitizeBrandHtml(p.body_html || ''),
    published_at: p.published_at || '',
    created_at: p.created_at || '',
    vendor: sanitizeBrandVendor(p.vendor),
    type: p.product_type || '',
    tags: p.tags || [],
    price: prices.length ? Math.min(...prices) : 0,
    price_min: prices.length ? Math.min(...prices) : 0,
    price_max: prices.length ? Math.max(...prices) : 0,
    available: variants.some((v) => v.available),
    price_varies: new Set(prices).size > 1,
    compare_at_price: compares.length ? Math.max(...compares) : null,
    compare_at_price_min: compares.length ? Math.min(...compares) : 0,
    compare_at_price_max: compares.length ? Math.max(...compares) : 0,
    compare_at_price_varies: new Set(compares).size > 1,
    variants,
    images: imgs,
    featured_image: imgs[0] || '',
    options: (p.options || []).map((o) => o.name),
    url: `/products/${p.handle}`,
  };
}
