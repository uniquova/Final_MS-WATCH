import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-6xl font-extrabold text-[#232325]">404</p>
      <h1 className="mt-3 text-2xl font-bold text-[#232325] sm:text-3xl">Page Not Found</h1>
      <p className="mt-2 text-sm text-neutral-600">
        The page you are looking for might have been moved or doesn&apos;t exist.
      </p>
      <div className="mt-6 flex items-center justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-[#232325] px-6 py-2.5 text-sm font-bold text-[#faf7f2] transition hover:bg-[#f5efe6] hover:text-[#232325]"
        >
          Back to Home
        </Link>
        <Link
          href="/collections/all"
          className="rounded-full border border-[#e6dccb] px-6 py-2.5 text-sm font-bold text-[#232325] transition hover:border-[#232325] hover:bg-[#faf7f2]"
        >
          Browse Watches
        </Link>
      </div>
    </div>
  );
}
