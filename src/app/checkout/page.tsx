import type { Metadata } from 'next';
import CheckoutClient from '@/components/CheckoutClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Checkout & Payment | MS Watches',
  description: 'Complete your delivery and payment details for your MS Watches order.',
};

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-10">
      <div className="mb-8 border-b border-neutral-200 pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
          Checkout &amp; Payment
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Enter your shipping address and choose your payment method.
        </p>
      </div>
      <CheckoutClient />
    </div>
  );
}
