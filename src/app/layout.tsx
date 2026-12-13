import type { Metadata } from 'next';
import React from 'react';
import './globals.css';
import { CartProvider } from '@/components/CartContext';
import CartDrawer from '@/components/CartDrawer';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import QuickBuyModal from '@/components/QuickBuyModal';
import SearchDrawer from '@/components/SearchDrawer';
import { ThemeProvider } from '@/components/ThemeContext';
import WhatsAppWidget from '@/components/WhatsAppWidget';
import { WishlistProvider } from '@/components/WishlistContext';
import { BRAND_INFO } from '@/data/storefront-config';
import { getServerCart } from '@/lib/server-cart';
import type { CartState } from '@/lib/shopify/types';

export const metadata: Metadata = {
  title: `${BRAND_INFO.name} (${BRAND_INFO.legalName}) | Official Watch Store`,
  description:
    'Explore Watches By MS (MahaShakti Watch Company, Madar Gate, Ajmer) collection of stylish watches for men, women, and kids. Shop online.',
  icons: {
    icon: BRAND_INFO.favicon,
    apple: BRAND_INFO.favicon,
  },
};

const EMPTY_CART: CartState = {
  token: '',
  checkoutUrl: '/cart',
  note: null,
  attributes: {},
  original_total_price: 0,
  total_price: 0,
  total_discount: 0,
  bogo_discount: 0,
  bogo_free_count: 0,
  jewel_count: 0,
  mrp_total_price: 0,
  total_weight: 0,
  item_count: 0,
  items: [],
  requires_shipping: true,
  currency: 'INR',
  items_subtotal_price: 0,
  cart_level_discount_applications: [],
  discount_codes: [],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let initialCart = EMPTY_CART;
  try {
    initialCart = await getServerCart();
  } catch {
    // Fallback for static build routes such as /_not-found
  }

  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('watches-by-ms-theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="flex min-h-screen flex-col bg-[var(--bg-page)] text-[var(--text-primary)]">
        <ThemeProvider>
          <WishlistProvider>
            <CartProvider initialCart={initialCart}>
              <Header />
              <main id="main" className="flex-1">
                {children}
              </main>
              <Footer />
              <CartDrawer />
              <SearchDrawer />
              <QuickBuyModal />
              <WhatsAppWidget />
            </CartProvider>
          </WishlistProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
