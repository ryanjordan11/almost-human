import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Empty, PageHeader, meta } from "@/components/PageHeader";
import { fmtUsd } from "./dashboard";

export const Route = createFileRoute("/_app/usage")({
  head: () => meta("Usage by API Key", "Token and dollar spend broken down by API key."),
  component: UsageByKey,
});

const RANGES = [
  { d: 1, l: "24h" },
  { d: 7, l: "7d" },
  { d: 30, l: "30d" },
  { d: 90, l: "90d" },
];

function UsageByKey() {
  const { user } = useAuth();
  const [days, setDays] = useState(30);
  const { data: keys = [] } = useQuery({
    queryKey: ["keys", user?.id],
    queryFn: async () =>
      (
        await supabase
          .from("client_keys")
          .select("*")
          .eq("user_id", user!.id)
          .order("created_at", { ascending: false })
      ).data ?? [],
  });
  const { data: rows = [] } = useQuery({
    queryKey: ["usage-by-key", user?.id, days],
    queryFn: async () =>
      (
        await supabase
          .from("request_logs")
          .select("client_key_id,prompt_tokens,completion_tokens,total_tokens,cost_usd,status")
          .eq("user_id", user!.id)
          .gte("created_at", new Date(Date.now() - days * 864e5).toISOString())
          .limit(50000)
      ).data ?? [],
  });

  type Agg = {
    requests: number;
    input: number;
    output: number;
    tokens: number;
    spend: number;
    errors: number;
  };
  const agg: Record<string, Agg> = {};
  rows.forEach((r) => {
    const k = r.client_key_id ?? "playground";
    const a = (agg[k] ??= { requests: 0, input: 0, output: 0, tokens: 0, spend: 0, errors: 0 });
    a.requests++;
    a.input += r.prompt_tokens;
    a.output += r.completion_tokens;
    a.tokens += r.total_tokens;
    a.spend += Number(r.cost_usd);
    if (r.status >= 400) a.errors++;
  });
  const names: Record<string, string> = { playground: "Playground (browser)" };
  keys.forEach((k) => {
    names[k.id] = k.name;
  });
  const list = Object.entries(agg).sort((a, b) => b[1].spend - a[1].spend);
  const total = list.reduce((s, [, a]) => s + a.spend, 0);

  return (
    <div className="max-w-5xl">
      <PageHeader
        title="Usage by API Key"
        description="Requests, tokens and spend per key."
        action={
          <div className="flex rounded-md border p-0.5">
            {RANGES.map((r) => (
              <button
                key={r.d}
                onClick={() => setDays(r.d)}
                className={`rounded px-3 py-1 text-xs ${days === r.d ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                {r.l}
              </button>
            ))}
          </div>
        }
      />
      {list.length === 0 ? (
        <Empty>No usage in this period.</Empty>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
              <tr>
                <th className="p-3 font-medium">Key</th>
                <th className="p-3 text-right font-medium">Requests</th>
                <th className="p-3 text-right font-medium">Input tokens</th>
                <th className="p-3 text-right font-medium">Output tokens</th>
                <th className="p-3 text-right font-medium">Errors</th>
                <th className="p-3 text-right font-medium">Spend</th>
                <th className="w-40 p-3 font-medium">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y font-mono text-xs">
              {list.map(([id, a]) => (
                <tr key={id}>
                  <td className="p-3 font-sans text-sm">{names[id] ?? "Deleted key"}</td>
                  <td className="p-3 text-right">{a.requests.toLocaleString()}</td>
                  <td className="p-3 text-right">{a.input.toLocaleString()}</td>
                  <td className="p-3 text-right">{a.output.toLocaleString()}</td>
                  <td className="p-3 text-right">{a.errors}</td>
                  <td className="p-3 text-right">{fmtUsd(a.spend)}</td>
                  <td className="p-3">
                    <div className="h-1.5 rounded bg-accent">
                      <div
                        className="h-1.5 rounded bg-brand"
                        style={{ width: `${total ? (a.spend / total) * 100 : 0}%` }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
