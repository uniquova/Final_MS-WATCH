import type { Metadata } from 'next';
import Link from 'next/link';
import { PackageSearch, ShieldCheck, ShoppingBag, User } from 'lucide-react';
import { getShopifyConfig, isShopifyConfigured } from '@/lib/shopify/config';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Account | Watches By MS (MahaShakti Watch Company)',
  description: 'Manage your Watches By MS orders, warranty registrations, and shopping cart.',
};

export default function AccountPage() {
  const { storeDomain } = getShopifyConfig();
  const liveShopify = isShopifyConfigured();

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--bg-surface)] text-[var(--accent-gold)]">
          <User className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
          Watches By MS Customer Portal
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          {liveShopify
            ? 'Sign in with your Shopify customer account to view past orders and saved addresses.'
            : 'Running in local catalog mode. Track your order, register your 1-year watch warranty, or view your cart below.'}
        </p>

        {liveShopify && storeDomain && (
          <a
            href={`https://${storeDomain}/account`}
            className="mt-5 inline-block rounded-full bg-[#232325] px-7 py-3 text-sm font-bold text-[#faf7f2] transition hover:bg-[#38383c]"
          >
            Sign In via Shopify Account
          </a>
        )}

        <div className="mt-8 grid grid-cols-1 gap-4 text-left sm:grid-cols-3">
          <Link
            href="/pages/order-tracking"
            className="rounded-xl border border-[#e6dccb] p-4 transition hover:border-[#232325] hover:bg-[#faf7f2]"
          >
            <PackageSearch className="h-5 w-5 text-[#232325]" />
            <p className="mt-2 text-sm font-bold text-[#232325]">Track Order</p>
            <p className="mt-0.5 text-xs text-neutral-500">Check live Order ID or AWB status</p>
          </Link>

          <Link
            href="/pages/warranty-registration"
            className="rounded-xl border border-[#e6dccb] p-4 transition hover:border-[#232325] hover:bg-[#faf7f2]"
          >
            <ShieldCheck className="h-5 w-5 text-[#232325]" />
            <p className="mt-2 text-sm font-bold text-[#232325]">Warranty Registration</p>
            <p className="mt-0.5 text-xs text-neutral-500">Register your 1-year watch warranty</p>
          </Link>

          <Link
            href="/cart"
            className="rounded-xl border border-[#e6dccb] p-4 transition hover:border-[#232325] hover:bg-[#faf7f2]"
          >
            <ShoppingBag className="h-5 w-5 text-[#232325]" />
            <p className="mt-2 text-sm font-bold text-[#232325]">Shopping Cart</p>
            <p className="mt-0.5 text-xs text-neutral-500">Review items and checkout</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
