# KrishiHaat — Harvest Pre-Order Marketplace (Client)

## Project Name

**KrishiHaat** — a farm-to-home harvest pre-order platform for Bangladesh.

## Purpose

Small and mid-sized farmer cooperatives often lose a large share of their harvest value to middlemen. KrishiHaat removes those layers: verified operators publish upcoming harvest batches directly, **Users** pre-order the exact quantity they need in kilograms, and payments are protected through SSLCommerz with server-verified totals. Admins keep the marketplace trustworthy by managing crops, verifying operators and monitoring transactions.

The client is a Next.js 16 application (App Router, Tailwind CSS v4, Better Auth) that talks to a separate Express + MongoDB API in the sibling `../krishihaat-server` project.

## Live URL

- Local development: <https://krishihaat-woad.vercel.app>
- Local development: <http://localhost:3000>
- Production: _add your deployed Vercel URL here after deployment_

## Admin Credentials & Demo Accounts

Seed the local database with `node scripts/seed-demo.mjs` (see [Demo Data & Seeding](#demo-data--seeding)). The seeded accounts are:

| Role | Email | Password | Notes |
| --- | --- | --- | --- |
| Admin | `admin.mama@gmail.com` | `asdfasdfA12` | Promoted directly in MongoDB (`role: "admin"`); sign-up can never self-assign the admin role |
| Operator (verified) | `operator1@krishihaat.bd` | `Operator@1234` | Barind Mango Growers, Rajshahi |
| Operator (verified) | `operator2@krishihaat.bd` | `Operator@1234` | North Bengal Orchard Co-op, Chapainawabganj |
| Operator (pending) | `pending.operator@krishihaat.bd` | `Operator@1234` | Waiting for admin verification |
| User | `user.mama@gmail.com` | `User@1234` | Has seeded orders and payments |
| User | `buyer2@krishihaat.bd` | `User@1234` | Has seeded orders and payments |

Roles are `admin`, `operator` (needs admin verification before publishing batches) and `user` (pre-orders harvests). Change these demo passwords before deploying anywhere public.

## Key Features

### Public pages (Navbar + page + Footer)

- **Home (`/`)** — hero banner, live open batches, how-it-works steps, seasonal crops and trust/testimonials sections.
- **Harvest Batches (`/batches`)** — search, category/district/sort filters synced with the URL, debounced search, batch grid, pagination bar, empty and error states.
- **Batch Details (`/batches/[id]`)** — progress bar, operator/cooperative summary, harvest details and the pre-order form (User login required; redirects to SSLCommerz checkout).
- **About & How It Works (`/about`)** — mission, four-step flow, role explanations (User / Operator / Admin), trust points and an AI Assistant callout.
- **Login / Register (`/login`, `/register`)** — email/password plus Google/GitHub via Better Auth, inline field validation (password min 6 chars, uppercase and lowercase), conditional farm name for operators, safe `callbackUrl` redirects and SweetAlert2 toasts.
- **404 / Loading / Error** — custom farm-themed `not-found.jsx`, route loading skeletons and error boundaries.

### Role dashboards (sidebar + top bar shell)

- **User (`/dashboard/user`)** — overview stats, orders with status filters, payment history.
- **Operator (`/dashboard/operator`)** — overview stats with verification banner, add-batch form (blocked until admin-verified), my-batches list with edit/delete/status controls, per-batch user orders and status updates.
- **Admin (`/dashboard/admin`)** — overview stats and revenue chart, crop catalogue CRUD with activate/deactivate and delete guards, user management with operator verify/unverify, all batches and transactions tables.
- **Profile (`/dashboard/profile`)** — edit name, photo, phone, district, address and farm name; syncs the Better Auth session so the navbar/topbar update immediately.
- **Order & checkout flow** — the batch detail **Confirm Order** button saves the order as `pending`/`unpaid` (`POST /api/orders`), then opens the checkout page `/payment/[orderId]`. From there the user either pays through SSLCommerz (`POST /api/orders/:id/pay`) or, when SSLCommerz credentials are not configured on the server, completes a clearly labelled local **Demo Payment** (`POST /api/orders/:id/demo-pay`). Unpaid orders can be resumed from **My Orders → Pay Now**.
- **Payments** — `/payment/success`, `/payment/fail` and `/payment/cancel` result pages look up the order by `tranId`; successful payments confirm the order and atomically deduct batch stock.

### UI & UX

- Sticky, responsive navbar with active-route highlighting and a mobile hamburger menu.
- Role-aware profile dropdown (name, User / Operator / Admin badge, dashboard link, profile, logout).
- Footer with logo/tagline, quick links, crop categories, contact info, dynamic copyright year and X / Facebook / YouTube links (new X logo).
- SweetAlert2 toasts for auth, logout, create/update/delete, status changes, payments and errors; confirmation dialogs before destructive actions.
- Shared components: `EmptyState`, `ConfirmModal`, `RoleBadge`, `StatusBadge`, `PaginationBar`, `HarvestAssistant`.
- Lint passes with 0 errors (`npm run lint`); `npm run build` prerenders all routes.

## AI Feature — Harvest Assistant

**What it does:** The Harvest Assistant is a chatbot that answers questions such as “I need 10 kg of good mango in Dhaka this month” and recommends matching **open harvest batches from the live KrishiHaat database**.

- **Placement:** reachable from the navbar (**AI Assistant → `/batches?ai=1`**, which auto-opens the assistant) and from the floating **Ask Harvest AI** button on the batches page.
- **Server-side only:** the browser calls `POST /api/ai/assistant` on the Express server; the Gemini API key (`GEMINI_API_KEY`) lives only in the server `.env`. The server route lives in the `../krishihaat-server` project and uses the Google Gemini API (`gemini-2.5-flash` by default).
- **System instruction:** the model is instructed to act as the KrishiHaat Harvest Assistant, recommend only from the provided open batches, stay on topic about Bangladeshi farm-produce pre-orders and keep answers concise.
- **Real data:** the server sends up to 12 open batches (title, crop name, district, price per kg, available kg, farm name) as context with every prompt.
- **Who can use it:** signed-in **User** accounts (server `verifyUser` + client gate). Operators and admins see a friendly notice instead.
- **UI states:** sample prompts, chat history, loading indicator while Gemini is thinking, and friendly messages for errors — including `429` free-tier limit reached and `503` AI service not configured.
- **Configuration:** add `GEMINI_API_KEY=...` (and optionally `GEMINI_MODEL`) to `../krishihaat-server/.env` for full Gemini replies. Without a key, the server falls back to a keyword-matched recommendation built from the live open batches (no external API call), so the assistant still responds locally. The UI also handles a `503` from the server with a friendly message.

## Tech Stack & npm Packages

**Client (`package.json`)**

- `next` 16.5.3 (App Router, Turbopack, Cache Components, React Compiler) and `react` / `react-dom` 19.3.1
- `tailwindcss` 4.3.3 with `@tailwindcss/turbopack` (Tailwind v4, no config file)
- `better-auth` + `@better-auth/mongo-adapter` — email/password, Google/GitHub OAuth, JWT plugin and sessions
- `mongodb` — Better Auth database adapter
- `lucide-react` — icons
- `framer-motion` — home page animations
- `sweetalert2` — toasts and confirmation dialogs (legacy `sweetalert` is also installed but unused)
- Dev: `eslint`, `eslint-config-next`, `babel-plugin-react-compiler`

**Server (`../krishihaat-server/package.json`)**

- `express`, `mongodb`, `dotenv`, `cors`, `jose` (JWT/JWKS verification), Google Gemini REST API via `fetch`

## Environment Variables

**Client (`.env.local`, with `.env` as a fallback — both are git-ignored)**

```env
BETTER_AUTH_SECRET=...
BETTER_AUTH_URL=http://localhost:3000        # URL of THIS Next.js app (Better Auth host), not the Express API
BETTER_AUTH_TRUSTED_ORIGINS=...              # optional comma-separated extra frontend origins (e.g. deployed/preview URLs)
BETTER_AUTH_DB_URL=mongodb://...
BETTER_AUTH_GOOGLE_CLIENT_ID=...
BETTER_AUTH_GOOGLE_CLIENT_SECRET=...
BETTER_AUTH_GITHUB_CLIENT_ID=...
BETTER_AUTH_GITHUB_CLIENT_SECRET=...
NEXT_PUBLIC_API_URL=https://krishihaat-server-azure.vercel.app   # optional; defaults to the deployed Express API
NEXT_PUBLIC_IMGBB_API_KEY=...               # optional; enables profile photo uploads at registration
RESEND_API_KEY=...                          # optional; sends password-reset emails via Resend
EMAIL_FROM=KrishiHaat <onboarding@resend.dev>  # optional; sender for reset emails
```

**Password reset in local development:** without `RESEND_API_KEY`, Better Auth still generates the one-time reset link, logs it to the Next.js server console, and the Forgot Password page shows an **Open Reset Link** shortcut (served by `/api/dev/reset-link`, which is disabled in production and whenever `RESEND_API_KEY` is set). Add `RESEND_API_KEY` (and optionally `EMAIL_FROM`) to send real emails. Reset links expire after 1 hour, are single-use, and revoke existing sessions after a successful reset.

**Server (`../krishihaat-server/.env`)**

```env
PORT=5000
BETTER_AUTH_DB_URL=mongodb://...
BETTER_AUTH_SECRET=...
BETTER_AUTH_URL=http://localhost:3000     # must match the client origin; used for JWKS + token iss/aud verification
BETTER_AUTH_JWKS_URL=...                  # optional explicit JWKS URL (defaults to <BETTER_AUTH_URL>/api/auth/jwks)
JWT_SECRET=...                 # optional HS256 fallback only when no JWKS URL is configured
GEMINI_API_KEY=...             # required for the Harvest Assistant
GEMINI_MODEL=gemini-2.5-flash  # optional
SERVER_URL=http://localhost:5000          # optional; SSLCommerz callback base
CLIENT_URL=http://localhost:3000          # optional; redirect base after payment (also auto-allowed by CORS)
CORS_ORIGINS=http://localhost:3000        # optional comma-separated allowed browser origins (CLIENT_URL is always added)
SSLCOMMERZ_STORE_ID=...                   # omit to enable local Demo Payment on /payment/[orderId]
SSLCOMMERZ_STORE_PASS=...
SSLCOMMERZ_SANDBOX=true                   # true = sandbox gateway, false = live
```

Never expose `GEMINI_API_KEY` or other server secrets to the client.

**Origin / deployment note:** `BETTER_AUTH_URL` is the public origin of the **Next.js client** where Better Auth lives — do not set it to the Express API URL or sign-up/login fails with `Invalid origin`. In local development, `http://localhost:3000` and `http://127.0.0.1:3000` are always trusted automatically; add any deployed/preview frontend origins to `BETTER_AUTH_TRUSTED_ORIGINS` if they differ from `BETTER_AUTH_URL`.

**Deploying to Vercel:**
- `.env` / `.env.local` are git-ignored and are **not uploaded** with deployments. Set environment variables in each Vercel project (Production and Preview) and redeploy — changing env vars does not update an existing deployment.
- Client project: `BETTER_AUTH_SECRET`, `BETTER_AUTH_DB_URL` (same MongoDB database as the server), `BETTER_AUTH_URL=https://<client-domain>`, `NEXT_PUBLIC_API_URL=https://<express-api-domain>`, plus OAuth IDs/secrets. Google redirect URI: `https://<client-domain>/api/auth/callback/google`.
- Server project: `BETTER_AUTH_URL=https://<client-domain>` (must match the client origin so JWKS and token `iss`/`aud` verification align), `BETTER_AUTH_DB_URL`, `CLIENT_URL=https://<client-domain>`, `CORS_ORIGINS=https://<client-domain>,http://localhost:3000` (add other frontend origins comma-separated), and `SERVER_URL=https://<express-api-domain>`. The server accepts token `iss`/`aud` values from its auth base, CORS origins and `BETTER_AUTH_TRUSTED_ORIGINS`; because local and deployed Better Auth instances share the same JWKS key, local dev at `http://localhost:3000` can call the deployed API when `http://localhost:3000` is in `CORS_ORIGINS`.
- Code fallback: on Vercel, if `BETTER_AUTH_URL` is missing or still points at `localhost`, Better Auth derives `baseURL` from Vercel's `VERCEL_PROJECT_PRODUCTION_URL`/`VERCEL_URL` and trusts those origins automatically; the server falls back to `CLIENT_URL`/`BETTER_AUTH_URL` and always appends it to CORS origins. Local dev keeps `http://localhost:3000` and `http://127.0.0.1:3000`.

## Getting Started

1. Start MongoDB and configure `../krishihaat-server/.env` and this project's `.env.local`.
2. Seed demo crops, users, batches, orders and payments (safe to re-run):

   ```bash
   node scripts/seed-demo.mjs
   ```

3. Start the API server:

   ```bash
   cd ../krishihaat-server
   node index.js
   ```

4. Start the client:

   ```bash
   npm install
   npm run dev
   ```

5. Open <http://localhost:3000> and sign in with one of the demo accounts above.

### Demo Data & Seeding

`scripts/seed-demo.mjs` reads `BETTER_AUTH_DB_URL` from `.env.local` (or `.env`) and seeds the shared `krishihaatDB` database:

- 12 crops covering all six categories: Fruit, Vegetable, Rice & Grain, Fish, Honey & Dairy and Spice.
- 7 accounts: 1 admin, 3 verified operators, 1 pending operator and 2 users.
- 12 harvest batches linked to crops: open batches (some partially sold), a sold-out batch, a dispatched batch and a delivered batch.
- 12 orders and 12 payment records: 10 VALID paid orders (for revenue charts, order history and payment history), plus 1 FAILED and 1 CANCELLED attempt.

### Useful scripts

```bash
npm run dev                # Next.js 16 dev server on :3000
npm run build              # production build (all routes prerender)
npm start                  # serve the production build
npm run lint               # eslint (flat config)
node scripts/seed-demo.mjs # seed/refresh demo data in MongoDB
```

## Route Map

| Route | Access |
| --- | --- |
| `/`, `/batches`, `/batches/[id]`, `/about` | Public |
| `/login`, `/register`, `/forgot-password`, `/reset-password` | Public (logged-in users go to their dashboard) |
| `/payment/[orderId]`, `/payment/success`, `/payment/fail`, `/payment/cancel` | Signed-in User (order owner) |
| `/dashboard/user`, `/dashboard/user/orders`, `/dashboard/user/payments` | User |
| `/dashboard/operator`, `/dashboard/operator/add-batch`, `/dashboard/operator/my-batches`, `/dashboard/operator/my-batches/[id]` | Operator |
| `/dashboard/admin`, `/dashboard/admin/crops`, `/dashboard/admin/users`, `/dashboard/admin/batches`, `/dashboard/admin/transactions` | Admin |
| `/dashboard/profile` | Any signed-in role |
