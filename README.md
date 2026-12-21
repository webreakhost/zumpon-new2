# Zumpon — React + Node.js + SQLite full-stack local store
This is a connected implementation of the prior Zumpon design, not just static screen mockups. It starts with an illustrative catalogue and images. Orders, stock, coupons, accounts, support tickets, user preferences, banner edits and moderated reviews persist in a SQLite file. Do not launch with illustrative catalogue/policy details.

## Start on your computer (Node.js 24+)
1. Extract the ZIP and open a terminal in Zumpon-CSS-Fixed-Fullstack.
2. Run `npm ci`.
3. Copy `.env.example` to `.env` (Windows PowerShell: `Copy-Item .env.example .env`; macOS/Linux: `cp .env.example .env`).
4. Edit .env: set your own ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters). No default admin password is supplied. For local password reset testing only, set DEV_RESET=1. Never deploy that setting. 
5. Run `npm run build` then `npm start`.
6. Open http://localhost:3001 for the store. Open http://localhost:3001/admin/ for the protected admin panel. Sign in using the credentials from step 4. Once the first admin is created, remove the bootstrap password from .env. Subsequent starts retain the existing admin and data.
7. Create a separate customer account to place an order. Add an item to the shopping bag, apply a coupon if configured, and complete COD checkout. Use fictional customer details while testing.
8. Run `npm test` for backend integration tests. The tests use an isolated temporary SQLite database.

For hot reload run `npm run api` and `npm run dev` in separate terminals; Vite proxies APIs, uploaded media, and server-rendered categories, blog and CMS routes to port 3001. Runtime port for the existing proxy must be 3001. Development and deployment should be kept separate.

## Connected modules
- Customer signup/login/logout; scrypt password hashes, opaque hashed session tokens in HttpOnly/SameSite cookies, role checks, expiry, one-time password reset tokens, request limits.
- Customer profile and address editing, account basket/wishlist, order history and manual tracking. Guest basket is browser storage; authenticated basket is stored in SQLite.
- Admin product/category CRUD including sizes, colours, prices, stock and status. The storefront uses the live active catalogue and category list. Upload a real image through Website CMS → Media library and select it in the product/category editor. Fallback artwork is illustrative.
- Admin homepage banner CRUD, coupon validation, review moderation (only delivered-order customers may submit), customers and sales/order stats, support inbox, newsletter list.
- Server-computed order totals; COD only. Server validates quantities/variants, category availability, PIN prefix configuration, coupon and shipping fee; database transaction reserves stock; duplicate checkout reference is idempotent. Unpaid cancelled orders release stock. Paid orders require a manual refund workflow before cancellation, and delivered orders require return/support handling.
- Staff update shipment status and tracking reference manually; actual dispatch and cash collection happen outside the software. No real online payments are collected.
- Contact form saves tickets, admin can change ticket status; messaging/reply by actual email is not connected. Newsletter signups are stored; sending campaigns/unsubscribe workflows require a provider.
- Information pages have draft policies (review and configure before publication); edit the pages and contact information in Website CMS.

## API
All endpoints return JSON. Same-origin frontend; the admin routes require an admin session cookie.
| Method | Endpoint |
| --- | --- |
| GET | /api/store |
| GET | /api/products?q=&category= |
| GET | /api/products/:id |
| POST | /api/auth/signup, login, logout, forgot, reset |
| GET | /api/auth/me |
| GET / PUT | /api/dashboard, /api/basket |
| GET | /api/delivery?pin=110001 |
| POST | /api/quote, /api/orders |
| POST | /api/support, /api/newsletter, /api/reviews |
| GET | /api/admin/state |
| PUT | /api/admin/products, categories, orders, banners, coupons, reviews, tickets, settings, pages, blogs, blogCategories, brands, site |
| DELETE | /api/admin/products, categories, banners, coupons, pages, blogs, blogCategories, brands |
| POST | /api/admin/media |
| GET | /api/resolve?path=/men/jeans/ |

Admin writes return updated admin state. Protected operations verify role server-side. Order prices are derived from persisted catalogue, never client prices. Orders, users and admin records are not sent to public catalogue endpoints.

