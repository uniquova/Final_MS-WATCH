export function amountToPaise(amount: string | number | null | undefined): number {
  if (amount == null || amount === '') return 0;
  const n = Math.round(parseFloat(String(amount)) * 100);
  return Number.isFinite(n) ? n : 0;
}

export function formatINR(paise: number): string {
  const num = Number(paise || 0) / 100;
  return '₹ ' + num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function sanitizeBrandText(text: string | null | undefined): string {
  if (!text) return '';
  return text
    .replace(/support@carlington\.(?:in|com)/gi, 'support@mswatches.in')
    .replace(/(?:https?:\/\/)?(?:www\.)?carlington\.in/gi, 'mswatches.in')
    .replace(/\bCarlington\s+Watches\b/gi, 'MS Watches')
    .replace(/\bCarlington\s+India\b/gi, 'MS Watches')
    .replace(/\bCARLINGTON®?/g, 'MS Watches')
    .replace(/\bCarlington\b/gi, 'MS Watches');
}

export function sanitizeBrandHtml(html: string | null | undefined): string {
  if (!html) return '';
  return html
    .split(/(<[^>]+>)/g)
    .map((segment) => {
      if (segment.startsWith('<')) {
        return segment
          .replace(/mailto:support@carlington\.(?:in|com)/gi, 'mailto:support@mswatches.in')
          .replace(/(alt|title)="([^"]*)"/gi, (_, attr, val) => `${attr}="${sanitizeBrandText(val)}"`);
      }
      return sanitizeBrandText(segment);
    })
    .join('');
}

export function sanitizeBrandVendor(vendor: string | null | undefined): string {
  const v = (vendor || '').trim();
  if (!v || /carlington/i.test(v)) return 'MS Watches';
  return v;
}

export function localImagePath(src: string | null | undefined): string {
  if (!src) return '';
  if (src.startsWith('/cdn/')) return src.split('?')[0];
  return src
    .replace(/^https?:\/\/www\.carlington\.in\/cdn\//i, '/cdn/')
    .replace(/^\/\/www\.carlington\.in\/cdn\//i, '/cdn/')
    .replace(/^https?:\/\/cdn\.shopify\.com\/s\/files\/1\/0749\/8740\/5623\//i, '/cdn/shop/')
    .split('?')[0];
}
