# LayerLab 3D — static store

## Open on your computer (Windows)
1. Extract the ZIP using **Extract All**. Do not open index.html inside the ZIP.
2. Open the extracted `layerlab-3d` folder and double-click `index.html` (or right-click > Open with > Chrome/Edge).
3. Browse the shop, choose a product and add it to your bag. Open the bag and try the checkout. WhatsApp opens a prefilled draft; do not send test orders to a real number unless you intend to.
4. No npm, installation, or build is needed. Google Fonts and WhatsApp need internet. System fonts work offline. Local file storage varies by browser; the site includes a local-file navigation state fallback, but hosted HTTPS is the reliable customer experience.

## Test at 375px before publishing
In Chrome/Edge, press F12, then Ctrl+Shift+M. Set Responsive width to 375 and height to 812. Reload and visit Home, Shop, a product, Cart (with an item), About and Contact. Check there is no sideways scrolling, links/menu work, images load, buttons are comfortable, and text fits. Add two different colours, change quantities, refresh, remove items, and inspect the WhatsApp draft. Try local pickup and a low-value order. Do not pay a test QR. The code was statically validated and cart/checkout logic exercised with a mocked DOM; actual browser layout testing was blocked in the creation environment.

## Edit products
Open `js/products.js` in Notepad or any text editor. Each object is one product. Keep a unique numeric ID, price in rupees (no ₹ or commas), image path, alt description and colour list. `featured:true` shows the product on the homepage. Copy new photographs into `images/` and update `image` and `alt`. Images can be JPG, PNG, WebP or SVG. Current images and product details are illustrative only.

## Edit store settings
At the top of `js/main.js`, edit `STORE`:
- `whatsapp`: your business number in country-code format with digits only, currently 919282625821.
- `email`: currently manashmr999@gmail.com.
- `upiId`: leave empty until you have verified a real business UPI ID. Upload your genuine QR image to `images/`, then set `qrImage` to its relative path, e.g. `images/upi-qr.png`. No payable QR has been fabricated.
- `freeAbove`: free shipping only above ₹999; change the visible banner/FAQ text too if your policy changes.
- `shippingFee`: initially `null` (shipping quoted manually); set a numeric charge only after deciding your actual fee. Confirm shipping, COD, taxes if applicable, and total before accepting payment.

If changing the WhatsApp number/email, also update the HTML fallback links in the six pages. The JS updates the active links when enabled. Edit final customer policies in `contact.html` and verify all public store information before launch.

## Deploy on a static host
Upload the CONTENTS of the `layerlab-3d` folder (including `index.html`, `css`, `js`, `images`) to the root of your GitHub repository, preserving folders. Choose a static hosting service that permits commercial use; link the repository and use the root as the publish directory. No build command. A free subdomain can be used if available under that host's commercial terms. Once deployed, repeat the tests over HTTPS.

SEO: every page includes a unique HTML title, meta description and Open Graph tags. Replace relative `og:image` values with the full HTTPS URL of `images/social-preview.png` and add absolute `og:url` values once the host URL is known. Product title/description are updated in JavaScript based on ID; crawlers and WhatsApp may show only generic product metadata. If per-product social cards or search indexing are important, create a dedicated static HTML page per product with its own metadata.

## What this version does and does not do
This is a static storefront and an order enquiry system. Products, cart and wishlist run client-side. Checkout composes a message; the customer must send it and you must confirm it. The site does not collect or verify payments, store customer details on a server, authenticate users or provide an owner dashboard. Use WhatsApp for custom design attachments and order updates. Verify prices/stock manually (browser-side values are editable by visitors). No live reviews or invented sales statistics. Real product photos, policies, business details, verified UPI and shipping terms are necessary before accepting orders.