## Production launch checklist (NOT yet complete)
- Replace all illustrative products, stock and image assets. Approve policies, business identity, customer care and grievance officer information and real delivery terms.
- Add your payment provider credentials and implement/test signed checkout and payment webhooks, reconciliation, refunds, and financial auditing. Online payment is deliberately disabled. COD is the only implemented order payment method; no payment gateway is simulated.
- Configure an actual courier/fulfilment integration if automatic pincode coverage, labels, live tracking and shipping quotes are needed. Current PIN-prefix/fee rules and tracking are staff-configured/manual. Confirm rules before accepting orders.
- Configure MAIL_WEBHOOK_URL (trusted HTTPS email service adapter; JSON body {to,subject,text}, optional Bearer token MAIL_WEBHOOK_SECRET) for password reset delivery, PUBLIC_URL for genuine links, turn DEV_RESET off. Webhook accepts email sending requests; the service is not bundled. Email and SMS/OTP notifications, campaigns and ticket replies need providers.
- Configure HTTPS and SECURE_COOKIES=1, use private environment secrets, restrict admin access, add monitoring, backups, audit logging and independent security/privacy review. Do NOT use DEV_RESET=1 outside private development. A production NODE_ENV with DEV_RESET enabled refuses to start.
- SQLite uses a single transactional JSON document for a simple single-instance starter. It is not optimized for high concurrency, large catalogues or multi-instance hosting. Plan migration to normalized PostgreSQL/MySQL or another production database, proper migrations and storage backups.
- Confirm tax, invoicing, return eligibility and actual refund processes, support escalation and consent/unsubscribe workflows. They are not automated.
- Production load/security testing is still needed. See the SEO category pages section for crawlable public routes.

## Website CMS, dynamic routing and SEO

Admin: /admin/ → Website CMS. Products and Categories have their own admin sections.

| Type | Canonical example | Admin section |
|---|---|---|
| Static page | /about-us/ | Website CMS → Pages |
| Category | /men/ | Categories |
| Subcategory | /men/jeans/ | Categories |
| Nested subcategory | /men/jeans/baggy/ | Categories |
| Product | /product/mens-blue-baggy-jeans/ | Products |
| Blog listing | /blog/ | Website CMS → Header, footer & SEO |
| Blog category | /blog/category/fashion/ | Website CMS → Blog categories |
| Blog article | /blog/best-baggy-jeans-for-men/ | Website CMS → Blog articles |
| Brand | /brand/nike/ | Website CMS → Brands |
| Brand listing | /brands/ | Website CMS → Header, footer & SEO |
| Shopping/account | /cart/, /checkout/, /wishlist/, /login/, /signup/, /forgot-password/, /reset-password/, /account/ | React routes |

Examples for product, brand and blog are route patterns, not claims that those specific listings already exist. Men, Jeans and Baggy are seeded as empty hierarchical categories. Assign real products before indexing them; create real brands only when authorized. Other seeded departments have sample inventory. All sample content must be replaced with accurate store content.

### How to manage
1. Categories: create a parent (or select Top level), then children with lowercase hyphenated slugs. Set status Active; provide a page heading, short introduction, SEO fields, buying guide and ten tailored FAQs. Up to 32 category levels; do not create cycles. Each parent includes products assigned to its active descendants. 
2. Products: choose a category by full path, select a brand (optional), set unique slug, SKU, variants, price, stock, description, image, meta fields and status. Product URL is independent of category path. 
3. Website CMS → Pages, Blog categories, Blog articles and Brands: create, edit, publish, unpublish, select image, edit heading, descriptions, SEO/social tags. Site content is safe plain text; blank lines separate sections, not arbitrary HTML. Built-in policy pages cannot be deleted; edit their contents. Approve policy material and switch off policy draft and noindex when appropriate.
4. Website CMS → Media library: upload JPEG, PNG, WebP or ICO (2 MB max). Assets persist in SQLite. Select the uploaded asset in a page, product, banner, brand or global settings. Single uploaded product image replaces fallback gallery. No image deletion or bulk upload yet.
5. Website CMS → Header, footer & SEO: manage site name, header messages, logo, favicon, accent, footer background, business contact info, social links, custom navigation links, footer groups and system-page metadata. Automatic links include active categories and standard pages. Custom links use stable record IDs and update when a slug changes. Draft links are hidden. Select every desired page from the URL registry and order the links. 
6. Website CMS → URL registry lists current canonical paths and status, and stored redirects. Editing active slugs generates permanent redirects, including descendant paths when a parent slug changes. Existing /category/name/, /info/key/ and original product ID paths redirect where a current record can be matched. Unknown/unpublished routes return real 404. Draft products and inactive descendants are not publicly visible. Avoid reusing old paths.
7. Search, filtering, sorting, product links and breadcrumbs all read the same database-backed catalogue. Category pages and informational/blog/brand pages are rendered directly in Node; home/product routes include server-rendered HTML and progressively load the React interaction. Utility routes are noindex.

