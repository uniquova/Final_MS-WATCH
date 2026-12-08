import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Search } from 'lucide-react';
import { CollectionToolbar, PaginationNav } from '@/components/CollectionControls';
import ProductCard from '@/components/ProductCard';
import { toUrlSearchParams } from '@/lib/http-helpers';
import { getFullSearchResults } from '@/lib/storefront-service';

export const dynamic = 'force-dynamic';

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = toUrlSearchParams(await searchParams);
  const q = (sp.get('q') || '').trim();
  return {
    title: q ? `Search: ${q} | MS Watches` : 'Search Watches | MS Watches',
    description: 'Search MS Watches for men, women, and kids.',
  };
}

export default async function SearchPage({ searchParams }: Props) {
  const sp = toUrlSearchParams(await searchParams);
  const q = (sp.get('q') || '').trim();
  const { products } = q ? await getFullSearchResults(q, sp) : { products: [] };

  const pageSize = 24;
  const rawPage = Math.max(1, parseInt(sp.get('page') || '1', 10) || 1);
  const totalPages = Math.max(1, Math.ceil(products.length / pageSize));
  const page = Math.min(rawPage, totalPages);
  const visible = products.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-10 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900">
          {q ? `${products.length} results for "${q}"` : 'Search Watches'}
        </h1>
        <form action="/search" method="get" className="mt-5 flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Search by watch name, color, or style..."
              className="w-full rounded-full border border-neutral-300 bg-white py-3 pl-10 pr-4 text-sm font-medium focus:border-neutral-900 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-full bg-[#232325] px-6 py-3 text-sm font-bold text-[#faf7f2] transition hover:bg-[#f5efe6] hover:text-[#232325]"
          >
            Search
          </button>
        </form>
      </div>

      {q && (
        <div className="mt-8">
          <Suspense fallback={null}>
            <CollectionToolbar totalCount={products.length} />
          </Suspense>

          {visible.length === 0 ? (
            <p className="py-16 text-center text-sm text-neutral-500">
              No watches matched &ldquo;{q}&rdquo;. Try another keyword like &ldquo;Black&rdquo;, &ldquo;Silver&rdquo;, &ldquo;Gold&rdquo;, or &ldquo;Sports&rdquo;.
            </p>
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
      )}
    </div>
  );
}
