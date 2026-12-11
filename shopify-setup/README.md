# Watches By MS — Shopify theme setup

`ms-watches-theme.zip` (in this folder) is the Liquid version of the Next.js storefront. It contains only the standard theme folders, so it uploads as-is.

## 1. Upload

1. Shopify admin → **Online Store → Themes → Add theme → Upload zip file** → choose `ms-watches-theme.zip`.
2. Click **Customize** to check it, then **Publish**.

## 2. Pages

Create these pages (**Online Store → Pages**) with these handles, because the header and footer link to them. Choose the template shown in the page's **Theme template** box.

| Page | Handle | Template |
| --- | --- | --- |
| Our Story | `our-story` | Default page |
| Mission \| Vision \| Purpose | `mission-vision-purpose` | Default page |
| Our Values | `our-values` | Default page |
| Sustainability | `sustainability` | Default page |
| How To Adjust Your Mesh Strap | `how-to-adjust-your-mesh-strap` | Default page |
| FAQ & Support | `faq-support` | Default page |
| Contact Us | `contact-us` | `contact` (page text + contact form) |
| Warranty Registration | `warranty-registration` | `warranty` (warranty form) |
| Track Your Order | `order-tracking` | `order-tracking` (Order ID / AWB lookup) |
| User Manuals | `user-manuals` | `user-manuals` (model picker) |

The page text for each one is in `src/data/pages.json` (`bodyHtml`). The warranty, tracking and manuals templates don't show the page text, so those pages can stay empty.

Policies (**Settings → Policies**): refund, shipping, privacy and terms of service. The footer links to `/policies/...`.

## 3. Collections

- `men-watches` and `women-watches` are in the main menu. Make them automated collections, for example with the condition *Product tag is equal to men-watches*.
- `best-sellers` fills the empty-cart suggestions. You can pick a different collection in **Theme settings → Cart**.

## 4. The five MS signature watches

The home page slideshow links to `ms-prestige-gold`, `ms-stealth-black`, `ms-signature-silver`, `ms-heritage-rose-gold` and `ms-extreme-sports`.

1. **Products → Import** → `ms-signature-watches.csv`. It has the title, description, price, compare-at price, SKU and tags. Inventory isn't tracked, so the watches stay purchasable.
2. Open each product and upload its photos from `product-images/<handle>/` **in file-number order**. The A+ content refers to the photos by position.

Skip this if these products are already in your store.

## 5. A+ content (product page showcase)

1. **Settings → Custom data → Products → Add definition**: name `A+ content`, namespace and key `custom.aplus`, type **JSON**.
2. For each signature watch, paste the contents of `aplus/<handle>.json` into that field.

In those files, `"image": "2"` means the product's 2nd photo. A file name from **Content → Files** (such as `wrist-shot.jpg`) works too. Products without the metafield show the default texts, which you can edit in the theme editor under **Product A+ content**.

## 6. Reviews and ratings

The theme shows only real reviews. Stars appear under the product title when the product has the standard `reviews.rating` and `reviews.rating_count` metafields. Shopify's review apps, such as Judge.me, fill these in. To show reviews on the product page, add your review app's block to the **Customer reviews** section. You can also add reviews by hand as blocks there. The section stays hidden while it has no blocks.

## 7. Discounts, shipping and gifts

- Create discount code **WELCOME10** (10% off). The cart shortcut and the product trust badge mention it. If you use another code, change it in **Theme settings → Cart** and in the badge text (Product information section).
- The cart progress bar promises free shipping from **₹999** and a free gift from **₹1,599**. The bar only displays progress, so set up the real rules:
  - **Settings → Shipping and delivery**: add a free rate with the condition order price ≥ ₹999.
  - Add the free gift with an automatic discount (for example *Buy X get Y*) or a gift app.
  - If you change the amounts, update both thresholds in **Theme settings → Cart**.
- The product page *Shipping* text mentions a ₹75 COD fee. You can edit it in the theme editor (Product information → *Shipping:* block).

## 8. Theme settings to check

In **Customize → Theme settings**, check the logo, brand name, legal name, address, support email, phone, hours, the WhatsApp number and message, the delivery estimate (days), the cart type (drawer or page) and the colours. The current values are already filled in.

## 9. Order tracking

The Track Your Order page opens Shiprocket tracking at `https://carlington.shiprocket.co/tracking/...` (copied from the Next.js site). If your Shiprocket tracking page has a different address, change both URLs in the theme editor (Track Your Order page → Order tracking section). `[id]` stands for the number the customer types.

## 10. User manuals

The user-manuals template already lists the 9 Endurance models with their guide image names (`Image_Guide_3344_Function_1.jpg`, …). The Next.js copy loaded these images from the original store's Files, and they aren't in this project. If **Content → Files** in your store has files with these exact names, they show up automatically. Otherwise upload them there under the same names, or pick images in each model's block.

## 11. Filters

Collection and search filters come from Shopify's free **Search & Discovery** app. To match the Next.js filters, add **Availability**, **Product type** (Watch Type) and **Price** in the app.

## 12. Forms

- Warranty registrations and contact messages are emailed to the store's sender address (**Settings → Notifications**), like any Shopify contact form.
- The footer newsletter adds subscribers to **Customers** with the `newsletter` tag.

## How it differs from the Next.js site

- Checkout is Shopify's own checkout. *Buy Now* adds the watch to the cart and goes straight to checkout.
- No made-up ratings, reviews or countdown timers. Only real store data is shown.
- The delivery-date check works the same way: it checks that the PIN code has 6 digits and estimates the date in the browser.
- Customer login, register, account, order and address pages are included for classic customer accounts. With the new customer accounts, Shopify hosts those pages.
