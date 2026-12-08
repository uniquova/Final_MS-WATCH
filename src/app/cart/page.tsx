import type { Metadata } from 'next';
import CartPageClient from '@/components/CartPageClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Your Shopping Cart | MS Watches',
  description: 'Review your MS Watches selections and proceed to checkout.',
};

export default function CartPage() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-10">
      <CartPageClient />
    </div>
  );
}
