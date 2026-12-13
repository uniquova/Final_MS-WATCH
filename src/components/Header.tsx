'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Heart, MapPin, Menu, Moon, Search, ShoppingBag, Sun, User, X } from 'lucide-react';
import { BRAND_INFO, PRIMARY_NAV, UTILITY_NAV } from '@/data/storefront-config';
import { useCart } from './CartContext';
import { useTheme } from './ThemeContext';
import { useWishlist } from './WishlistContext';

export default function Header() {
  const { cart, openCart, openSearch } = useCart();
  const { theme, toggleTheme } = useTheme();
  const { count: wishlistCount } = useWishlist();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      {/* Announcement Bar */}
      <div className="overflow-hidden border-b border-[var(--border-subtle)] bg-[#f5efe6] py-2 text-xs font-semibold text-[#1c1c1f] transition-colors dark:bg-[#15151a] dark:text-[#e6dccb]">
        <div className="animate-marquee gap-12 whitespace-nowrap">
          {Array.from({ length: 6 }).map((_, idx) => (
            <span key={idx} className="inline-flex items-center gap-3 px-4">
              {BRAND_INFO.announcement}
            </span>
          ))}
        </div>
      </div>

      {/* Main Sticky Glassmorphic Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#1c1c1f]/95 text-[#faf7f2] shadow-sm backdrop-blur-md transition-colors dark:border-[#2b2924] dark:bg-[#0e0e11]/95">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-10">
          {/* Mobile menu + search trigger */}
          <div className="flex items-center gap-1 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="rounded-lg p-2 text-[#faf7f2] transition hover:bg-white/10"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search"
              className="rounded-lg p-2 text-[#faf7f2] transition hover:bg-white/10"
            >
              <Search className="h-5 w-5" />
            </button>
          </div>

          {/* Logo */}
          <Link href="/" className="flex shrink-0 flex-col items-center gap-0.5 lg:flex-row lg:gap-2.5">
            <img
              src={BRAND_INFO.logo}
              alt={BRAND_INFO.name}
              className="h-8 w-auto object-contain lg:h-9"
            />
            <span className="whitespace-nowrap text-[9px] font-bold uppercase tracking-[0.18em] text-[#f5efe6] lg:text-sm lg:tracking-[0.15em]">
              {BRAND_INFO.name}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-4 text-xs font-medium lg:flex xl:gap-6 xl:text-sm">
            {PRIMARY_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="whitespace-nowrap text-[#e7e2da] transition-colors hover:text-[#d4af6a]"
              >
                {item.label}
              </Link>
            ))}

            {UTILITY_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="whitespace-nowrap text-[#e7e2da] transition-colors hover:text-[#d4af6a]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              className="rounded-full p-2 text-[#e7e2da] transition hover:bg-white/10 hover:text-[#d4af6a]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 sm:h-5 sm:w-5" /> : <Moon className="h-4 w-4 sm:h-5 sm:w-5" />}
            </button>

            <button
              type="button"
              onClick={openSearch}
              aria-label="Open search"
              className="hidden rounded-full p-2 text-[#e7e2da] transition hover:bg-white/10 hover:text-white lg:inline-flex"
            >
              <Search className="h-5 w-5" />
            </button>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative rounded-full p-2 text-[#e7e2da] transition hover:bg-white/10 hover:text-[#d4af6a]"
            >
              <Heart className="h-4 w-4 sm:h-5 sm:w-5" />
              {wishlistCount > 0 && (
                <span className="absolute right-0.5 top-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#d4af6a] px-1 text-[10px] font-bold text-[#111114]">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              href="/account"
              aria-label="Account"
              className="hidden rounded-full p-2 text-[#e7e2da] transition hover:bg-white/10 hover:text-white sm:inline-flex"
            >
              <User className="h-5 w-5" />
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-label="Open cart"
              className="relative inline-flex items-center gap-1.5 rounded-full p-2 text-[#faf7f2] transition hover:bg-white/10 lg:bg-white/10 lg:px-3 lg:py-1.5 lg:text-sm lg:font-semibold lg:hover:bg-[#d4af6a] lg:hover:text-[#111114]"
            >
              <ShoppingBag className="h-5 w-5 lg:h-4 lg:w-4" />
              {cart.item_count > 0 && (
                <span className="absolute right-1 top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#d4af6a] px-1 text-[10px] font-bold text-[#111114] lg:hidden">
                  {cart.item_count}
                </span>
              )}
              <span className="hidden h-5 min-w-5 items-center justify-center rounded-full bg-[#f5efe6] px-1.5 text-xs font-bold text-[#1c1c1f] lg:inline-flex">
                {cart.item_count}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="flex h-full w-80 max-w-[85vw] flex-col justify-between overflow-y-auto bg-[#1c1c1f] p-5 text-[#faf7f2] shadow-2xl dark:bg-[#0e0e11]"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <img src={BRAND_INFO.logo} alt={BRAND_INFO.name} className="h-8 w-auto object-contain" />
                  <span className="text-xs font-bold uppercase tracking-widest text-[#f5efe6]">{BRAND_INFO.name}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="rounded-full p-1.5 text-neutral-300 hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4 space-y-1">
                {[...PRIMARY_NAV, ...UTILITY_NAV, { label: 'Wishlist', href: '/wishlist' }, { label: 'Account', href: '/account' }].map(
                  (item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-[#faf7f2] transition hover:bg-[#d4af6a] hover:text-[#111114]"
                    >
                      {item.label}
                    </Link>
                  )
                )}
              </div>
            </div>

            <div className="mt-6 space-y-3 border-t border-white/10 pt-4 text-xs text-neutral-300">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#d4af6a]" />
                <span>{BRAND_INFO.address}</span>
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2 font-semibold text-[#faf7f2] hover:bg-white/10"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4 text-[#d4af6a]" /> : <Moon className="h-4 w-4 text-[#d4af6a]" />}
                {theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
