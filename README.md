# MEHMOZ Homemade Food & Takeaway — Ordering Website, PWA & Admin

Official web ordering platform, installable Progressive Web App (PWA), REST API, and Admin Dashboard for **MEHMOZ** (`130-F1, LDA Avenue One, Lahore, Pakistan`).

## Key Features
- **Brand-Faithful Design & Favicon**: Built directly around `public/assets/mehmoz-logo.png` (monochrome ink-black & warm cream paper palette, bold display typography paired with clean geometric sans-serif and Urdu RTL typography) plus multi-size favicons (`favicon.ico`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`).
- **Customer Ordering & 30-Minute Delivery Target**:
  - Menu search, category filters, portion/variant selection, pre-order badges, and availability states.
  - Persistent cart drawer with quantity controls and delivery fee/minimum order awareness.
  - Checkout supporting **Delivery (~30 min estimated delivery & prep)** and **Takeaway / Pickup**.
  - Orders start in `pending` status until confirmed by MEHMOZ, with an instant **Confirm & Send on WhatsApp** button (`https://wa.me/923016128725`) and live status tracking page (`/order/[id]`).
- **Bilingual English & Urdu (`RTL`)**: Seamless header toggle switching layout direction (`ltr` / `rtl`) and UI copy.
- **Installable PWA & Native-App-Ready API**: `manifest.webmanifest`, service worker (`/sw.js`), and clean REST endpoints (`/api/storefront`, `/api/menu`, `/api/orders`, `/api/admin/*`) ready to power a future native mobile app.
- **Admin Dashboard (`/admin`)**:
  - Password-protected login (HMAC-SHA256 signed HTTP-only cookie + Bearer token support).
  - **Orders Console**: Filter, search, update order statuses, record internal notes, and export orders to CSV.
  - **Menu & Quick Price Editor**: Add/edit/delete dishes, toggle availability, edit prices inline, and bulk save price changes.
  - **CSV Catalogue Upload & Export**: Drag/drop or paste CSV matching `public/templates/menu_items_template.csv` with live validation preview before publishing.
  - **Business & Delivery Settings**: Update delivery areas, delivery fee policy, minimum order, estimated delivery minutes (default `30`), opening hours, and contact links.

## Local Setup

1. Copy `.env.example` to `.env.local` and set strong credentials:
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local` and set `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET`.
2. Install dependencies & run locally:
   ```bash
   npm install
   npm run dev
   ```
3. Run tests & production build check:
   ```bash
   npm test
   npm run typecheck
   npm run build
   ```

## Deploying Live on Vercel

1. Push this directory (`mehmoz-app`) to a Git repository (GitHub/GitLab/Bitbucket) or deploy via Vercel CLI (`vercel`).
2. In **Vercel Project Settings -> Environment Variables**, configure:
   - `ADMIN_PASSWORD` — strong admin password
   - `ADMIN_SESSION_SECRET` — random 32+ character string
   - **Persistent Storage (Recommended for Production)**: attach either:
     - **PostgreSQL** (`DATABASE_URL` or `POSTGRES_URL` from Neon / Supabase / Vercel Postgres — tables auto-initialize on first request!), **OR**
     - **Upstash Redis / Vercel KV** (`KV_REST_API_URL` and `KV_REST_API_TOKEN`)
3. Deploy! Then visit `/admin` to upload your CSV menu (`menu_items_template.csv`) and confirm delivery areas, delivery fees, and opening hours.
