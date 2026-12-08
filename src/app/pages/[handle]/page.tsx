import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import OrderTrackingClient from '@/components/OrderTrackingClient';
import UserManualsClient from '@/components/UserManualsClient';
import WarrantyFormClient from '@/components/WarrantyFormClient';
import pagesData from '@/data/pages.json';

type Props = { params: Promise<{ handle: string }> };

const pagesMap = pagesData.pages as Record<
  string,
  { handle: string; title: string; description: string; heading: string; bodyHtml: string }
>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const page = pagesMap[handle];
  if (!page) return { title: 'Page Not Found' };
  return {
    title: `${page.title} | MS Watches`,
    description: page.description || undefined,
  };
}

export default async function StaticPage({ params }: Props) {
  const { handle } = await params;
  const page = pagesMap[handle];
  if (!page) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-center text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
        {page.heading}
      </h1>

      {handle === 'warranty-registration' ? (
        <WarrantyFormClient />
      ) : handle === 'order-tracking' ? (
        <OrderTrackingClient />
      ) : handle === 'user-manuals' ? (
        <UserManualsClient manuals={pagesData.manuals} />
      ) : page.bodyHtml ? (
        <div
          className="ms-prose mx-auto"
          dangerouslySetInnerHTML={{ __html: page.bodyHtml }}
        />
      ) : (
        <p className="text-center text-sm text-neutral-500">
          Visit our{' '}
          <a href="/collections/all" className="font-bold text-neutral-900 underline">
            Watches Catalog
          </a>{' '}
          or contact{' '}
          <a href="mailto:support@mswatches.in" className="font-bold text-[#232325] underline">
            support@mswatches.in
          </a>
          .
        </p>
      )}
    </div>
  );
}
