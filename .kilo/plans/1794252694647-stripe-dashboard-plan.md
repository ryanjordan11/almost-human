# Stripe Checkout top-ups (customer `/credits`) — presets + custom ($1 min)

## Goal

Enable signed-in customers to add USD credits from the dashboard via **hosted Stripe Checkout** (one-time payments), with credits granted **only after a verified Stripe webhook**. Keep existing quick-pick amounts `$10/$25/$50/$100` and add an **“Other amount”** field with a **$1.00 USD minimum**. Preserve the existing per-customer wallet model (`customer_accounts` / `account_transactions`, `charge_account`).

## Confirmed decisions

- **Product surface**: customer `/credits` dashboard only (not admin). Aligns with `roadmap.md:14` (“credit purchases via checkout”).
- **Checkout type**: Stripe **Checkout (hosted, one-time)**. No card data in-app; no Payment Element. (Recommended; lowest PCI/config surface.)
- **Amounts**: presets `$10, $25, $50, $100` **plus** custom amount input, **minimum $1.00 USD**. Both use the same session-creation + webhook-credit flow.
- **Currency/units**: USD. UI in dollars; Stripe `unit_amount`/`amount_total` in **integer cents**. Round custom input to whole cents for charging; validate `>= 100` cents.
- **Credit timing**: grant on verified webhook (source of truth). Do **not** credit from the client or the session-create response.
- **Idempotency**: required. Webhooks retry; a single payment must credit exactly once.

## Current codebase constraints (facts)

- Stack: TanStack Start (React 19), Lovable/Nitro config (`vite.config.ts`), Supabase JS. **No `stripe` dep** (`package.json`).
- Wallet: `customer_accounts.balance_usd`, `account_transactions(kind,amount_usd,balance_after,request_log_id,note,...)` (`drizzle/migrations/0002_roles_platform_catalog_accounts.sql`; `src/integrations/supabase/types.ts`).
- Gateway deducts via service-role RPC `charge_account` (`src/lib/gateway.server.ts:223-225`); pricing in `src/lib/billing.ts`.
- `admin_add_credits` requires `has_role(auth.uid(),'admin')` (`0002:61-74`, used in `src/routes/_app/admin.customers.tsx:38`) — **cannot** be called from a webhook context; webhook needs a service-role path.
- Deprecated per-key credit artifacts exist (`credit_transactions`/`add_key_credits`/`charge_key_credits`, `client_keys.billing_enabled/credit_balance` in `0001`/`0005`/types) — **do not reuse** for account wallet top-ups.
- Server patterns: `supabaseAdmin` in `src/integrations/supabase/client.server.ts` (needs `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`; warns route files should not top-level import). API routes in `src/routes/api/*` (e.g. `api/playground.ts` validates session token via `supabaseAdmin.auth.getUser` then calls shared logic). Admin routes verify role server-side (see `api/admin.aihubmix.ts` pattern / AGENTS).
- Customer UI: `src/routes/_app/credits.tsx` (buttons toast “Card payments are coming soon”), nav in `src/routes/_app.tsx:19`, balance display in `dashboard.tsx`. `origin.ts` exports `SITE_URL`/`API_BASE_URL` (displayed addresses centralized per AGENTS).
- `.env` has Supabase/Lovable vars; **no `STRIPE_*`**. Roadmap `roadmap.md:14` open.

## Affected boundaries / files (implementation targets)

- **Deps/env**: `package.json` (+ lockfile via package manager at implementation time) add `stripe`; `.env`/deployment secrets add `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PUBLISHABLE_KEY` only if ever needed (not for hosted Checkout) — treat as server secrets, never committed with real values; document required vars.
- **DB migration (new, sequential after `0010_*`)**: e.g. `drizzle/migrations/0011_stripe_topups.sql` (+ meta/journal as the repo’s migration workflow requires).
  - Add an idempotency reference for wallet credits, **recommended**: `account_transactions.stripe_payment_ref text` (or `stripe_session_id`/`stripe_payment_intent`) nullable, with a **partial unique index** where not null (e.g. `UNIQUE (stripe_payment_ref) WHERE stripe_payment_ref IS NOT NULL`) so retries of the same payment cannot double-credit. (Alternative: dedicated `stripe_processed_events` table keyed by `event.id`; acceptable but more surface — pick one and be consistent.)
  - Add a **service-role-only** RPC to credit a wallet atomically and idempotently, e.g. `credit_account_topup(_user_id uuid, _amount_usd numeric, _ref text, _note text default null) returns numeric`: `SECURITY DEFINER`, `SET search_path = public`; `REVOKE ALL ... FROM public, anon, authenticated; GRANT EXECUTE ... TO service_role`; insert transaction + update `customer_accounts` in one function; **no-op/return current balance** (or return a sentinel) if `_ref` already exists. Do **not** rely on `admin_add_credits` (admin-gated).
  - Ensure `customer_accounts` row exists/handled for the user (trigger in `0002` creates on auth user; function should error clearly if account missing).
