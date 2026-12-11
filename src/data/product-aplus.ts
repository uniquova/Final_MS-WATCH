import { localImagePath } from '@/lib/format';
import type { CatalogProduct } from '@/lib/shopify/types';

export interface ProductSpecRow {
  label: string;
  value: string;
}

export interface ProductCarouselSlide {
  src: string;
  caption: string;
  eyebrow: string;
  title: string;
  description: string;
}

export interface ProductAPlusData {
  specs: ProductSpecRow[];
  carouselSlides: ProductCarouselSlide[];
  dialSection: {
    heading: string;
    body: string;
    mainImage: string;
    highlights: [string, string];
  };
  functionalitySection: {
    heading: string;
    body: string;
    image: string;
    calloutLabel: string;
  };
  strapSection: {
    heading: string;
    body: string;
    image: string;
  };
  boxSection: {
    heading: string;
    body: string;
    image: string;
  };
  waterRating: '3ATM' | '5ATM' | '10ATM' | '20ATM';
}

const WATCH_APLUS_MAP: Record<string, Partial<ProductAPlusData>> = {
  'ms-stealth-black': {
    specs: [
      { label: 'Case Details', value: 'Matte black alloy case · 42mm diameter · Scratch-resistant mineral crystal glass · Knurled black crown' },
      { label: 'Strap Details', value: 'Soft-touch matte black silicone strap · 22mm width · Matte black tang buckle · Adjustable comfort fit' },
      { label: 'Dial Details', value: 'Minimalist matte obsidian dial · Recessed baton indices · Precision silver-tipped analog hands' },
      { label: 'Movement', value: 'High-accuracy Japanese quartz 3-hand analog movement · Long-life silver oxide cell' },
      { label: 'Other Details', value: '3ATM splash resistance · 1 Year MS Watches manufacturing warranty · Includes gift box & care guide' },
    ],
    carouselSlides: [
      {
        src: '/uploads/products/1-wrist.jpg',
        caption: 'MS Stealth Black Silicone Analog Watch — On Wrist',
        eyebrow: 'Precision Craftsmanship',
        title: 'Engineered Quartz Precision',
        description:
          'Driven by a calibrated Japanese quartz movement, the MS Stealth Black delivers dependable timekeeping inside a sleek matte-finished silhouette built for everyday comfort.',
      },
      {
        src: '/uploads/products/1-angle.jpg',
        caption: 'MS Stealth Black Silicone Analog Watch — Case & Strap Profile',
        eyebrow: 'Ergonomic Architecture',
        title: 'Ultra-Sleek Profile & Fit',
        description:
          'At 42mm with integrated lug contours and a soft-touch silicone strap, the lightweight matte alloy case sits naturally against your wrist from morning meetings to late evenings.',
      },
      {
        src: '/uploads/products/1-dial.jpg',
        caption: 'MS Stealth Black Silicone Analog Watch — Dial Macro',
        eyebrow: 'Anti-Glare Readability',
        title: 'Obsidian Minimalist Dial',
        description:
          'Recessed tone-on-tone baton markers and silver-tipped hands catch ambient light cleanly beneath scratch-resistant mineral crystal glass.',
      },
    ],
    dialSection: {
      heading: 'STEALTH MATTE DIAL',
      body: 'Designed with clean recessed hour markers and subtle silver-tipped hands, the matte black dial eliminates glare while preserving effortless legibility from morning meetings to late evenings.',
      mainImage: '/uploads/products/1-dial.jpg',
      highlights: ['Matte Anti-Glare Dial', 'Silver-Tipped Hands'],
    },
    functionalitySection: {
      heading: 'SEAMLESS FUNCTIONALITY',
      body: 'Engineered for grab-and-go reliability with a precision-knurled crown and integrated lug profile that hugs the wrist naturally all day.',
      image: '/uploads/products/1.jpeg',
      calloutLabel: 'Crown',
    },
    strapSection: {
      heading: 'SOFT-TOUCH SILICONE STRAP',
      body: 'Crafted from flexible, skin-friendly matte silicone with dual keepers, combining sweat-resistant durability with featherlight all-day comfort.',
      image: '/uploads/products/1-angle.jpg',
    },
    waterRating: '3ATM',
  },
  'ms-signature-silver': {
    specs: [
      { label: 'Case Details', value: 'Brushed 316L stainless steel octagonal case · 8 exposed bezel screws · Hexagonal steel crown' },
      { label: 'Strap Details', value: 'Integrated brushed & polished stainless steel link bracelet · Butterfly deployment clasp' },
      { label: 'Dial Details', value: 'Crisp white waffle-textured dial · Applied silver baton hour markers · Mineral crystal glass' },
      { label: 'Movement', value: 'Precision Japanese quartz analog 3-hand movement · Engineered for consistent accuracy' },
      { label: 'Other Details', value: '5ATM water resistance · 1 Year MS Watches manufacturing warranty · Includes gift box & link tool guide' },
    ],
    carouselSlides: [
      {
        src: '/uploads/products/2-studio.jpg',
        caption: 'MS Signature Silver Octagonal Steel Watch — Studio Architecture',
        eyebrow: 'Precision Craftsmanship',
        title: 'Engineered Quartz Precision',
        description:
          'Each MS Signature Silver timepiece pairs architectural 316L stainless steel tolerances with a reliable Japanese quartz heart tested for steady everyday performance.',
      },
      {
        src: '/uploads/products/2-dial.jpg',
        caption: 'MS Signature Silver Octagonal Steel Watch — Waffle Dial Detail',
        eyebrow: 'Textured Symmetry',
        title: 'Waffle-Grid Dial & 8-Screw Bezel',
        description:
          'A crisp white geometric waffle dial reflects subtle depth behind applied metallic indices, framed by an octagonal bezel with eight precision-set screws.',
      },
      {
        src: '/uploads/products/2-bracelet.jpg',
        caption: 'MS Signature Silver Octagonal Steel Watch — Link Bracelet',
        eyebrow: 'Tapered Comfort',
        title: 'Brushed 316L Steel Bracelet',
        description:
          'Individually articulated stainless steel links with satin brushing and bevelled edges wrap smoothly around the wrist, secured by a butterfly deployment clasp.',
      },
    ],
    dialSection: {
      heading: 'WAFFLE TEXTURED DIAL',
      body: 'A crisp white geometric waffle dial catches natural light at every angle, paired with faceted baton indices and clean framing for unmistakable boardroom presence.',
      mainImage: '/uploads/products/2-dial.jpg',
      highlights: ['Waffle-Grid Dial', '8-Screw Steel Bezel'],
    },
    functionalitySection: {
      heading: 'SEAMLESS FUNCTIONALITY',
      body: 'Built around a tactile hexagonal crown and solid stainless steel architecture that transitions effortlessly from formal tailoring to smart-casual wear.',
      image: '/uploads/products/2.jpeg',
      calloutLabel: 'Crown',
    },
    strapSection: {
      heading: 'SOLID 316L STEEL BRACELET',
      body: 'Articulated brushed steel links taper smoothly from the octagonal lugs, offering enduring luster, balanced wrist weight, and a secure clasp.',
      image: '/uploads/products/2-bracelet.jpg',
    },
    waterRating: '5ATM',
  },
  'ms-heritage-rose-gold': {
    specs: [
      { label: 'Case Details', value: 'Ultra-slim polished rose-gold metallic case · 40mm diameter · Fluted rose-gold crown' },
      { label: 'Strap Details', value: 'Genuine dark brown smooth leather strap · Stitched edges · Rose-gold pin buckle' },
      { label: 'Dial Details', value: 'Deep matte charcoal-black brushed dial · Slim silver stick indices & slender hands' },
      { label: 'Movement', value: 'Ultra-slim Japanese quartz two-hand movement · Quiet, dependable operation' },
      { label: 'Other Details', value: '3ATM splash resistance · 1 Year MS Watches manufacturing warranty · Includes gift box & care card' },
    ],
    carouselSlides: [
      {
        src: '/uploads/products/3-wrist.jpg',
        caption: 'MS Heritage Rose Gold & Leather Watch — On Wrist',
        eyebrow: 'Precision Craftsmanship',
        title: 'Engineered Quartz Precision',
        description:
          'Calibrated with a slender Japanese quartz movement, the MS Heritage Rose Gold balances whisper-thin dress proportions with dependable daily accuracy.',
      },
      {
        src: '/uploads/products/3-angle.jpg',
        caption: 'MS Heritage Rose Gold & Leather Watch — Case & Leather Strap',
        eyebrow: 'Tailored Proportions',
        title: 'Slim Rose-Gold Case & Leather',
        description:
          'A mirror-polished rose-gold case profile pairs effortlessly with stitched dark espresso genuine leather that softens and conforms naturally to your wrist.',
      },
      {
        src: '/uploads/products/3-dial.jpg',
        caption: 'MS Heritage Rose Gold & Leather Watch — Dial Close-Up',
        eyebrow: 'Timeless Contrast',
        title: 'Minimalist Brushed Charcoal Dial',
        description:
          'Slender silver stick indices and balanced twin hands float across a deep matte charcoal face protected by clear scratch-resistant mineral crystal.',
      },
    ],
    dialSection: {
      heading: 'MINIMALIST CHARCOAL DIAL',
      body: 'A richly brushed dark charcoal dial framed by warm rose-gold reflections creates timeless contrast, accented with slender silver markers for effortless dress elegance.',
      mainImage: '/uploads/products/3-dial.jpg',
      highlights: ['Brushed Black Dial', 'Polished Rose Bezel'],
    },
    functionalitySection: {
      heading: 'SEAMLESS FUNCTIONALITY',
      body: 'Sleek lugs and a finely fluted crown slip smoothly beneath dress cuffs while offering effortless time adjustment whenever you need it.',
      image: '/uploads/products/3.jpeg',
      calloutLabel: 'Crown',
    },
    strapSection: {
      heading: 'GENUINE LEATHER STRAP',
      body: 'Supple dark espresso leather with tone-on-tone stitching molds comfortably to your wrist over time, pairing classic warmth with modern durability.',
      image: '/uploads/products/3-angle.jpg',
    },
    waterRating: '3ATM',
  },
  'ms-extreme-sports': {
    specs: [
      { label: 'Case Details', value: 'Shock-resistant matte charcoal tactical case · Engraved 24-hour bezel · Protected crown' },
      { label: 'Strap Details', value: 'Grooved heavy-duty black sports silicone strap · Reinforced dual-prong clasp' },
      { label: 'Dial Details', value: 'High-contrast black tactical dial · Bold 12/3/9 numerals · Red indices & 10-20-40-50 sub-dial' },
      { label: 'Movement', value: 'Hybrid analog-digital precision quartz movement · Dual time & sub-second display' },
      { label: 'Other Details', value: '5ATM water resistance · Shock-resistant build · 1 Year MS Watches manufacturing warranty' },
    ],
    carouselSlides: [
      {
        src: '/uploads/products/4-studio.jpg',
        caption: 'MS Extreme Black & Red Tactical Sports Watch — Studio View',
        eyebrow: 'Tactical Engineering',
        title: 'Engineered Quartz Precision',
        description:
          'Built for demanding schedules and active weekends, the MS Extreme Tactical pairs shock-resistant housing with precision quartz tracking that never misses a beat.',
      },
      {
        src: '/uploads/products/4-angle.jpg',
        caption: 'MS Extreme Black & Red Tactical Sports Watch — Rugged Strap & Case',
        eyebrow: 'Rugged Protection',
        title: 'Shock-Resistant Case & Strap',
        description:
          'Guard-protected crown shoulders, a recessed bezel, and ventilated heavy-duty silicone grooves handle intense workouts, travel, and 5ATM splashes.',
      },
      {
        src: '/uploads/products/4-dial.jpg',
        caption: 'MS Extreme Black & Red Tactical Sports Watch — Tactical Dial',
        eyebrow: 'Instant Visibility',
        title: 'Multi-Layer Tactical Dial',
        description:
          'Bold 12/3/9 Arabic numerals, high-contrast crimson accents, and a textured sub-dial give you crisp split-second legibility at a glance.',
      },
    ],
    dialSection: {
      heading: 'TACTICAL MULTI-LAYER DIAL',
      body: 'High-visibility Arabic numerals, crimson hour accents, and a textured inner sub-dial deliver instant split-second readability in fast-moving environments.',
      mainImage: '/uploads/products/4-dial.jpg',
      highlights: ['24-Hour Bezel', 'Crimson Sub-Dial'],
    },
    functionalitySection: {
      heading: 'SEAMLESS FUNCTIONALITY',
      body: 'Guard-protected fluted crown and sculpted bezel armor protect the mineral crystal from bumps while keeping ergonomics crisp and responsive.',
      image: '/uploads/products/4.png',
      calloutLabel: 'Crown',
    },
    strapSection: {
      heading: 'RUGGED SPORTS SILICONE',
      body: 'Ventilated, high-tensile rubber grooves lock securely through workouts, commutes, and outdoor adventures without trapping moisture.',
      image: '/uploads/products/4-angle.jpg',
    },
    waterRating: '5ATM',
  },
  'ms-prestige-gold': {
    specs: [
      { label: 'Case Details', value: 'Sculpted organic wave-contoured gold case · High-polish finish · Fluted gold crown' },
      { label: 'Strap Details', value: 'Contoured chevron gold-tone link bracelet · Integrated seamless case fit' },
      { label: 'Dial Details', value: 'Sunburst champagne-gold dial · Faceted gold indices · Integrated date window at 4–5 o’clock' },
      { label: 'Movement', value: 'Precision Japanese quartz analog movement with quick-set date calendar' },
      { label: 'Other Details', value: '3ATM splash resistance · 1 Year MS Watches manufacturing warranty · Includes gift box & care card' },
    ],
    carouselSlides: [
      {
        src: '/uploads/products/5-wrist.jpg',
        caption: 'MS Prestige Sculpted Gold Watch — On Wrist',
        eyebrow: 'Precision Craftsmanship',
        title: 'Engineered Quartz Precision',
        description:
          'Inside its fluid sculpted silhouette, the MS Prestige Gold houses a refined Japanese quartz calendar movement built for effortless elegance every day.',
      },
      {
        src: '/uploads/products/5-dial.jpg',
        caption: 'MS Prestige Sculpted Gold Watch — Sunburst Dial',
        eyebrow: 'Luminous Finish',
        title: 'Sunburst Gold Dial & Date Window',
        description:
          'Radial champagne-gold brushing catches ambient light beneath the organic contoured bezel, complete with a clean date display at the 4–5 o’clock mark.',
      },
      {
        src: '/uploads/products/5-bracelet.jpg',
        caption: 'MS Prestige Sculpted Gold Watch — Chevron Bracelet',
        eyebrow: 'Jewelry-Grade Fit',
        title: 'Sculpted Wave Link Bracelet',
        description:
          'Signature chevron links flow seamlessly from case to clasp, wrapping the wrist in warm gold radiance with comfortable everyday balance.',
      },
    ],
    dialSection: {
      heading: 'SUNBURST CHAMPAGNE DIAL',
      body: 'Radiant gold brushing shimmers beneath the contoured bezel, paired with an unobtrusive date aperture and polished markers for jewelry-grade sophistication.',
      mainImage: '/uploads/products/5-dial.jpg',
      highlights: ['Sunburst Gold Dial', 'Date Window'],
    },
    functionalitySection: {
      heading: 'SEAMLESS FUNCTIONALITY',
      body: 'Precision quick-set crown and fluid ergonomic contours ensure the timepiece rests effortlessly on slender and medium wrists alike.',
      image: '/uploads/products/5.png',
      calloutLabel: 'Crown',
    },
    strapSection: {
      heading: 'SCULPTED CHEVRON BRACELET',
      body: 'Signature wave-shaped links flow seamlessly from the bezel contour, wrapping the wrist in warm luminous gold.',
      image: '/uploads/products/5-bracelet.jpg',
    },
    waterRating: '3ATM',
  },
};