### SEO launch process
- Automatic unique metadata defaults and admin overrides; canonical URLs; robots meta, robots.txt, sitemap.xml, Open Graph and Twitter tags; breadcrumb, collection, article and product structured data when data is suitable. No fake review markup. Product schema requires an uploaded image. Empty collection and filtered views are noindex; draft and noindex URLs are excluded from sitemap. Meta keywords optional, not a ranking guarantee. 
- Set PUBLIC_URL=https://zumpon.com, use a single preferred host and HTTPS. Configure reverse proxy to pass all routes to Node, not a static SPA fallback. Deploy the whole project, not only dist. Build then start; keep database outside the code tree or on a persistent backed-up volume. Back up existing SQLite before migrating. Use production settings, secure cookies and no development reset.
- Verify domain in Google Search Console; submit https://zumpon.com/sitemap.xml; inspect active routes and monitor indexing, Core Web Vitals and search performance. Use real helpful content, accurate photos, useful product attributes, trustworthy business information and links. Google's guidelines are implementation guidance, not a guarantee of crawling, indexing or rankings.
- Official reference: https://developers.google.com/search/docs/specialty/ecommerce/designing-a-url-structure-for-ecommerce-sites and https://developers.google.com/search/docs/crawling-indexing/block-indexing.

### Testing and remaining external integrations
Run npm run build && npm test. Three integration suites test authenticated writes, public data, routes, metadata, redirects, drafts, media, sitemap, orders, inventory, payments by COD, reset tokens, moderation and persistence. See tests/README.md for an optional browser smoke test. Real payment gateway, courier, transactional email, refunds, tax invoices, consent management, and production security/load review still require deployment work. No live domain is changed by this package.

## Multi-vendor marketplace (new)

Existing customer shopping and the CMS remain intact. Vendor registration uses a separate role and business email; a customer account cannot be converted by changing the role in a request. Use a distinct seller email. Vendor signup collects shop name, contact name, email, mobile, city/state, optional GSTIN and password; GSTIN format is checked but authenticity is not verified. Do not upload KYC documents into the public image library.

### Vendor URLs
- /vendor/ – seller landing page (also linked in automatic storefront navigation and footer; add it manually if using custom menus).
- /vendor/register/ – new seller registration.
- /vendor/login/ – vendor-only sign-in.
- /vendor/dashboard/ – private seller workspace, with overview, products, inventory, orders, image library, contact profile and password-reset link. These system routes are noindex and excluded from the sitemap. APIs require a vendor session; the HTML shell contains no private vendor data.

