import type { Metadata } from 'next';
import React from 'react';
import WishlistPageClient from '@/components/WishlistPageClient';
import { BRAND_INFO } from '@/data/storefront-config';
import { listProducts } from '@/lib/storefront-service';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: `Wishlist | ${BRAND_INFO.name}`,
  description: `Your saved watches at ${BRAND_INFO.name} (${BRAND_INFO.legalName}).`,
};

export default async function WishlistPage() {
  const { products } = await listProducts({ first: 100 });
  return <WishlistPageClient allProducts={products} />;
}
