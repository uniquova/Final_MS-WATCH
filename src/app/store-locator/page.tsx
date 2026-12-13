import type { Metadata } from 'next';
import React from 'react';
import StoreMapSection from '@/components/StoreMapSection';
import { BRAND_INFO } from '@/data/storefront-config';

export const metadata: Metadata = {
  title: `Store Locator & Distance | ${BRAND_INFO.name}`,
  description: `Visit ${BRAND_INFO.name} (${BRAND_INFO.legalName}) at Madar Gate, Ajmer, Rajasthan 305001. Check exact distance in km and delivery ETA.`,
};

export default function StoreLocatorPage() {
  return (
    <div className="py-4">
      <StoreMapSection />
    </div>
  );
}
