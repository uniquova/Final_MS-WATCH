import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { CollectionToolbar, PaginationNav } from '@/components/CollectionControls';
import ProductCard from '@/components/ProductCard';
import { toUrlSearchParams } from '@/lib/http-helpers';
import { getCollectionProducts } from '@/lib/storefront-service';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ handle: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { handle } = await params;
  const sp = toUrlSearchParams(await searchParams);
  const { collection } = await getCollectionProducts(handle, sp);
  if (!collection) return { title: 'Collection Not Found' };
  return {
    title: `${collection.title} | MS Watches`,
    description: collection.description || `Shop ${collection.title} watches at MS Watches.`,
  };
}

export default async function CollectionPage({ params, searchParams }: Props) {
  const { handle } = await params;
  const sp = toUrlSearchParams(await searchParams);
  const { collection, products } = await getCollectionProducts(handle, sp);
  if (!collection) notFound();

  const pageSize = 24;
  const rawPage = Math.max(1, parseInt(sp.get('page') || '1', 10) || 1);
  const totalPages = Math.max(1, Math.ceil(products.length / pageSize));
  const page = Math.min(rawPage, totalPages);
  const visible = products.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-10">
      <nav className="mb-4 text-xs text-neutral-500">
        <Link href="/" className="hover:underline">Home</Link>
        <span className="mx-2">/</span>
        <Link href="/collections" className="hover:underline">Collections</Link>
        <span className="mx-2">/</span>
        <span className="font-semibold text-neutral-900">{collection.title}</span>
      </nav>

      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
          {collection.title}
        </h1>
        {collection.description && (
          <p className="mt-2 max-w-2xl text-sm text-neutral-600">{collection.description}</p>
        )}
      </div>

      <Suspense fallback={null}>
        <CollectionToolbar totalCount={products.length} />
      </Suspense>

      {visible.length === 0 ? (
        <div className="my-16 rounded-2xl border border-neutral-200 bg-neutral-50 p-10 text-center">
          <p className="text-base font-bold text-neutral-900">No watches match your filters.</p>
          <p className="mt-1 text-sm text-neutral-500">
            Try clearing your active filters or explore all watches.
          </p>
          <Link
            href="/collections/all"
            className="mt-4 inline-block rounded-full bg-[#232325] px-6 py-2.5 text-xs font-bold text-[#faf7f2] transition hover:bg-[#f5efe6] hover:text-[#232325]"
          >
            View All Watches
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {visible.map((p) => (
            <ProductCard key={p.handle} product={p} />
          ))}
        </div>
      )}

      <Suspense fallback={null}>
        <PaginationNav page={page} totalPages={totalPages} />
      </Suspense>
    </div>
  );
}
