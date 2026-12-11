import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import BrandPromise from '@/components/BrandPromise';
import CustomerReviews from '@/components/CustomerReviews';
import ProductAPlusContent from '@/components/ProductAPlusContent';
import ProductCard from '@/components/ProductCard';
import ProductDetailClient from '@/components/ProductDetailClient';
import { getProductAPlusData } from '@/data/product-aplus';
import { getProductByHandle, getRecommendedProducts } from '@/lib/storefront-service';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ handle: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const { product } = await getProductByHandle(handle);
  if (!product) return { title: 'Product Not Found' };
  return {
    title: `${product.title} | MS Watches`,
    description: `${product.title} — Shop authentic MS Watches online.`,
  };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const { handle } = await params;
  const sp = await searchParams;
  const { product } = await getProductByHandle(handle);
  if (!product) notFound();

  const initialVariantId = typeof sp.variant === 'string' ? sp.variant : undefined;
  const { products: related } = await getRecommendedProducts(String(product.id), 4);
  const aPlusData = getProductAPlusData(product);

  return (
    <div className="w-full overflow-x-clip">
      <div className="mx-auto max-w-[1400px] px-4 pt-8 sm:px-6 lg:px-10">
        <nav className="mb-6 text-xs text-neutral-500">
          <Link href="/" className="hover:underline">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/collections/all" className="hover:underline">Watches</Link>
          <span className="mx-2">/</span>
          <span className="font-semibold text-neutral-900">{product.title}</span>
        </nav>

        <ProductDetailClient product={product} initialVariantId={initialVariantId} />
      </div>

      <ProductAPlusContent data={aPlusData} />

      <div className="mx-auto max-w-[1400px] px-4 pb-8 sm:px-6 lg:px-10">
        <BrandPromise />

        {related.length > 0 && (
          <section className="mt-12 border-t border-neutral-200 pt-12">
            <h2 className="text-2xl font-bold tracking-tight text-neutral-900">
              Explore Similar Styles
            </h2>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.handle} product={p} />
              ))}
            </div>
          </section>
        )}

        <CustomerReviews />
      </div>
    </div>
  );
}