export function getProductAPlusData(product: CatalogProduct): ProductAPlusData {
  const images = (product.images || [])
    .map((im) => ({ src: localImagePath(im.src), alt: im.alt || product.title }))
    .filter((im) => Boolean(im.src));

  const primary = images[0]?.src || '/uploads/products/1.jpeg';
  const secondary = images[1]?.src || primary;
  const third = images[2]?.src || secondary;
  const fourth = images[3]?.src || primary;

  const custom = WATCH_APLUS_MAP[product.handle] || {};

  const defaultSlides: ProductCarouselSlide[] = [
    {
      src: third,
      caption: `${product.title} — Wrist & Lifestyle View`,
      eyebrow: 'Precision Craftsmanship',
      title: 'Engineered Quartz Precision',
      description: `The quartz movement inside ${product.title} is calibrated for accurate, reliable timekeeping and inspected to meet Watches By MS craftsmanship standards.`,
    },
    {
      src: secondary,
      caption: `${product.title} — Studio Case & Strap Angle`,
      eyebrow: 'Ergonomic Profile',
      title: 'Balanced Architecture & Comfort',
      description: `Designed for effortless wear from workdays to evenings out, pairing refined case proportions with a durable, skin-friendly strap fit.`,
    },
    {
      src: fourth,
      caption: `${product.title} — Dial & Hardware Close-Up`,
      eyebrow: 'Fine Detailing',
      title: 'Signature Dial & Hardware',
      description: `Crisp hour markers, durable mineral crystal glass, and a precision tactile crown deliver dependable readability and finishing in every detail.`,
    },
  ];

  return {
    specs: custom.specs || [
      { label: 'Case Details', value: 'Crafted metallic watch case · Scratch-resistant mineral crystal glass · Fluted crown' },
      { label: 'Strap Details', value: 'Comfortable adjustable watch strap designed for secure everyday wear' },
      { label: 'Dial Details', value: 'Precision analog dial with high-contrast hour markers and slim hands' },
      { label: 'Movement', value: 'Calibrated Japanese quartz movement for reliable timekeeping' },
      { label: 'Other Details', value: 'Water resistant · 1 Year MS Watches manufacturing warranty · Gift box included' },
    ],
    carouselSlides: custom.carouselSlides || defaultSlides,
    dialSection: custom.dialSection || {
      heading: 'CLASSIC ANALOG DIAL',
      body: 'Featuring a finely balanced analog dial, clean hour markers, and durable mineral crystal glass designed for effortless everyday readability.',
      mainImage: fourth,
      highlights: ['Mineral Crystal', 'Precision Hands'],
    },
    functionalitySection: custom.functionalitySection || {
      heading: 'SEAMLESS FUNCTIONALITY',
      body: 'Built for smooth everyday usability with an ergonomic tactile crown and comfortable case profile.',
      image: primary,
      calloutLabel: 'Crown',
    },
    strapSection: custom.strapSection || {
      heading: 'CRAFTED FOR COMFORT',
      body: 'Finished strap links and hardware balance long-lasting strength with a refined fit across work, travel, and evening occasions.',
      image: secondary,
    },
    boxSection: custom.boxSection || {
      heading: 'READY-TO-GIFT BOX',
      body: "Presented in a signature Watches By MS box built to impress from the first unboxing. Inside, you'll find your timepiece, user care guide, and 1-year warranty card.",
      image: primary,
    },
    waterRating: custom.waterRating || '3ATM',
  };
}
