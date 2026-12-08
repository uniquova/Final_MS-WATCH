export interface NavItem {
  label: string;
  href: string;
}

export interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  cta: string;
  href: string;
  desktopImage: string;
  mobileImage: string;
  mobileTextPlacement?: 'top' | 'bottom';
  mobileTheme?: 'dark' | 'light';
}

export const BRAND_INFO = {
  name: 'Watches By MS',
  legalName: 'MahaShakti Watch Company',
  logo: '/uploads/IMG_7884.PNG',
  favicon: '/uploads/IMG_7884.PNG',
  email: 'support@mswatches.in',
  whatsappNumber: '919829898534',
  whatsappDisplay: '+91 98298 98534',
  address: 'MahaShakti Watch Company, Madar Gate, Ajmer, Rajasthan 305001',
  supportHours: 'Monday to Saturday: 11:00 AM – 8:00 PM',
  announcement: "Watches By MS (MahaShakti Watch Company) · Madar Gate, Ajmer | Exclusive Men's & Women's Watches ⌚",
};

export const PRIMARY_NAV: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'All Watches', href: '/collections/all' },
  { label: 'Men Watches', href: '/collections/men-watches' },
  { label: 'Women Watches', href: '/collections/women-watches' },
];

export const SERIES_NAV: NavItem[] = [];

export const UTILITY_NAV: NavItem[] = [
  { label: 'About Us', href: '/pages/our-story' },
  { label: 'Warranty Registration', href: '/pages/warranty-registration' },
  { label: 'Track Order', href: '/pages/order-tracking' },
];

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'prestige',
    title: 'Sculpted elegance, pure prestige.',
    subtitle: 'Prestige Gold Edition',
    cta: 'Shop Now',
    href: '/products/ms-prestige-gold',
    desktopImage: '/uploads/1.jpg',
    mobileImage: '/uploads/mobile-1.jpg',
    mobileTextPlacement: 'bottom',
    mobileTheme: 'dark',
  },
  {
    id: 'shadow',
    title: 'Mastery in every shadow.',
    subtitle: 'Stealth Black Edition',
    cta: 'Explore Now',
    href: '/products/ms-stealth-black',
    desktopImage: '/uploads/2.jpg',
    mobileImage: '/uploads/mobile-2.jpg',
    mobileTextPlacement: 'bottom',
    mobileTheme: 'dark',
  },
  {
    id: 'precision',
    title: 'Precision in every angle.',
    subtitle: 'Signature Brushed Steel',
    cta: 'Shop Now',
    href: '/products/ms-signature-silver',
    desktopImage: '/uploads/3.jpg',
    mobileImage: '/uploads/mobile-3.jpg',
    mobileTextPlacement: 'top',
    mobileTheme: 'dark',
  },
  {
    id: 'grace',
    title: 'Timeless heritage, modern grace.',
    subtitle: 'Rose Gold & Leather',
    cta: 'Discover More',
    href: '/products/ms-heritage-rose-gold',
    desktopImage: '/uploads/4.jpg',
    mobileImage: '/uploads/mobile-4.jpg',
    mobileTextPlacement: 'bottom',
    mobileTheme: 'light',
  },
  {
    id: 'extreme',
    title: 'Engineered for extreme.',
    subtitle: 'Extreme Tactical Sports',
    cta: 'Shop Now',
    href: '/products/ms-extreme-sports',
    desktopImage: '/uploads/5.jpg',
    mobileImage: '/uploads/mobile-5.jpg',
    mobileTextPlacement: 'top',
    mobileTheme: 'dark',
  },
];

export const FOOTER_COLUMNS = [
  {
    title: 'About',
    links: [
      { label: 'Our Story', href: '/pages/our-story' },
      { label: 'Mission | Vision | Purpose', href: '/pages/mission-vision-purpose' },
      { label: 'Our Values', href: '/pages/our-values' },
      { label: 'Sustainability', href: '/pages/sustainability' },
    ],
  },
  {
    title: 'Policies',
    links: [
      { label: 'Cancellation & Refund', href: '/policies/refund-policy' },
      { label: 'Shipping Policy', href: '/policies/shipping-policy' },
      { label: 'Privacy Policy', href: '/policies/privacy-policy' },
      { label: 'Terms of Service', href: '/policies/terms-of-service' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Track Your Order', href: '/pages/order-tracking' },
      { label: 'Warranty Registration', href: '/pages/warranty-registration' },
      { label: 'Adjust Your Mesh Strap', href: '/pages/how-to-adjust-your-mesh-strap' },
      { label: 'User Manuals', href: '/pages/user-manuals' },
      { label: 'FAQ & Support', href: '/pages/faq-support' },
      { label: 'Contact Us', href: '/pages/contact-us' },
    ],
  },
];

export const TRUST_HIGHLIGHTS = [
  {
    title: 'Easy Exchange',
    description: 'Hassle-free exchanges for any manufacturing defect.',
  },
  {
    title: 'Customer Service',
    description: 'Dedicated customer care when you need us.',
  },
  {
    title: 'Secure Payments',
    description: '100% safe & protected checkout with UPI, Cards & COD.',
  },
];
