import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

type Props = { params: Promise<{ handle: string }> };

const BLOGS: Record<string, { title: string; subtitle: string; ctaHref: string; ctaLabel: string }> = {
  news: {
    title: 'MS Watches News & Stories',
    subtitle: 'No articles published yet. Explore our latest watch series in the catalog.',
    ctaHref: '/collections/all',
    ctaLabel: 'Explore Watches',
  },
  'user-manual-carlington-edurance-3344': {
    title: 'User Manual — MS Watches Endurance 3344',
    subtitle: 'View interactive step-by-step setup guides for Endurance 3344 and all Endurance models.',
    ctaHref: '/pages/user-manuals',
    ctaLabel: 'Open User Manuals',
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const blog = BLOGS[handle];
  if (!blog) return { title: 'Blog Not Found' };
  return { title: `${blog.title} | MS Watches` };
}

export default async function BlogPage({ params }: Props) {
  const { handle } = await params;
  const blog = BLOGS[handle];
  if (!blog) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-neutral-900">{blog.title}</h1>
      <p className="mt-3 text-sm text-neutral-600">{blog.subtitle}</p>
      <Link
        href={blog.ctaHref}
        className="mt-6 inline-block rounded-full bg-[#232325] px-6 py-3 text-sm font-bold text-[#faf7f2] transition hover:bg-[#f5efe6] hover:text-[#232325]"
      >
        {blog.ctaLabel}
      </Link>
    </div>
  );
}