- **Types**: regenerate `src/integrations/supabase/types.ts` to include the new column/RPC (repo has a generated-types pattern; follow existing generation flow at implementation time).
- **Server (Stripe, server-only)**: `src/lib/stripe.server.ts` (or similar) — construct Stripe client from `STRIPE_SECRET_KEY`, export helpers (amount validation: integer cents, `>= 100`; map dollars↔cents; build success/cancel URLs from `SITE_URL`).
- **Create Checkout Session**: `src/routes/api/billing/checkout.ts` (file-based route; follow existing `createFileRoute("/api/...")({ server: { handlers: { POST } } })` pattern).
  - Authenticate the caller via `Authorization: Bearer <supabase access token>` like `api/playground.ts` (`supabaseAdmin.auth.getUser`); require a signed-in user.
  - Accept a requested amount (USD dollars or cents — pick one contract, **recommend cents integer** or a dollars number normalized/validated server-side to integer cents). Validate: finite, **>= 100 cents ($1.00)**, reasonable max cap (recommend a sane upper bound, e.g. $500 or configurable, to limit mistakes/fraud exposure) — return 400 on invalid.
  - Create `stripe.checkout.sessions.create` (mode `payment`, currency `usd`, line item/`price_data` for the amount, `client_reference_id` and/or `metadata: { user_id, purpose: "topup" }`, `customer_email` optional from user, `success_url`/`cancel_url` to `${SITE_URL}/credits?checkout=success&session_id={CHECKOUT_SESSION_ID}` / `${SITE_URL}/credits?checkout=cancel`).
  - Return `{ url }` (redirect target). Do **not** credit here.
- **Webhook**: `src/routes/api/billing/webhook.ts` — **public, no session auth**, Stripe signature verified.
  - Must read the **raw request body** for `stripe.webhooks.constructEvent(payload, sig, STRIPE_WEBHOOK_SECRET)`. Verify TanStack Start/Nitro/Vite request handling preserves raw body; if the framework parses JSON first, use the framework-appropriate raw-body API — this is a critical implementation detail to confirm in code at implementation time.
  - Handle `checkout.session.completed` (and/or `payment_intent.succeeded` as appropriate for the Checkout mode chosen) where payment is confirmed/paid; ignore irrelevant events with 200.
  - Extract trusted `user_id` + amount (prefer Stripe’s `amount_total`/currency in cents, convert to USD) and a stable idempotency ref (e.g. `payment_intent` id or `session.id`/`event.id` — use one consistent key stored in the unique ref).
  - Credit via the new **service-role** RPC/idempotent insert using `supabaseAdmin`. On duplicate ref, treat as success (return 200) so Stripe stops retrying.
  - On verification failure return 400; on handler error return non-2xx only when Stripe should retry (and ensure operation is idempotent) — prefer: verify -> idempotent upsert/credit -> 200.
- **UI**: `src/routes/_app/credits.tsx`.
  - Keep `TOPUPS = [10,25,50,100]`; make them start checkout (call the session API with the user’s access token, redirect `window.location = url`). Add an “Other amount” number input + submit, client-side validate `>= $1` and numeric/step (e.g. 0.01 or whole dollars — **recommend allow cents, enforce min $1.00**), disable while pending, show errors via existing toast pattern.
  - Keep/adjust copy: remove “Card payments are coming soon” once live; reflect min $1.
  - Handle `?checkout=success|cancel` (and optional `session_id`) to show a toast/info and **invalidate/refetch** `["account", user.id]` and `["my-tx", user.id]` queries. Balance may lag the webhook briefly; show a neutral “processing” note on success rather than assuming instant credit.
  - Use session token for the checkout API call consistent with how the app attaches auth (check `useAuth`/Supabase session; follow existing authenticated server-call patterns).
