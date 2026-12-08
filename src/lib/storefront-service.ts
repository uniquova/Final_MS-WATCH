import {
  buildLocalProductJs,
  filterAndSortLocalProducts,
  loadCatalog,
  searchLocalProducts,
  type CatalogSource,
} from './catalog';
import type { CatalogCollection, CatalogProduct } from './shopify/types';

export async function listProducts(opts?: { first?: number; query?: string }): Promise<{
  source: CatalogSource;
  products: CatalogProduct[];
}> {
  const catalog = await loadCatalog();
  const all = opts?.query ? searchLocalProducts(opts.query, catalog.products) : catalog.products;
  return { source: catalog.source, products: all.slice(0, opts?.first || 50) };
}

export async function getProductByHandle(handle: string): Promise<{
  source: CatalogSource;
  product: CatalogProduct | null;
}> {
  const catalog = await loadCatalog();
  return {
    source: catalog.source,
    product: catalog.productByHandle.get(handle) || null,
  };
}

export async function listCollections(): Promise<{
  source: CatalogSource;
  collections: CatalogCollection[];
}> {
  const catalog = await loadCatalog();
  return { source: catalog.source, collections: catalog.collections };
}

export async function getCollectionProducts(
  handle: string,
  params: URLSearchParams
): Promise<{
  source: CatalogSource;
  collection: CatalogCollection | null;
  products: CatalogProduct[];
}> {
  const catalog = await loadCatalog();
  const baseHandles =
    catalog.collectionProducts[handle] ||
    (handle === 'all' ? catalog.products.map((p) => p.handle) : []);
  const rawProds = baseHandles
    .map((h) => catalog.productByHandle.get(h))
    .filter((p): p is CatalogProduct => Boolean(p));
  const filtered = filterAndSortLocalProducts(rawProds, params);
  return {
    source: catalog.source,
    collection:
      catalog.collectionByHandle.get(handle) ||
      (handle === 'all' ? { id: 'all', handle: 'all', title: 'All Watches' } : null),
    products: filtered,
  };
}

export async function getPredictiveSearchResults(query: string): Promise<{
  source: CatalogSource;
  products: CatalogProduct[];
  collections: CatalogCollection[];
}> {
  const catalog = await loadCatalog();
  const products = searchLocalProducts(query, catalog.products).slice(0, 10);
  const q = query.trim().toLowerCase();
  const collections = q
    ? catalog.collections.filter((c) => c.title.toLowerCase().includes(q) || c.handle.includes(q)).slice(0, 6)
    : [];
  return { source: catalog.source, products, collections };
}

export async function getFullSearchResults(
  query: string,
  params: URLSearchParams
): Promise<{
  source: CatalogSource;
  products: CatalogProduct[];
}> {
  const catalog = await loadCatalog();
  const matches = searchLocalProducts(query, catalog.products);
  return { source: catalog.source, products: filterAndSortLocalProducts(matches, params) };
}

export async function getRecommendedProducts(
  productId: string,
  limit = 6
): Promise<{
  source: CatalogSource;
  products: CatalogProduct[];
}> {
  const catalog = await loadCatalog();
  const target = catalog.productById.get(String(productId));
  const targetType = (target?.product_type || '').toLowerCase();
  const pool = catalog.products.filter(
    (p) => String(p.id) !== String(productId) && (p.product_type || '').toLowerCase() === targetType
  );
  if (pool.length < limit) {
    const seen = new Set(pool.map((x) => String(x.id)));
    seen.add(String(productId));
    for (const p of catalog.products) {
      if (!seen.has(String(p.id))) {
        pool.push(p);
        seen.add(String(p.id));
        if (pool.length >= limit) break;
      }
    }
  }
  return { source: catalog.source, products: pool.slice(0, limit) };
}

export async function getProductJsPayload(handle: string) {
  const { product } = await getProductByHandle(handle);
  if (!product) return null;
  return buildLocalProductJs(product);
}
