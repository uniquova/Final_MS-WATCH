# MS Watches theme — design contract

A faithful Liquid port of the MS Watches Next.js storefront. Keep to this look; don't add new branding.

## Palette (Theme settings > Colors)
- Brand dark `#232325`: header, buttons, footer icons, text
- Cream `#f5efe6`: announcement bar, hover state of dark buttons, logo text
- Soft cream `#faf7f2`: section backgrounds (impact, FAQ, trust row, perks)
- Border `#e6dccb`: every card and divider
- Muted text `#55555a`

## Type
- Barlow (500 body, 700 headings, 800 for the big "100%" figure). Headings are tight-tracked and bold. No serif.

## Shapes
- Product cards: 12px radius, 1px cream border, square images, full-width pill button.
- Buttons are pills (fully rounded). Inputs have an 8px radius.
- FAQ accordion: 16px radius box on soft cream, round chevron that turns dark when open.

## Layout
- Max width 1600px (1400px for footer/FAQ), 16/24/40px side padding.
- Home: announcement marquee > dark sticky header > hero slideshow (wide banner on desktop, rounded 400x533 (3:4) card over a blurred backdrop on mobile) > product grid (5 columns) > "100%" impact line > FAQ > trust row > footer.
- Product: gallery left, info right; red save badge; dark Add to cart + cream Buy now; three perks in a cream box.

## Content
All copy, images, links and FAQs are section/block settings. Header and footer links are blocks; picking a menu in the section settings replaces them.
Per-product A+ content comes from the `custom.aplus` JSON metafield, falling back to the section's default texts. Ratings only show real `reviews.*` metafields.

## Build
`assets/ms.css` and `assets/ms.js` are single bundles. Keep one file each; edit in place.