### Admin approval and publishing
1. A seller registers and is initially Pending. In /admin/ → Vendors, approve, reject, suspend or return the account to Pending, with an optional note. Suspended accounts can read their own history but cannot upload or modify products; their listings are unavailable on all public routes. Reapproving restores previously approved active listings.
2. Approved vendors upload public PNG/JPEG/WebP product images (2 MB each, up to 100 images) and create a product draft. They can add unique SKU, slug, category, optional brand, variants, price, original price, stock, description and image. Up to 500 listings per vendor. New applications and products are never auto-published.
3. Vendor submits a product for review. Admin → Vendors → Vendor products approves or rejects with notes. Approved products become visible in the shared storefront, category listings, product URL and eligible sitemap. Admin can also manage vendor products in the normal Products section.
4. Editing an existing listing makes it Draft/Pending again. Inventory stock-only updates do not require reapproval. Archive to hide; deletion is blocked when there is order history. Slug changes involving an unpublished listing may not preserve previous redirects: use stable slugs and let admin manage SEO changes for established products.
5. Orders may contain products from multiple vendors. Each order line stores its vendor ID when purchased. The vendor sees only their items, quantities, gross item value, status and payment state, not other seller items or customer addresses. Admin controls fulfilment, payment and tracking for the entire order. Gross item value excludes coupon discounts, shipping, commissions, tax charges and settlement deductions; it is NOT vendor earnings or payable balance. Cancelled orders are excluded from the gross dashboard total.
6. Existing DBs migrate in place with a vendor array, without changing old products or orders. Back up before upgrading. Existing products are Zumpon-owned; vendors can never assign themselves to another seller's listings. Vendor-uploaded images are public catalogue assets; the seller's media picker lists only their own uploads. Image deletion and bulk imports are not implemented.

### Vendor APIs
| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | /api/auth/vendor-register | Register with pending status |
| POST | /api/auth/vendor-login | Authenticate seller |
| GET | /api/vendor/state | Own profile, listings, orders and media |
| POST | /api/vendor/media | Approved vendor uploads |
| PUT | /api/vendor/products | Create/edit draft or submit for moderation |
| DELETE | /api/vendor/products | Remove product without order history |
| PUT | /api/vendor/stock | Own inventory quantity update |
| PUT | /api/vendor/archive | Hide listing |
| PUT | /api/vendor/profile | Seller contact profile |
| PUT | /api/admin/vendors | Account approval and suspension |
| PUT | /api/admin/vendor-products | Product moderation |

### Testing and scope
Run npm ci, npm run build, then npm test. The vendor integration test exercises role isolation, pending users, uploads, list moderation, product visibility, stock updates, mixed orders, suspension, sitemap and database persistence. Optional tests/vendor-browser-smoke.py requires a working Chromium executable (set CHROMIUM_PATH). Run against a disposable test instance at port 3139 with ADMIN_EMAIL=admin@example.test and ADMIN_PASSWORD=VendorBrowser123!. Never deploy fixture credentials.
Marketplace commission rules, payouts, KYC verification, seller-specific shipping/fulfilment, invoicing, refunds and payment gateway integration are not implemented. This version deliberately uses admin-managed orders and COD, with gross reporting only. No legal or tax compliance is assumed. Complete operational review, provider integration, security testing and real data before launch.

## Official Zumpon branding and global navigation
The supplied transparent WebP logo (600×165) and favicon (32×32) are bundled without modifying their image bytes, at public/images/zumpon-logo.webp and public/images/zumpon-favicon.webp. The central CMS initializes new installations with these assets and upgrades older installations that have empty branding settings, preserving any custom uploaded branding. The public server sends the favicon and global header/footer on every page. React storefront, customer accounts, admin and vendor portal use the same public CMS chrome API. Dedicated dashboard menus remain intact. Admin CMS branding updates refresh the shared header and footer in the admin workspace; other open pages show the update on reload or relevant focus refresh. Manage these in Admin → Website CMS → Header, footer & SEO. The original bundled logo and icon remain selectable alongside uploaded assets. Private account and dashboard URLs remain noindex.

## Header/footer CSS fix (React preview and Node deployment)
The header/footer layout previously lived only in category-pages.css, injected by Node when serving an HTML page. Vite development/preview could omit that CSS, showing unstyled or visually obscured header/footer content. The canonical shared stylesheet is now src/site-chrome.css. It is directly imported by src/main.jsx (and bundled by Vite), served by Node at /site-chrome.css for server-rendered categories and content pages, and loaded after category styles. Duplicate header/footer selectors were removed from category-pages.css. CMS branding, navigation and footer values remain centralized. The built-in WebP favicon is also present in the Vite HTML template; Node replaces it with the configured favicon. For the complete website, run npm run build and npm start, and open http://localhost:3001. Do not open index.html directly or deploy dist alone: API, SSR, assets and CMS depend on Node. Hard-refresh after updating. If deploying to an existing installation, keep the database, .env and backups, and update source files and rebuild.
