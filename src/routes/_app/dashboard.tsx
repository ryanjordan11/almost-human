import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader, meta } from "@/components/PageHeader";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => meta("Overview", "Gateway usage, tokens and credits at a glance."),
  component: Dashboard,
});

function Dashboard() {
  const { data } = useQuery({
    queryKey: ["overview"],
    queryFn: async () => {
      const since = new Date(Date.now() - 7 * 864e5).toISOString();
      const { data, error } = await supabase
        .from("request_logs")
        .select("created_at,status,total_tokens,latency_ms,credits_charged")
        .gte("created_at", since)
        .order("created_at", { ascending: false })
        .limit(5000);
      if (error) throw error;
      return data;
    },
  });
  const rows = data ?? [];
  const tokens = rows.reduce((a, r) => a + r.total_tokens, 0);
  const credits = rows.reduce((a, r) => a + Number(r.credits_charged), 0);
  const errors = rows.filter((r) => r.status >= 400).length;
  const avgLatency = rows.length ? Math.round(rows.reduce((a, r) => a + (r.latency_ms ?? 0), 0) / rows.length) : 0;

  const days: Record<string, number> = {};
  for (let i = 6; i >= 0; i--) days[new Date(Date.now() - i * 864e5).toISOString().slice(5, 10)] = 0;
  rows.forEach((r) => {
    const d = r.created_at.slice(5, 10);
    if (days[d] !== undefined) days[d] = days[d]! + r.total_tokens;
  });
  const chart = Object.entries(days).map(([day, t]) => ({ day, tokens: t }));

  const base = typeof window !== "undefined" ? window.location.origin : "";

  return (
    <div>
      <PageHeader title="Overview" description="Last 7 days" />
      <div className="grid gap-px overflow-hidden rounded border bg-border md:grid-cols-5">
        {[
          ["Requests", rows.length.toLocaleString()],
          ["Tokens", tokens.toLocaleString()],
          ["Credits used", credits.toFixed(2)],
          ["Errors", errors.toString()],
          ["Avg latency", `${avgLatency} ms`],
        ].map(([k, v]) => (
          <div key={k} className="bg-card p-5">
            <p className="font-mono text-xs uppercase text-muted-foreground">{k}</p>
            <p className="mt-2 text-2xl font-bold">{v}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 h-64 rounded border bg-card p-4">
        <ResponsiveContainer>
          <BarChart data={chart}>
            <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={12} />
            <YAxis stroke="var(--muted-foreground)" fontSize={12} />
            <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)" }} />
            <Bar dataKey="tokens" fill="var(--primary)" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-6 rounded border bg-card p-5">
        <p className="font-mono text-xs uppercase text-muted-foreground">Gateway base URL</p>
        <code className="mt-2 block font-mono text-primary">{base}/v1</code>
        <p className="mt-2 text-xs text-muted-foreground">
          Endpoints: <code>POST /v1/chat/completions</code>, <code>GET /v1/models</code>. Also available under{" "}
          <code>/api/public/v1</code>. Use model aliases or <code>agent:&lt;slug&gt;</code>.
        </p>
      </div>
    </div>
  );
}
