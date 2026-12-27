# VÉLORA — Eyewear, reimagined

A premium, presentation-ready **frontend demonstration** of an eyewear shopping experience. Built with Next.js App Router, TypeScript, Tailwind CSS, Framer Motion and Lucide, with local MediaPipe tracking and a Three.js / React Three Fiber extension point.

**No database, application API, payment gateway, authentication provider, environment secrets or paid service is required.** All products, offers, customers, analytics, stores and orders are fictional. The site never places a genuine purchase.

## Setup

Requirements: Node.js **20.9 or newer** and npm. Validated locally with Node 24.22.1. Use a Node version supported by your deployment platform.

```bash
npm ci
npm run dev
```

Open http://localhost:3000.

For a production preview:

```bash
npm run build
npm start
```

No `.env` file is needed. Photography, overlay PNGs, model weights and the matching WASM runtime are included locally. There are no external font or runtime CDN dependencies.

## Presentation walkthrough

1. Explore the homepage, category shortcuts and the **64-product** fictional catalogue. Search, filter, sort and change product colours.
2. Open a product, try its quick view, save it to the wishlist, or explore **Virtual try-on**. Camera permission is optional and begins only after **Start Camera**.
3. Choose **Customize lenses**. Review sample package, material, index and coating costs. Use fictional prescription examples or the provide-later path.
4. Open the bag and continue to **Demo checkout**. Choose a fixed fictional persona and sample delivery option.
5. Apply **DEMO10** or **WELCOME500**, acknowledge the simulation and click **Simulate Payment**. No card or real address fields are present.
6. View the animated confirmation, demo order summary, history and tracking timeline. Advance the simulated status.
7. Explore **Demo admin dashboard**. Edit price, name, availability or publication status; create a product from an existing photographic style; archive or restore products; manage simulated order stages.
8. Use **Reset Demo Data** in the footer to restore the original catalogue and sample orders, clearing the cart, wishlist, persona and local edits.

## Features

| Area | Implemented experience |
| --- | --- |
| Brand | Original VÉLORA homepage, navy/white/lavender/peach palette, premium local photography, responsive navigation and footer |
| Catalogue | 64 base products, seven categories, offers, breadcrumbs, collapsible filters, mobile filter dialog, sorting, active chips, load more, skeletons and empty states |
| Products | Galleries, detail-crop zoom, colours, specifications, stock controls, wishlist, quick view and related frames |
| Lenses | Six-step configuration, compatibility rules, dynamic INR breakdown, temporary prescription validation/review, sticky summary and cart editing |
| Shopping | Persistent wishlist, cart quantities, independent lens configurations, immutable simulated order snapshots and price recalculation |
| Coupons | DEMO10: 10% off subtotals of ₹1,000+, capped at ₹1,000. WELCOME500: ₹500 off subtotals of ₹2,500+. One code at a time |
| Checkout | Fixed fictional details, standard/express sample delivery, acknowledgement, Simulate Payment and guarded duplicate submission |
| Account | Credential-free login/signup persona selection, profile, sign out and order history; not real authentication |
| Tracking | Fictional IDs and four-stage timelines controlled by the visitor or demo admin; no courier connection |
| Admin | Sample revenue, orders, customers, inventory, bestselling products, accessible sales chart/table, product CRUD-style management and order stages |
| Support | About, contact-request preview, searchable FAQ, schematic demo studio locator, privacy and demo terms |
| UI | Native accessible modals, keyboard focus management, status messages, shopping toasts, subtle route transitions and reduced-motion support |

## Routes

| Pages | Routes |
| --- | --- |
| Homepage | `/` |
| Categories | `/eyeglasses`, `/sunglasses`, `/computer-glasses`, `/contact-lenses`, `/sports-eyewear`, `/kids-eyewear`, `/accessories` |
| Discovery | `/offers`, `/search?q=round`, `/search?new=1` |
| Products & lenses | `/products/[slug]`, `/customize/[slug]` |
| Local camera studio | `/virtual-try-on?product=the-muse&colour=Gold` |
| Saved shopping | `/wishlist`, `/cart`, `/checkout` |
| Account | `/login`, `/signup`, `/profile`, `/orders` |
| Simulated orders | `/order-confirmation?order=DEMO-SAMPLE-001`, `/order-tracking?order=DEMO-SAMPLE-001` |
| Brand & support | `/about`, `/contact`, `/faq`, `/store-locator`, `/privacy`, `/terms` |
| Demo console | `/admin` |

Products created in the admin are available through their browser-local product URLs and, for frame templates, the lens and try-on interfaces. Their URLs cannot recreate browser-local data on someone else’s device. Product names in static metadata are based on the original catalogue; local admin edits are reflected in the rendered interface.

## Data and privacy

The app uses three localStorage keys:

- `velora-cart`: version-3 cart items with product IDs, colours, quantities and allowlisted non-sensitive lens options. Older cart formats migrate automatically.
- `velora-wishlist`: product IDs.
- `velora-demo`: fictional persona ID, inventory overrides, up to 20 additional sample products and up to 50 simulated order records.

Persisted data is reconstructed from allowed fields, and prices are recalculated from the catalogue and lens tables. Demo state remains local to the browser. The admin is intentionally public and is **not** a secure administrative system. If localStorage is unavailable, interactions continue in memory for the current visit.

