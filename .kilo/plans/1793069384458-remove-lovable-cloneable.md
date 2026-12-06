# Remove Lovable and make cloneable per client

## Goal

Decouple app from Lovable (vite config, auth storage, error reporting, README) and make branding/env-driven so each client clone is just env + domain.

## Scope

- Remove Lovable-only packages and config; standard TanStack Start vite setup.
- Remove `src/integrations/lovable`, `src/lib/lovable-error-reporting.ts`, and preview brokered storage fallback.
- Make `src/lib/origin.ts` env-driven (`VITE_SITE_URL`, `VITE_API_BASE_URL`) with current values as defaults.
- Update README to remove Lovable instructions; add clone/setup steps.
- Add `.env.example` listing all required vars.

## Tasks

1. `vite.config.ts`: replace `@lovable.dev/vite-tanstack-config` with standard `@tanstack/react-start` + vite plugins (react, tailwind, tsconfig paths, nitro). Keep `server.entry = "server"`.
2. `package.json`: remove `@lovable.dev/cloud-auth-js`, `@lovable.dev/vite-tanstack-config`; add needed dev deps if missing (vite react plugin etc). Run install.
3. Delete `src/integrations/lovable/index.ts` and `src/lib/lovable-error-reporting.ts`; remove imports/usages (grep).
4. `src/integrations/supabase/previewAuthStorage.ts`: replace brokered preview storage with standard localStorage-based storage (or remove and use default). Update `client.ts` auth.storage.
5. `src/lib/origin.ts`: read from `import.meta.env` with fallbacks to current constants.
6. `src/integrations/supabase/client.ts`: change "Connect Supabase in Lovable Cloud" message to generic.
7. Add `.env.example` with VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SERVICE_ROLE_KEY, AIHUBMIX_ACCESS_KEY, VITE_SITE_URL, VITE_API_BASE_URL.
8. README: remove Lovable section; document clone + env + dev/build.
9. Run lint + tests + build to verify.

## Risks

- Vite config replacement must preserve SSR entry and path alias.
- Removing preview storage may break in-editor preview auth; acceptable post-Lovable.
- Env-driven origin changes displayed API examples; ensure defaults keep current domain.

## Validation

- `npm run lint`, `npm run test`, `npm run build` pass.
- `npm run dev` boots and Supabase client initializes with env.

## Open

- Hosting target (Vercel/Cloudflare) affects nitro preset; decide before build config.
