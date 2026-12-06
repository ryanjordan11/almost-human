import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { PageHeader, meta } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import {
  buildDaily,
  byModel,
  ChartCard,
  ModelChart,
  SpendChart,
  StatGrid,
  TokensChart,
} from "@/components/UsageCharts";
import { useApiBase } from "@/lib/origin";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => meta("Activity", "Daily tokens, requests, spend and top models."),
  component: Dashboard,
});

export const fmtUsd = (n: number) =>
  `$${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`;

function Dashboard() {
  const { user } = useAuth();
  const base = useApiBase();
  const { data: account } = useQuery({
    queryKey: ["account", user?.id],
    queryFn: async () =>
      (await supabase.from("customer_accounts").select("*").eq("user_id", user!.id).maybeSingle())
        .data,
  });
  const { data: rows = [] } = useQuery({
    queryKey: ["my-usage", user?.id],
    queryFn: async () =>
      (
        await supabase
          .from("request_logs")
          .select("created_at,total_tokens,cost_usd,requested_model,status")
          .eq("user_id", user!.id)
          .gte("created_at", new Date(Date.now() - 14 * 864e5).toISOString())
          .order("created_at", { ascending: false })
          .limit(10000)
      ).data ?? [],
  });
  const daily = buildDaily(rows);
  const spend = rows.reduce((a, r) => a + Number(r.cost_usd), 0);
  const tokens = rows.reduce((a, r) => a + r.total_tokens, 0);

  return (
    <div className="max-w-6xl space-y-6">
      <PageHeader
        title="Activity"
        description="Last 14 days"
        action={
          <Button asChild size="sm">
            <Link to="/keys">Create API key</Link>
          </Button>
        }
      />
      <StatGrid
        items={[
          ["Balance", fmtUsd(Number(account?.balance_usd ?? 0))],
          ["Spend (14d)", fmtUsd(spend)],
          ["Tokens (14d)", tokens.toLocaleString()],
          ["Requests (14d)", rows.length.toLocaleString()],
        ]}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Tokens per day">
          <TokensChart data={daily} />
        </ChartCard>
        <ChartCard title="Spend per day (USD)">
          <SpendChart data={daily} />
        </ChartCard>
        <ChartCard title="Requests per day">
          <SpendChart data={daily} dataKey="requests" />
        </ChartCard>
        <ChartCard title="Top models by tokens">
          <ModelChart data={byModel(rows)} />
        </ChartCard>
      </div>
      <div className="rounded-lg border bg-card p-5">
        <p className="font-mono text-xs uppercase text-muted-foreground">Base URL</p>
        <code className="mt-2 block font-mono text-brand">{base}</code>
        <p className="mt-2 text-xs text-muted-foreground">
          Use it as <code>base_url</code> in any OpenAI SDK. See the{" "}
          <Link to="/docs" className="underline">
            docs
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
