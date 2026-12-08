import type { Metadata } from 'next';
import Link from 'next/link';
import collectionCards from '@/data/collection-cards.json';
import { localImagePath } from '@/lib/format';
import { listCollections } from '@/lib/storefront-service';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Watch Collections | MS Watches Official Store',
  description: 'Browse all MS Watches collections.',
};

export default async function CollectionsIndexPage() {
  const { collections } = await listCollections();
  const cardImgMap = new Map<string, string>(
    collectionCards.map((c) => [c.handle, c.image])
  );

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-10 sm:px-6 lg:px-10">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-[#232325] sm:text-4xl">
          Watch Collections
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          Explore our curated MS Watches collection for every occasion.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
        {collections.map((col) => {
          const img = localImagePath(col.image?.src || cardImgMap.get(col.handle) || '');
          return (
            <Link
              key={col.handle}
              href={`/collections/${col.handle}`}
              className="group overflow-hidden rounded-2xl border border-[#e6dccb] bg-white transition hover:shadow-md"
            >
              <div className="aspect-square w-full overflow-hidden bg-[#faf7f2]">
                {img ? (
                  <img
                    src={img}
                    alt={col.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs font-bold uppercase text-neutral-400">
                    {col.title}
                  </div>
                )}
              </div>
              <div className="p-4 text-center">
                <h2 className="text-sm font-bold text-[#232325] group-hover:opacity-75 sm:text-base">
                  {col.title}
                </h2>
                {typeof col.products_count === 'number' && (
                  <p className="mt-0.5 text-xs text-neutral-500">
                    {col.products_count} watches
                  </p>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
