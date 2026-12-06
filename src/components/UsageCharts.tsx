import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Row = {
  created_at: string;
  total_tokens: number;
  cost_usd: number | string;
  requested_model: string | null;
  status: number;
};

export function buildDaily(rows: Row[], days = 14) {
  const map: Record<string, { day: string; tokens: number; spend: number; requests: number }> = {};
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10);
    map[d] = { day: d.slice(5), tokens: 0, spend: 0, requests: 0 };
  }
  for (const r of rows) {
    const e = map[r.created_at.slice(0, 10)];
    if (!e) continue;
    e.tokens += r.total_tokens;
    e.spend += Number(r.cost_usd);
    e.requests += 1;
  }
  return Object.values(map);
}

export function byModel(rows: Row[]) {
  const m: Record<string, number> = {};
  rows.forEach((r) => {
    const k = r.requested_model ?? "?";
    m[k] = (m[k] ?? 0) + r.total_tokens;
  });
  return Object.entries(m)
    .map(([model, tokens]) => ({ model, tokens }))
    .sort((a, b) => b.tokens - a.tokens)
    .slice(0, 8);
}

const tip = {
  background: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: 6,
  fontSize: 12,
};

export function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border bg-card p-5">
      <p className="mb-4 font-mono text-xs uppercase text-muted-foreground">{title}</p>
      <div className="h-56">{children}</div>
    </div>
  );
}

export function TokensChart({ data }: { data: ReturnType<typeof buildDaily> }) {
  return (
    <ResponsiveContainer>
      <AreaChart data={data}>
        <CartesianGrid stroke="var(--border)" vertical={false} />
        <XAxis
          dataKey="day"
          stroke="var(--muted-foreground)"
          fontSize={11}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke="var(--muted-foreground)"
          fontSize={11}
          tickLine={false}
          axisLine={false}
          width={50}
        />
        <Tooltip contentStyle={tip} />
        <Area
          dataKey="tokens"
          stroke="var(--brand)"
          fill="var(--brand)"
          fillOpacity={0.15}
          strokeWidth={2}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function SpendChart({
  data,
  dataKey = "spend",
}: {
  data: ReturnType<typeof buildDaily>;
  dataKey?: string;
}) {
  return (
    <ResponsiveContainer>
      <BarChart data={data}>
        <CartesianGrid stroke="var(--border)" vertical={false} />
        <XAxis
          dataKey="day"
          stroke="var(--muted-foreground)"
          fontSize={11}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke="var(--muted-foreground)"
          fontSize={11}
          tickLine={false}
          axisLine={false}
          width={50}
        />
        <Tooltip contentStyle={tip} cursor={{ fill: "var(--accent)" }} />
        <Bar dataKey={dataKey} fill="var(--foreground)" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function ModelChart({ data }: { data: ReturnType<typeof byModel> }) {
  return (
    <ResponsiveContainer>
      <BarChart data={data} layout="vertical">
        <XAxis
          type="number"
          stroke="var(--muted-foreground)"
          fontSize={11}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          type="category"
          dataKey="model"
          stroke="var(--muted-foreground)"
          fontSize={11}
          width={120}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip contentStyle={tip} cursor={{ fill: "var(--accent)" }} />
        <Bar dataKey="tokens" fill="var(--brand)" radius={[0, 3, 3, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function StatGrid({ items }: { items: [string, string][] }) {
  return (
    <div className="grid gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-2 lg:grid-cols-4">
      {items.map(([k, v]) => (
        <div key={k} className="bg-card p-5">
          <p className="font-mono text-xs uppercase text-muted-foreground">{k}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight">{v}</p>
        </div>
      ))}
    </div>
  );
}
