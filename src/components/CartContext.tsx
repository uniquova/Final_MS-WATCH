'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { CartState, CatalogProduct } from '@/lib/shopify/types';

interface CartContextValue {
  cart: CartState;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  quickBuyProduct: CatalogProduct | null;
  isBusy: boolean;
  celebrationCount: number;
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  openQuickBuy: (product: CatalogProduct) => void;
  closeQuickBuy: () => void;
  refreshCart: () => Promise<CartState>;
  addItem: (
    variantId: string | number,
    quantity?: number,
    properties?: Record<string, string>,
    openDrawer?: boolean
  ) => Promise<boolean>;
  updateLineQuantity: (keyOrId: string, quantity: number) => Promise<void>;
  applyDiscount: (code: string) => Promise<{ ok: boolean; error?: string }>;
  updateNote: (note: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({
  initialCart,
  children,
}: {
  initialCart: CartState;
  children: React.ReactNode;
}) {
  const [cart, setCart] = useState<CartState>(initialCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickBuyProduct, setQuickBuyProduct] = useState<CatalogProduct | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [celebrationCount, setCelebrationCount] = useState(0);

  const openCart = useCallback(() => {
    setIsSearchOpen(false);
    setIsCartOpen(true);
  }, []);

  const closeCart = useCallback(() => {
    setIsCartOpen(false);
    setCelebrationCount(0);
  }, []);

  const openSearch = useCallback(() => {
    setIsCartOpen(false);
    setIsSearchOpen(true);
  }, []);

  const closeSearch = useCallback(() => setIsSearchOpen(false), []);

  const openQuickBuy = useCallback((product: CatalogProduct) => {
    setQuickBuyProduct(product);
  }, []);

  const closeQuickBuy = useCallback(() => setQuickBuyProduct(null), []);

  const refreshCart = useCallback(async () => {
    const res = await fetch('/api/storefront/cart', { cache: 'no-store' });
    const data = (await res.json()) as CartState;
    setCart(data);
    return data;
  }, []);

  useEffect(() => {
    if (!initialCart.token) {
      refreshCart().catch(() => {});
    }
  }, [initialCart.token, refreshCart]);

  const addItem = useCallback(
    async (
      variantId: string | number,
      quantity = 1,
      properties: Record<string, string> = {},
      openDrawer = true
    ) => {
      setIsBusy(true);
      try {
        const res = await fetch('/api/storefront/cart/add', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: variantId, quantity, properties }),
        });
        if (!res.ok) return false;
        await refreshCart();
        if (openDrawer) {
          setCelebrationCount((c) => c + 1);
          setIsCartOpen(true);
        }
        return true;
      } finally {
        setIsBusy(false);
      }
    },
    [refreshCart]
  );

  const updateLineQuantity = useCallback(async (keyOrId: string, quantity: number) => {
    setIsBusy(true);
    try {
      const res = await fetch('/api/storefront/cart/change', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: keyOrId, quantity: Math.max(0, quantity) }),
      });
      if (res.ok) {
        const data = (await res.json()) as CartState;
        const prevTotal = cart.total_price;
        const nextTotal = data.total_price;
        const crossedShipping = prevTotal < 99900 && nextTotal >= 99900;
        const crossedGift = prevTotal < 159900 && nextTotal >= 159900;
        if (crossedShipping || crossedGift) {
          setCelebrationCount((c) => c + 1);
        }
        setCart(data);
      }
    } finally {
      setIsBusy(false);
    }
  }, [cart.total_price]);

  const applyDiscount = useCallback(
    async (code: string): Promise<{ ok: boolean; error?: string }> => {
      setIsBusy(true);
      try {
        const trimmed = code.trim();
        const prevCodes = (cart.discount_codes || [])
          .filter((d) => d.applicable)
          .map((d) => d.code)
          .join(',');

        const res = await fetch('/api/storefront/cart/update', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ discount: trimmed }),
        });
        if (!res.ok) {
          return { ok: false, error: "This code couldn't be applied. Please try again." };
        }
        const updated = (await res.json()) as CartState;
        if (trimmed) {
          const match = (updated.discount_codes || []).find(
            (d) => d.code.toLowerCase() === trimmed.toLowerCase()
          );
          if (!match || !match.applicable) {
            const restoreRes = await fetch('/api/storefront/cart/update', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ discount: prevCodes }),
            });
            if (restoreRes.ok) setCart(await restoreRes.json());
            return { ok: false, error: 'Invalid coupon code. Try WELCOME10.' };
          }
        }
        setCart(updated);
        return { ok: true };
      } catch {
        return { ok: false, error: "This code couldn't be applied. Please try again." };
      } finally {
        setIsBusy(false);
      }
    },
    [cart.discount_codes]
  );

  const updateNote = useCallback(async (note: string) => {
    setIsBusy(true);
    try {
      const res = await fetch('/api/storefront/cart/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note }),
      });
      if (res.ok) setCart(await res.json());
    } finally {
      setIsBusy(false);
    }
  }, []);

  const clearCart = useCallback(async () => {
    setIsBusy(true);
    try {
      const res = await fetch('/api/storefront/cart/clear', { method: 'POST' });
      if (res.ok) setCart(await res.json());
    } finally {
      setIsBusy(false);
    }
  }, []);

  return (
    <CartContext.Provider
      value={{
        cart,
        isCartOpen,
        isSearchOpen,
        quickBuyProduct,
        isBusy,
        celebrationCount,
        openCart,
        closeCart,
        openSearch,
        closeSearch,
        openQuickBuy,
        closeQuickBuy,
        refreshCart,
        addItem,
        updateLineQuantity,
        applyDiscount,
        updateNote,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