Checkout and account pages do not collect real credentials, addresses, card details or prescriptions. Contact requests use a fixed-topic preview and send nothing. The sample email domains use `.invalid`, addresses are fictional, and the store map is schematic with no geolocation.

Prescription entries live only in temporary customizer memory. They are never included in cart or order data, URLs, localStorage, sessionStorage or network requests. Values clear on saving, leaving, changing entry method/mode, page hiding and reload. The disabled upload control clearly states that secure document storage is unavailable. Format validation does not generate prescriptions, recommend corrections or determine suitability. Qualified professional verification would be required before any real fulfillment.

## Virtual try-on

The existing functional MediaPipe implementation is preserved. It tracks eye/iris and nose-bridge landmarks, scales and rotates transparent PNG overlays, smooths pose, hides overlays when a usable face is absent and supports product/colour switching and reset alignment.

- Camera access begins only after **Start Camera**, on HTTPS or localhost.
- The video and overlay are mirrored. Processing is local; there is no recording, face upload, landmark storage or identity matching.
- Stop, closing, navigation, page hiding, disconnection and initialization failures release tracks and the detector. Cancelled permission requests also dispose of late streams.
- Unsupported/denied camera or tracking failures retain a labelled product-only preview.
- The renderer uses **flat 2D style illustrations**, not true 3D AR or exact replicas of the product photographs. A lazy GLB/GLTF adapter is ready for genuine, calibrated assets; none are included.
- MediaPipe is pinned to **0.10.21**. The initially installed 1.4 runtime emitted usage telemetry on close; the pinned bundle has no such sender. Model/WASM assets are served locally, and a same-origin connection policy adds protection.
- Inference runs synchronously on the main thread, throttled to 15 FPS with a 640×480 ideal input. Real-device latency and thermal performance still require manual testing.

Virtual previews never guarantee physical fit, prescription suitability or optical performance. See [asset credits](docs/ASSETS.md) and [tracking assets](public/try-on/ASSETS.md).

## Testing

```bash
npm run lint
npm run typecheck
npm run build
npm run test:e2e -- --workers=4
```

The browser suite uses installed Google Chrome and starts or reuses a production server on port **3005**. Build first; restart a reused server after rebuilding. Install Chrome through your normal OS installation if it is absent.

Tests cover search, filters, sorting, colour selection, lens compatibility/pricing, prescription memory isolation, cart/wishlist, migration and recovery, coupon arithmetic, fictional checkout, confirmation/tracking, account personas, admin product creation/editing, reset, responsive overflow and image loading. A route audit visits every main page, all base product pages and all frame-customization pages, checking headings, images and runtime errors. MediaPipe tests use an actual detector and an intercepted official portrait-fixture canvas stream, not fabricated landmarks.

Screenshot helpers (production server on port 3005):

```bash
node scripts/preview-demo.mjs
node scripts/preview-tryon.mjs
node scripts/preview-lenses.mjs
node catalogue-preview.mjs
```

Manual verification remains for physical webcam permission recovery, real faces/lighting/rotation and tracking latency, iOS/Android browser behavior, thermal/battery performance, assistive-technology announcements and physical-device numeric keyboards. Test any future GLB/GLTF product assets separately.

## Deploy to Vercel

1. Push this project, including `public/try-on`, `package-lock.json` and the source files, to a Git repository. Do not commit `node_modules` or `.next`.
2. Import the repository in Vercel. Select the directory containing this `package.json` as the project root.
3. Use the **Next.js** framework preset. The included `vercel.json` sets `npm ci` and `npm run build`; leave the output directory at the **Next.js default**.
4. Select a supported Node.js version satisfying `>=20.9.0`. Add **no environment variables**, databases, auth services or payment integrations.
5. Deploy, then test camera permissions over the generated HTTPS URL and run the presentation walkthrough.

Vercel’s framework detection and standard Next.js deployment are documented in [Next.js on Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs) and [project linking](https://vercel.com/docs/cli/project-linking). The project has been validated with a local production build; this task does not publish a deployment.

## Implementation map

- `src/data/products.ts`: canonical 64-product fictional catalogue and route helpers.
- `src/data/lenses.ts`: lens packages, demo compatibility and pricing.
- `src/data/demo.ts`: fictional personas, coupons, stores, FAQs and analytics.
- `src/context/DemoContext.tsx`: local inventory edits, persona and simulated orders.
- `src/context/ShopContext.tsx`: shared cart/wishlist, migrations and lens configurations.
- `src/components/demo`: account, checkout, confirmation/tracking, support, locator, admin and reset UI.
- `src/components/lenses` and `src/lib/prescription.ts`: lens workflow and temporary prescription validation.
- `src/components/try-on` and `src/lib/try-on`: real local tracking, PNG renderer and optional model adapter.
- `src/app/(shop)`: shared shell, routes, transitions, loading and not-found pages.

## Demo limitations

This is a frontend presentation, not an operational shop. There are no real purchases, receipts, tax invoices, shipments, customer-service messages, professional prescription checks or protected accounts. Sample analytics are illustrative, not measured business results. Product photography and specifications may differ. Local state can be edited in browser tools and is not suitable for actual commerce or sensitive information.
