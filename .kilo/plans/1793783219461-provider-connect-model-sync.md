# Plan: Provider → Connect → Auto Model Discovery Gateway Flow

## Goal

Turn the admin Providers page into provider cards with a "Connect" (API key) flow that auto-fetches each provider's models and feeds the existing Models & pricing catalog.

## Scope

- Modify `src/routes/_app/admin.providers.tsx` (provider cards + connect dialog + sync button).
- Reuse `src/lib/aihubmix-catalog.ts` for AI Hub Mix sync.
- Add a generic OpenAI-compatible `/models` fetch for other providers.
- Reuse `admin.models.tsx` for per-provider model management (add provider filter).

## Implementation Steps

1. **Provider card UI** (`admin.providers.tsx`)
   - Replace the form/table with cards showing name, base_url, model count (count `model_routes` where `provider_id = p.id`), active/default badges.
   - Each card: "Connect" button when no api_key, "Sync models" + "Disconnect" when connected.
   - Connect dialog: API key input only (name/base_url prefilled from card preset or manual).

2. **Connect flow**
   - On submit: upsert `upstream_providers` row with api_key, is_active true.
   - Then trigger sync for that provider.

3. **Sync logic** (new `src/lib/sync-provider-models.ts` or inline in route)
   - AI Hub Mix: fetch `AIHUBMIX_MODELS_URL` + `AIHUBMIX_DEVELOPERS_URL`, map via `mapAihubmixModel`, upsert into `model_routes` keyed by (provider_id, upstream_model). Update reported fields only (cost, context, tags, display_name); never touch margin/featured/sort.
   - Generic provider: `GET {base_url}/models` with Bearer api_key, map `data[].id` → model_routes rows (cost 0, default margin 30, is_public false by default for non-chat safety? Keep is_public true to match current behavior).
   - Tag non-chat models by output type where detectable; keep all in catalog.

4. **Models page filter** (`admin.models.tsx`)
   - Add provider dropdown filter above search; filter rows by `provider_id`.
   - Show provider name column already present.

5. **Counts**
   - Provider card model count = `model_routes` count grouped by provider_id.

## Data flow

Provider card → connect dialog → upsert provider → sync → insert/update model_routes → invalidate queries → card shows count + Models page reflects.

## Failure modes

- Sync fetch fails → toast error, provider still saved (allow retry).
- Duplicate upstream_model → upsert on (provider_id, upstream_model) unique constraint; if constraint missing, add migration.
- Non-chat models: tag via TYPE_TAG; keep in catalog but is_public defaults false for image/video/embedding/etc. (recommended).

## Validation

- Lint + typecheck.
- Manual: connect AI Hub Mix → models appear grouped; connect a second OpenAI-compatible provider → its models appear; disable a model → hidden from public catalog.

## Open questions

- Should non-chat models default to is_public=false? (Recommended yes.)
- Need unique constraint on model_routes (provider_id, upstream_model) for upsert; confirm exists or add migration.
