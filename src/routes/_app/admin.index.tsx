import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/PageHeader";
import {
  buildDaily,
  byModel,
  ChartCard,
  ModelChart,
  SpendChart,
  StatGrid,
  TokensChart,
} from "@/components/UsageCharts";
import { fmtUsd } from "./dashboard";

export const Route = createFileRoute("/_app/admin/")({ component: AdminAnalytics });

function AdminAnalytics() {
  const { data: rows = [] } = useQuery({
    queryKey: ["admin-usage"],
    queryFn: async () =>
      (
        await supabase
          .from("request_logs")
          .select(
            "created_at,total_tokens,cost_usd,upstream_cost_usd,requested_model,status,user_id",
          )
          .gte("created_at", new Date(Date.now() - 30 * 864e5).toISOString())
          .order("created_at", { ascending: false })
          .limit(20000)
      ).data ?? [],
  });
  const { data: accounts = [] } = useQuery({
    queryKey: ["admin-accounts"],
    queryFn: async () =>
      (await supabase.from("customer_accounts").select("balance_usd")).data ?? [],
  });
  const revenue = rows.reduce((a, r) => a + Number(r.cost_usd), 0);
  const cost = rows.reduce((a, r) => a + Number(r.upstream_cost_usd), 0);
  const errors = rows.filter((r) => r.status >= 400).length;
  const users = new Set(rows.map((r) => r.user_id)).size;
  const daily = buildDaily(rows, 30).map((d, i) => ({ ...d, margin: 0, i }));
  // margin per day
  const marginByDay: Record<string, number> = {};
  rows.forEach((r) => {
    const k = r.created_at.slice(5, 10);
    marginByDay[k] = (marginByDay[k] ?? 0) + Number(r.cost_usd) - Number(r.upstream_cost_usd);
  });
  daily.forEach((d) => {
    d.margin = Math.round((marginByDay[d.day] ?? 0) * 1e4) / 1e4;
  });

  return (
    <div className="max-w-6xl space-y-6">
      <PageHeader title="Platform analytics" description="Last 30 days, all customers" />
      <StatGrid
        items={[
          ["Revenue", fmtUsd(revenue)],
          ["Upstream cost", fmtUsd(cost)],
          ["Gross margin", fmtUsd(revenue - cost)],
          ["Customer balances", fmtUsd(accounts.reduce((a, x) => a + Number(x.balance_usd), 0))],
          ["Requests", rows.length.toLocaleString()],
          ["Tokens", rows.reduce((a, r) => a + r.total_tokens, 0).toLocaleString()],
          ["Active customers", users.toString()],
          ["Error rate", rows.length ? `${((errors / rows.length) * 100).toFixed(1)}%` : "0%"],
        ]}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Tokens per day">
          <TokensChart data={daily} />
        </ChartCard>
        <ChartCard title="Gross margin per day (USD)">
          <SpendChart data={daily} dataKey="margin" />
        </ChartCard>
      </div>
      <ChartCard title="Top models by tokens">
        <ModelChart data={byModel(rows)} />
      </ChartCard>
    </div>
  );
}
