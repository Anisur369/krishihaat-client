# KrishiHaat Client — Agent Notes

## Commands & verification
- `npm run dev` — Next.js 16 dev server (Turbopack) on `:3000`.
- `npm run build`, `npm start`. `npm run build` now succeeds and prerenders all routes including `/about` and `/payment/[orderId]` (30/30 pages).
- `npm run lint` — runs `eslint` directly (flat config `eslint.config.mjs`; Next 16 removed `next lint`). No test framework and no typecheck script; this is a JS-only project (no TypeScript).
- Lint has **0 errors**; remaining output is `<img>` warnings (`@next/next/no-img-element`) only.
- `README.md` is now the project README (purpose, live URL placeholder, admin credentials/demo accounts, features, packages, env vars, route map, seeding); keep it updated.

## Separate backend (`../krishihaat-server`)
- The API is a sibling Express app in `../krishihaat-server` (`node index.js`; no dev script), default `http://localhost:5000`, sharing the MongoDB database `krishihaatDB` with Better Auth. Batch pages are non-functional without it.
- Client API base is `NEXT_PUBLIC_API_URL`, falling back to `http://localhost:5000` (`src/lib/api.js`); the var is absent from `.env.local`/`.env`, which only have `BETTER_AUTH_*` vars. `GET /api/batches` returns `{ batches, total, page, totalPages }`. Operator/admin/order/AI/profile routes require `Authorization: Bearer <token>`; client code gets a token from Better Auth's `GET /api/auth/token` (`src/lib/client-auth.js` -> `getAccessToken`, `apiRequest`, `ROLE_DASHBOARD`, `roleDashboardPath`, `normalizeRole`). Failed `apiRequest` calls throw an `Error` carrying the HTTP `status` (used for AI 401/403/429/503 handling).
- Backend auth (`../krishihaat-server/index.js`): `verifyToken` requires `Authorization: Bearer <jwt>` and verifies the EdDSA token against Better Auth's JWKS (`BETTER_AUTH_JWKS_URL` or `<BETTER_AUTH_URL>/api/auth/jwks`; optional HS256 `JWT_SECRET` fallback). It never trusts `x-user-email` or unsigned tokens. `verifyUser`/`verifyOperator`/`verifyAdmin` load the DB role by `req.user.email` (403 on role mismatch), `requireVerifiedOperator` gates `POST /api/batches`, and every user/operator query filters by `req.user.email` from the token (never body/query email). Public: `GET /api/crops`, `/api/batches`, `/api/batches/:id` (plus SSLCommerz callbacks). Ownership and role matrix verified end to end (401/403/404 cases).
- Demo data: `scripts/seed-demo.mjs` (run `node scripts/seed-demo.mjs`; reads `.env.local` or `.env`; idempotent) seeds 12 crops, 7 users (admin `admin.mama@gmail.com` / `Admin@1234`, verified operators `operator1@krishihaat.bd` & `operator2@krishihaat.bd` / `Operator@1234`, pending operator, users `user.mama@gmail.com` & `buyer2@krishihaat.bd` / `User@1234`), 12 batches linked via `cropId`, and 12 orders/payments (10 VALID, 1 FAILED, 1 CANCELLED).
- Payment endpoints in `../krishihaat-server/index.js`: `POST /api/orders` (save order only), `GET /api/orders/:id`, `POST /api/orders/:id/pay` (SSLCommerz session; 503 `gateway_not_configured` when `SSLCOMMERZ_STORE_ID`/`SSLCOMMERZ_STORE_PASS` are missing), `POST /api/orders/:id/demo-pay` (only when SSLCommerz is not configured), plus existing `POST /api/payment/success|fail|cancel` callbacks. Client env: `BETTER_AUTH_*`, optional `NEXT_PUBLIC_API_URL`; `.env.local` mirrors `.env`.
- Better Auth lives at `src/app/api/auth/[...all]/route.js`, configured in `src/lib/auth.js` (MongoDB adapter, email/password + Google/GitHub, `jwt()` plugin, `session.cookieCache`, `minPasswordLength: 6`) and `src/lib/auth-client.js`.
- Security: `src/lib/auth.js` declares user `additionalFields` (`role`, `phone`, `district`, `address`, `farmName`, `isVerified: input:false`) and `databaseHooks` that force role input to `operator`/`user` (default `user`), force `isVerified: false` on create, and strip `role`/`isVerified` on update. Admin accounts are promoted directly in the DB, not via sign-up. The legacy `/api/auth/jwt` token sync and `equiprent_access_token` flow were removed.

