'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

interface WishlistContextValue {
  handles: string[];
  has: (handle: string) => boolean;
  toggle: (handle: string) => void;
  clear: () => void;
  count: number;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

const STORAGE_KEY = 'watches-by-ms-wishlist';

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [handles, setHandles] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setHandles(parsed.filter((x) => typeof x === 'string'));
      }
    } catch {
      // Ignore
    }
  }, []);

  function persist(next: string[]) {
    setHandles(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  }

  function has(handle: string) {
    return handles.includes(handle);
  }

  function toggle(handle: string) {
    if (handles.includes(handle)) {
      persist(handles.filter((h) => h !== handle));
    } else {
      persist([...handles, handle]);
    }
  }

  function clear() {
    persist([]);
  }

  return (
    <WishlistContext.Provider value={{ handles, has, toggle, clear, count: handles.length }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
