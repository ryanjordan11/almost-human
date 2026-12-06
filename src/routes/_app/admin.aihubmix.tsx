import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Empty, PageHeader } from "@/components/PageHeader";
import { StatGrid } from "@/components/UsageCharts";

export const Route = createFileRoute("/_app/admin/aihubmix")({ component: AiHubMix });

async function call(action: string, method: "GET" | "POST" = "GET", body?: unknown) {
  const { data } = await supabase.auth.getSession();
  const res = await fetch(`/api/admin/aihubmix?action=${action}`, {
    method,
    headers: {
      Authorization: `Bearer ${data.session?.access_token}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : null,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json?.message ?? json?.error ?? `Request failed (${res.status})`);
  return json;
}

// one-api style accounts report quota in units of 500,000 per USD.
const QUOTA_PER_USD = 500_000;
const usd = (q: unknown) => (typeof q === "number" ? `$${(q / QUOTA_PER_USD).toFixed(2)}` : "—");

function AiHubMix() {
  const qc = useQueryClient();
  const status = useQuery({ queryKey: ["ahm-status"], queryFn: () => call("status") });
  const configured = status.data?.configured === true;
  const self = useQuery({
    queryKey: ["ahm-self"],
    queryFn: () => call("self"),
    enabled: configured,
    retry: false,
  });
  const tokens = useQuery({
    queryKey: ["ahm-tokens"],
    queryFn: () => call("tokens"),
    enabled: configured,
    retry: false,
  });
  const [syncing, setSyncing] = useState(false);
  const [tokenName, setTokenName] = useState("almost-human-prod");

  const u = (self.data?.data ?? self.data ?? {}) as Record<string, unknown>;
  const tokenList: Record<string, unknown>[] = Array.isArray(tokens.data?.data)
    ? tokens.data.data
    : Array.isArray(tokens.data?.data?.items)
      ? tokens.data.data.items
      : [];

  async function sync() {
    setSyncing(true);
    try {
      const r = await call("sync-models", "POST");
      toast.success(
        `Found ${r.found} models · imported ${r.imported} new · ${r.skipped} already in catalog`,
      );
      qc.invalidateQueries({ queryKey: ["routes"] });
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSyncing(false);
    }
  }
  async function createToken(e: React.FormEvent) {
    e.preventDefault();
    try {
      await call("create-token", "POST", { name: tokenName });
      toast.success("Upstream token created");
      tokens.refetch();
    } catch (err) {
      toast.error((err as Error).message);
    }
  }

  return (
    <div className="max-w-5xl space-y-8">
      <PageHeader
        title="AI Hub Mix"
        description="Upstream account, model sync and upstream token management. Visible to admins only."
        action={
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              self.refetch();
              tokens.refetch();
            }}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        }
      />

      {!status.isLoading && !configured && (
        <div className="rounded-lg border border-destructive/50 p-5 text-sm">
          The AI Hub Mix access key hasn't been added yet. Ask your assistant to add it — it is
          stored as a backend secret and never shown here.
        </div>
      )}

      <section>
        <h2 className="mb-3 font-mono text-xs uppercase text-muted-foreground">Account</h2>
        {self.error ? (
          <p className="text-sm text-destructive">
            Connection failed: {(self.error as Error).message}
          </p>
        ) : (
          <StatGrid
            items={[
              [
                "Status",
                u["status"] === 1
                  ? "Active"
                  : u["status"] != null
                    ? `Status ${String(u["status"])}`
                    : self.isLoading
                      ? "…"
                      : "—",
              ],
              ["Remaining quota", usd(u["quota"])],
              ["Used quota", usd(u["used_quota"])],
              [
                "Requests",
                typeof u["request_count"] === "number"
                  ? (u["request_count"] as number).toLocaleString()
                  : "—",
              ],
            ]}
          />
        )}
        {u["username"] != null && (
          <p className="mt-2 text-xs text-muted-foreground">
            Account: {String(u["username"])} · raw quota {String(u["quota"])} / used{" "}
            {String(u["used_quota"])}
          </p>
        )}
      </section>

      <section className="rounded-lg border bg-card p-5">
        <h2 className="font-semibold">Model sync</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Imports every model available on your AI Hub Mix account into the catalog. Existing models
          are left unchanged. Models without upstream pricing are imported hidden — set their cost
          in Models & pricing to publish them.
        </p>
        <Button className="mt-4" onClick={sync} disabled={!configured || syncing}>
          {syncing ? "Syncing…" : "Sync models now"}
        </Button>
      </section>

      <section>
        <h2 className="mb-3 font-mono text-xs uppercase text-muted-foreground">Upstream tokens</h2>
        <form onSubmit={createToken} className="mb-4 flex items-end gap-3">
          <div className="space-y-2">
            <Label>New token name</Label>
            <Input value={tokenName} onChange={(e) => setTokenName(e.target.value)} />
          </div>
          <Button disabled={!configured}>Issue token</Button>
        </form>
        {tokens.error ? (
          <p className="text-sm text-destructive">{(tokens.error as Error).message}</p>
        ) : tokenList.length === 0 ? (
          <Empty>No upstream tokens found.</Empty>
        ) : (
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left font-mono text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="p-3">Name</th>
                  <th className="p-3">Key</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Used</th>
                  <th className="p-3 text-right">Remaining</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {tokenList.map((t, i) => (
                  <tr key={String(t["id"] ?? i)}>
                    <td className="p-3">{String(t["name"] ?? "")}</td>
                    <td className="p-3 font-mono text-xs text-muted-foreground">
                      {typeof t["key"] === "string" ? `sk-…${(t["key"] as string).slice(-4)}` : "—"}
                    </td>
                    <td className="p-3 text-xs">
                      {t["status"] === 1 ? "enabled" : String(t["status"] ?? "")}
                    </td>
                    <td className="p-3 text-right font-mono text-xs">{usd(t["used_quota"])}</td>
                    <td className="p-3 text-right font-mono text-xs">
                      {t["unlimited_quota"] ? "unlimited" : usd(t["remain_quota"])}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-2 text-xs text-muted-foreground">
          To route traffic through a token, add it under Upstreams with base URL
          https://aihubmix.com/v1.
        </p>
      </section>
    </div>
  );
}