## Roles & route map
- Real roles: `user` (shown as **User** in UI; UI copy no longer says "Buyer"), `operator`, `admin`; operators must be admin-approved (`isVerified`) before creating batches. Dashboards: `/dashboard/user`, `/dashboard/operator`, `/dashboard/admin`. Backend order/payment field names `buyerName`/`buyerPhone`/`buyerEmail` are unchanged.
- Auth routes are `/login`, `/register`, `/forgot-password` and `/reset-password` (group `(auth)`), branded `KrishiHaat` (emerald/slate). Register offers only User/Operator, requires name/email/phone/district/password (min 6 chars, uppercase + lowercase) and a conditional required Farm/Group Name for operators, shows inline field errors, passes `phone`/`district`/`farmName` to `signUp.email`, and toasts on success. Login preserves any safe internal `callbackUrl` (falls back to `/dashboard`), links to Forgot Password, and toasts success/errors. Forgot/reset password use SweetAlert2 toasts, English copy and the same password rules; reset checks Better Auth's returned `error` before showing success. Both login/register redirect already-authenticated users to `/dashboard`.
- `/dashboard` (`dashboard/page.jsx`) redirects to the role dashboard (or `/login`). `/dashboard/payments` redirects role-aware: user -> `/dashboard/user/payments`, admin -> `/dashboard/admin/transactions`, operator -> `/dashboard/operator`.

## Dashboards
- Shell: `src/app/dashboard/layout.jsx` is a client guard that always renders `{children}` (required by Next 16 `cacheComponents` instant navigation), wraps them in `DashboardAccessContext.Provider value={{ allowed }}`, and shows a blurred overlay while pending/logged out/mismatched role; it redirects logged-out users to `/login?callbackUrl=...` and wrong-role users to their own dashboard. `src/hooks/useDashboardAccess.js` exposes the context; `src/hooks/useDashboardData.js` (`GET` via `apiRequest`, returns `data, loading, error, refresh, setData, setError`) skips fetching until `allowed` is true.
- Shared UI/data: `src/components/dashboard/Sidebar.jsx`, `Topbar.jsx` (includes sign-out), `StatCard.jsx`, `RevenueChart.jsx`, `Badges.jsx`, `OperatorBatchOrders.jsx`; `src/lib/dashboard.js` has `formatBdt`/`formatDate`/`formatNumber`/`humanizeStatus` and status style maps. `useAuth.js` wraps `useSession` and normalizes role.
- User (`/dashboard/user`): overview stats (`GET /api/user/stats`) + link cards; `/orders` status filters + tables/mobile cards; `/payments` totals + payment history (`GET /api/payments/my`).
- Operator (`/dashboard/operator`): overview (`GET /api/operator/stats`) with unverified-account banner and locked Add Batch card; `/add-batch` validated form (crops, districts, future harvest date, profile fields) blocked when unverified; `/my-batches` list/edit modal/delete/status confirmations + user order link; `/my-batches/[id]` batch summary + user orders (`GET /api/batches/:id/orders`) with status update actions.
- Admin (`/dashboard/admin`): overview (`GET /api/admin/stats`) + revenue chart + pending-operator hint; `/crops` full CRUD modal + activate/deactivate + delete guard via SweetAlert2; `/users` role filters + verify/unverify operators; `/batches` read-only status-filtered table; `/transactions` totals + status-filtered table.
- Profile (`/dashboard/profile`): loads `GET /api/profile`, saves via `PATCH /api/profile` then Better Auth `updateUser({ name, image })` so Navbar/Topbar session updates immediately; edits name/photo/phone/district/address/farmName, read-only email/role/verification. Uses `Swal.fire` (sweetalert2, not legacy `sweetalert`).

