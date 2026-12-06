<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

<!-- LOVABLE:END -->

## Architecture rules

- Public website and API addresses are centralized in `src/lib/origin.ts`; displayed API examples never derive their base from the preview origin.
- Gateway logic lives in `src/lib/gateway.server.ts`; `/v1/*` and `/api/public/v1/*` routes are thin wrappers so the API stays reachable even if the site is private.
- Client API keys are stored only as SHA-256 hashes; the gateway authenticates them with the service-role client inside the handler.
- Billing is per customer account (USD wallet), charged through the service-role-only `charge_account` database function; pricing math (upstream cost × margin per 1M tokens) lives in `src/lib/billing.ts` with tests.
- Providers, models and agents are platform-wide and admin-only (RLS via `has_role`); the public catalog is exposed only through security-definer catalog functions (`list_catalog`, legacy `list_public_models`) so upstream costs and model names stay private.
- `runChat` in the gateway is shared by the public API (key auth) and `/api/playground` (session auth).
- AI Hub Mix management calls go through `/api/admin/aihubmix`, which verifies the admin role server-side and reads the `AIHUBMIX_ACCESS_KEY` secret.
- Rate limits count `request_logs` rows per key in a rolling 60s window.
- API key restrictions (expiry, model allowlist, IP allowlist, credit limit) are pure rules in `src/lib/key-rules.ts` and `src/lib/billing.ts`, enforced in the gateway; they are tested.
- AI Hub Mix model sync reads the public directory (`/api/v1/models` + `/call/mdl_info`) through `src/lib/aihubmix-catalog.ts`; it inserts new models and updates only reported fields on existing ones (never margin, featured or curated values). Non-chat models are tagged by output type and kept out of the Playground.