- **Tests (pure rules, per AGENTS “billing/pricing… tested”)**: add/extend tests in `src/test/` for amount validation/cents conversion and the $1-min rule (pure helpers in `stripe.server.ts` or `billing.ts`). Do not attempt to integration-test Stripe/webhooks without the project’s existing test harness patterns; keep to unit-testable pure logic.
- **Docs/roadmap**: update `roadmap.md:14` to done when implemented; if displayed docs mention top-ups/credits, keep them consistent (`src/components/docs/*` as applicable).

## Data & control flow

1. User (signed-in) on `/credits` selects $10/$25/$50/$100 or enters custom (>= $1) → client calls `POST /api/billing/checkout` with bearer session token + amount.
2. Checkout route verifies session (`supabaseAdmin.auth.getUser`), validates amount, creates Stripe Checkout Session with `user_id`/ref metadata, returns hosted `url` → browser redirects to Stripe.
3. User pays → Stripe sends webhook to `/api/billing/webhook`.
4. Webhook verifies signature (raw body) → on paid `checkout.session.completed`, calls service-role idempotent credit RPC with `(user_id, amount_usd, stripe_ref, note)` → updates `customer_accounts` + inserts `account_transactions` once.
5. Stripe redirects user to `/credits?checkout=success&session_id=...`; UI refetches balance/transactions (webhook eventual consistency).

## Failure modes, edge cases, security

- **Raw-body/signature**: wrong body parsing = signature failure. Treat as a hard requirement; confirm runtime behavior.
- **Idempotency**: retries/duplicate events must not double-credit (unique ref + idempotent RPC/insert). Handle “already credited” as 200.
- **Metadata trust**: only trust `user_id`/amount from verified Stripe event/session objects (and cross-check currency USD, `payment_status`/amount > 0). Never credit from unverified payloads.
- **Amount abuse/validation**: enforce min $1 (100 cents) and a max cap server-side; ignore client tampering. Reject non-USD/unexpected states.
- **AuthZ**: checkout route requires authenticated user and credits that user’s own account (from verified session, not client-supplied user id). Webhook is unauthenticated but signature-gated + service-role only.
- **RLS/service role**: wallet writes go through service-role RPC/admin client only (consistent with `charge_account`); never expose service role to client.
- **Partial/out-of-order states**: async payment methods (if ever enabled) may delay completion — default Checkout card flow completes synchronously; keep handler tolerant and only credit on confirmed-paid state.
- **Deprecated tables**: do not write to `credit_transactions` (per-key, deprecated) for these top-ups.

## Rollout / migration

- Deploy DB migration adding ref column/index + `credit_account_topup` RPC; regenerate Supabase types.
- Configure Stripe secrets in the deployment environment (and local dev `.env` without committing real keys). Create webhook endpoint in Stripe pointing to the deployed `/api/billing/webhook` with the matching signing secret; select `checkout.session.completed` (and confirm event set for chosen flow).
- Verify in Stripe **test mode** end-to-end before live. No data backfill required.

## Validation plan

- Unit tests: amount parsing/rounding, rejects < $1 / non-finite / > max, converts dollars↔cents correctly (pure functions).
- Manual (test mode): sign in → `/credits` preset $10 and custom $1/$1.23 → redirects to Checkout → pay test card → webhook received (200) → `customer_accounts.balance_usd` increases once; `account_transactions` has a `credit`/topup row with stripe ref; replay same webhook/event does **not** double-credit; refresh `/credits` shows updated balance/history; cancel path returns to credits with no credit.
- Negative: unauthenticated checkout create → 401; amount 0.50 → 400; bad webhook signature → 400.
- Regression: gateway `charge_account`/usage billing unaffected; `npm run test` and `npm run lint`/typecheck per project scripts (run at implementation time per AGENTS).

## Resolved defaults (recommended; adjust only if product requires)

- Presets kept + custom “Other amount”, min **$1.00** (confirmed).
- Hosted Checkout, one-time, USD, amount validated/capped server-side.
- Idempotency via a **unique stripe payment ref on `account_transactions`** + **service-role `credit_account_topup`** RPC (no admin-gated RPC, no deprecated per-key tables).
- Success UX tolerates webhook delay (“payment received, balance updating” on return) with query refetch.