## Codebase state & conventions
- Shared components/helpers (all implemented): `src/components/shared/{EmptyState,ConfirmModal,RoleBadge,StatusBadge,BatchImage,NavbarSlot}.jsx`, `src/components/batches/PaginationBar.jsx`, `src/components/ai/HarvestAssistant.jsx`, `src/hooks/useDebounce.js`, `src/lib/validators.js`. `dashboard/Badges.jsx` now wraps `shared/StatusBadge` and re-exports `shared/RoleBadge`; `EmptyState` is used in `BatchesContent.jsx` and `OperatorBatchOrders.jsx`; `PaginationBar` is used by `BatchesContent.jsx`; `BatchFilters.jsx` uses `useDebounce`. `BatchImage` is a client `<img>` wrapper that swaps failed external URLs to local `/images/crop-*.svg` category fallbacks (also checks already-failed images on mount, since SSR errors can occur before hydration). Public/auth/payment layouts use `NavbarSlot` (`Navbar` inside `<Suspense>`); dashboard uses its own Sidebar/Topbar shell. Local fallback art lives in `public/images/*.svg`.
- Public/auth layout: root `src/app/layout.js` renders only `<main className="flex-1">{children}</main>` (+ metadata); `src/app/(public)/layout.js`, `src/app/(auth)/layout.js` and `src/app/payment/layout.js` mount `NavbarSlot` + `<Footer />`; root `not-found.jsx` also mounts `NavbarSlot` + `<Footer />`. Home moved to `src/app/(public)/page.js` (same `/` route) and fetches `/api/batches?status=open&limit=20` + `/api/crops` server-side in `<Suspense>` wrappers, so the home open-batches grid (6 latest open with `availableKg > 0`) and seasonal crops are live. `/about` is a full public About/How-it-works page (roles, steps, AI callout, CTAs).
- AI Harvest Assistant (Gemini via server): `HarvestAssistant.jsx` is a client modal + floating launcher mounted in `Batches.jsx` (Suspense-wrapped). Navbar "AI Assistant" links to `/batches?ai=1`, which auto-opens the modal and strips `ai` from the URL on close. It calls `POST /api/ai/assistant` with `{ prompt }` through `apiRequest`, uses live open-batch context server-side, and only allows role `user` (client gate + server `verifyUser`). Loading state, sample prompts and friendly 401/403/429/503 errors. `../krishihaat-server/.env` currently has **no** `GEMINI_API_KEY`, so the endpoint falls back to a keyword-matched recommendation from live open batches (`fallback: true`); add the key there for full Gemini replies.
- The batches flow is implemented end to end: listing (`/batches`) in `(public)/batches/page.jsx` (Server Component — do NOT add `"use client"` here or `BatchesContent` becomes an async Client Component and errors) → `Batches.jsx` → `BatchesContent.jsx` (await `searchParams`, error/empty/grid/pagination) + `fetchBatches.jsx` + `BatchCard.jsx` + `BatchFilters.jsx` + `BatchesHeader.jsx`; detail (`/batches/[id]`) fetches `GET /api/batches/:id` and renders progress bar, operator summary, and `PreOrderForm.jsx` (calls `POST /api/orders`, then redirects to SSLCommerz `GatewayPageURL`).
- Order/payment flow: `PreOrderForm` (button label **Confirm Order**) posts to `POST /api/orders`, which only validates and saves the order as `pending`/`unpaid` (no gateway call), then routes to the checkout page `/payment/[orderId]` (`src/components/payment/PaymentCheckout.jsx`). Checkout loads `GET /api/orders/:id` (owner only, returns `gatewayConfigured`); if SSLCommerz store credentials exist it calls `POST /api/orders/:id/pay` (new `tranId`, returns `GatewayPageURL`) and redirects, otherwise it offers a clearly labelled local Demo Payment via `POST /api/orders/:id/demo-pay` (disabled when SSLCommerz is configured) that records a VALID payment and confirms the order atomically. Unpaid orders show **Pay Now** links in `/dashboard/user/orders` (which also has a Pending filter). `../krishihaat-server/.env` has no `SSLCOMMERZ_*` vars, so local checkout uses the Demo Payment path.
- Payment result pages `/payment/success`, `/payment/fail`, `/payment/cancel` are implemented in `components/payment/PaymentSuccess.jsx` / `PaymentFailure.jsx`; they read `tranId` from the query, look up the order via `GET /api/orders/my`, and show success/failure SweetAlert2 toasts. Operator batch/order image thumbnails, admin batch/crop tables, user order thumbs and the checkout summary all use `BatchImage` fallbacks. Image URL inputs in admin crops / operator batch forms are `type="text"` so relative `/images/*.svg` paths remain valid when editing seeded data; admin crop category suggestions match the canonical marketplace categories (`Fruit`, `Vegetable`, `Rice & Grain`, `Fish`, `Honey & Dairy`, `Spice`).
- Route-level `loading.jsx`/`error.jsx` exist for `/batches` and `/batches/[id]`, plus a root `src/app/error.jsx`; root `src/app/loading.jsx` and `src/app/not-found.jsx` are implemented.
- `PreOrderForm.jsx` relies on `batch.harvestPassed` computed server-side in the detail page fetch (avoid `Date.now()` during render, which trips `react-hooks/purity`).
- Imports use `@/*` → `src/*` (`jsconfig.json`). Server Components are the default; add `"use client"` for state/effects (`Navbar`, `BatchFilters`, auth pages, dashboards).
- Styling is Tailwind v4: `@import "tailwindcss"` in `src/app/globals.css`, CSS processed by `@tailwindcss/turbopack` via `next.config.mjs`; no `tailwind.config.*`. Icons: `lucide-react`; toasts/modals: `sweetalert2` (`Swal.fire`), not the also-installed legacy `sweetalert`. `framer-motion` is available. Plain `<img>` is the norm (triggers eslint warnings); `next/image` is not configured.
- `next.config.mjs` enables `cacheComponents`, `partialPrefetching`, and `reactCompiler`. With `cacheComponents`, async data reads in Server Components must be wrapped in `<Suspense>`, and `searchParams`/`params` Promises must be passed into the Suspense child and awaited there (see `(public)/batches/page.jsx` → `BatchesContent.jsx`). `src/app/layout.js` only renders `<main className="flex-1">{children}</main>`; public/auth/payment layouts mount `NavbarSlot`, which wraps `<Navbar />` in `<Suspense>` with a header fallback because Navbar calls `usePathname()`/`useSession()` (otherwise `/batches/[id]` logs the `usePathname() ... outside <Suspense>` blocking-prerender error).
- Next 16 has breaking changes; consult `node_modules/next/dist/docs/` before using framework APIs not already demonstrated in this repo.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
