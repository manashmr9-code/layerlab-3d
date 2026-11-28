# LayerLab 3D — approved discovery brief and static implementation scope

## Business and brand
- Premium, minimal, modern 3D printing store; Apple-inspired design.
- Audience: home décor shoppers, anime and gaming fans, and gift shoppers across India.
- Launch collection: 10–25 products at ₹299–₹2,999.
- Categories: lighting, home décor, collectibles, gaming/desk accessories, personalised gifts and custom printing.
- Visual direction: white #FFFFFF, soft grey #F5F5F7, charcoal #1D1D1F, accent blue #0071E3; Inter/system sans-serif. Large product images, subtle transitions and mobile-first layouts.
- Images: initially illustrative mockups/placeholders, replaced with verified product photographs before launch.

## Original desired store
Home, shop, product details, about, contact, cart, checkout, customer login, account, order history, wishlist, tracking, custom orders with design uploads, FAQs, shipping/return/privacy/terms policies, owner dashboard. Features include search, filters, offers, coupons, reviews, bestsellers, stock management, colour/material options, dimensions, print time, customisation, abandoned cart recovery and sales analytics. Full online payments plus COD; WhatsApp, phone and email support. Pan-India shipping, free above ₹999, paid below the threshold and local pickup in Guwahati. Free hosting subdomain initially.

## Revised technical scope (latest user instruction supersedes original platform proposal)
- Plain HTML, CSS, vanilla JS only; no React, npm, frameworks or build steps. Static deployment from GitHub; open index.html for local preview.
- Six pages: index, shop, product (URL ID), cart (including checkout), about and contact.
- Single CSS stylesheet, main JS and editable products array. Local placeholder images. Responsive mobile-first layouts, 44px minimum button height, hamburger navigation, Indian rupees, sticky WhatsApp contact, unique page metadata and descriptive image alt text.
- Browser-local cart and wishlist, search, category filters, sorting, colour selection, quantities, totals, shipping/pickup estimates, WhatsApp checkout with name/phone/address/order details, UPI ID/QR placeholders and COD preference.
- Custom print enquiries via WhatsApp; reference files attached there by customers. Contact page includes FAQ and draft policy information.
- No database, secure customer login, owner dashboard, live gateway, payment verification, automated tracking, coupons, live reviews, inventory or abandoned cart recovery in this version. These require additional implementation and/or a backend; no fake equivalents are included.

## Decisions and verification before launch
- Twelve sample products and illustrated SVG concepts chosen within approved price range. Verify actual products, dimensions, materials, stock and prices before selling.
- Business WhatsApp: +91 9282625821; order email: manashmr999@gmail.com (previously provided). Verify before publishing.
- UPI recipient/QR, shipping fee for orders at or below ₹999, COD eligibility, production and delivery dates, and final business policies are pending. Exactly ₹999 is treated as paid shipping pending confirmation, because brief says above ₹999 is free.
- Public host URL is not selected. Use absolute OG image/URL values after deployment; dynamic product URLs need separately generated HTML for reliable product-specific social previews.
- Browser layout testing was blocked by the execution environment; validate at 375px on a real browser before public launch.
