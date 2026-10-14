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
- Gateway logic lives in `src/lib/gateway.server.ts`; `/v1/*` and `/api/public/v1/*` routes are thin wrappers so the API stays reachable even if the site is private.
- Client API keys are stored only as SHA-256 hashes; the gateway authenticates them with the service-role client inside the handler.
- Credit deductions go through the `charge_key_credits` database function (service role only) so balance and ledger stay atomic; pricing math lives in `src/lib/billing.ts` with tests.
- Rate limits count `request_logs` rows per key in a rolling 60s window.
