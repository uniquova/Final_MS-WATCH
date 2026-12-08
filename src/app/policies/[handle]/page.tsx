import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import policiesData from '@/data/policies.json';

type Props = { params: Promise<{ handle: string }> };

const policiesMap = policiesData as Record<
  string,
  { handle: string; title: string; heading: string; bodyHtml: string }
>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const policy = policiesMap[handle];
  if (!policy) return { title: 'Policy Not Found' };
  return {
    title: `${policy.title} | MS Watches`,
  };
}

export default async function PolicyPage({ params }: Props) {
  const { handle } = await params;
  const policy = policiesMap[handle];
  if (!policy) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-center text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
        {policy.heading}
      </h1>
      <div
        className="ms-prose mx-auto"
        dangerouslySetInnerHTML={{ __html: policy.bodyHtml }}
      />
    </div>
  );
}
