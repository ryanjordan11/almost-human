import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { SiteHeader } from "@/components/SiteHeader";
import { getCatalog } from "@/lib/catalog.functions";

const FILTERS = ["coding", "reasoning", "vision", "fast", "long-context"] as const;
type Sort = "popular" | "price" | "context" | "speed";

export const Route = createFileRoute("/models")({
  validateSearch: (s: Record<string, unknown>): { q?: string | undefined; tag?: string | undefined; sort?: Sort | undefined; provider?: string | undefined } => ({
    q: typeof s["q"] === "string" ? s["q"] : undefined,
    tag: typeof s["tag"] === "string" ? s["tag"] : undefined,
    provider: typeof s["provider"] === "string" ? s["provider"] : undefined,
    sort: (["popular", "price", "context", "speed"].includes(String(s["sort"])) ? s["sort"] : undefined) as Sort | undefined,
  }),
  loader: () => getCatalog(),
  head: () => ({
    meta: [
      { title: "Models — 000 Labs" },
      { name: "description", content: "Browse every model on 000 Labs: context windows, speed and prompt/completion pricing per million tokens." },
      { property: "og:title", content: "Models — 000 Labs" },
      { property: "og:description", content: "Context windows, speed and pricing per million tokens for every model." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ModelsPage,
});

const fmtCtx = (n: number | null) => (n == null ? "—" : n >= 1_000_000 ? `${n / 1_000_000}M` : `${Math.round(n / 1000)}K`);
const fmtPrice = (n: number) => (Number(n) === 0 ? "Free" : `$${Number(n)}`);

function ModelsPage() {
  const models = Route.useLoaderData();
  const { q = "", tag, sort = "popular", provider } = Route.useSearch();
  const providers = useMemo(() => {
    const c: Record<string, number> = {};
    models.forEach((m) => { const p = m.provider_label ?? "Other"; c[p] = (c[p] ?? 0) + 1; });
    return Object.entries(c).sort((a, b) => b[1] - a[1]);
  }, [models]);
  const navigate = Route.useNavigate();
  const set = (patch: { q?: string | undefined; tag?: string | undefined; sort?: Sort | undefined; provider?: string | undefined }) =>
    navigate({ search: (p) => ({ ...p, ...patch }), replace: true });

  const list = useMemo(() => {
    const ql = q.toLowerCase();
    const out = models.filter(
      (m) =>
        (!ql || m.id.toLowerCase().includes(ql) || m.display_name.toLowerCase().includes(ql) || (m.provider_label ?? "").toLowerCase().includes(ql)) &&
        (!tag || m.tags.includes(tag)) &&
        (!provider || (m.provider_label ?? "Other") === provider),
    );
    const key: Record<Sort, (m: (typeof models)[number]) => number> = {
      popular: (m) => -Number(m.requests_7d),
      price: (m) => Number(m.input_price_per_m) + Number(m.output_price_per_m),
      context: (m) => -(m.context_window ?? 0),
      speed: (m) => -Number(m.tokens_per_sec ?? 0),
    };
    return [...out].sort((a, b) => key[sort](a) - key[sort](b));
  }, [models, q, tag, sort, provider]);

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[220px_1fr]">
        <aside className="space-y-6">
          <div>
            <p className="mb-2 font-mono text-xs uppercase text-muted-foreground">Category</p>
            <div className="flex flex-wrap gap-2 lg:flex-col">
              <FilterBtn active={!tag} onClick={() => set({ tag: undefined })}>All</FilterBtn>
              {FILTERS.map((f) => (
                <FilterBtn key={f} active={tag === f} onClick={() => set({ tag: f })}>{f}</FilterBtn>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 font-mono text-xs uppercase text-muted-foreground">Provider</p>
            <div className="flex flex-wrap gap-2 lg:flex-col">
              <FilterBtn active={!provider} onClick={() => set({ provider: undefined })}>All providers</FilterBtn>
              {providers.map(([p, n]) => (
                <FilterBtn key={p} active={provider === p} onClick={() => set({ provider: p })}>
                  <span className="flex w-full justify-between gap-3 normal-case"><span>{p}</span><span className="text-muted-foreground">{n}</span></span>
                </FilterBtn>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 font-mono text-xs uppercase text-muted-foreground">Sort</p>
            <div className="flex flex-wrap gap-2 lg:flex-col">
              {(["popular", "price", "context", "speed"] as Sort[]).map((s) => (
                <FilterBtn key={s} active={sort === s} onClick={() => set({ sort: s })}>{s}</FilterBtn>
              ))}
            </div>
          </div>
        </aside>
        <section>
          <div className="mb-6 flex items-center justify-between gap-4">
            <h1 className="text-2xl font-bold">Models <span className="text-muted-foreground">{list.length}</span></h1>
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input className="pl-9" placeholder="Search models" defaultValue={q} onChange={(e) => set({ q: e.target.value })} />
            </div>
          </div>
          {list.length === 0 ? (
            <div className="rounded-lg border border-dashed p-16 text-center text-sm text-muted-foreground">No models match.</div>
          ) : (
            <div className="divide-y rounded-lg border">
              {list.map((m) => (
                <div key={m.id} className="grid gap-4 p-5 transition-colors hover:bg-card md:grid-cols-[1fr_auto]">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold">{m.display_name}</h2>
                      {m.tags.map((t) => (
                        <span key={t} className="rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase text-muted-foreground">{t}</span>
                      ))}
                    </div>
                    <p className="mt-0.5 font-mono text-xs text-muted-foreground">{m.provider_label ? `${m.provider_label} · ` : ""}{m.id}</p>
                    {m.description && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{m.description}</p>}
                    <Link to="/playground" search={{ model: m.id }} className="mt-2 inline-block text-xs text-brand hover:underline">Try in Playground →</Link>
                  </div>
                  <dl className="grid grid-cols-4 gap-6 text-right font-mono text-xs md:min-w-[440px]">
                    <Stat k="Context" v={fmtCtx(m.context_window)} />
                    <Stat k="Speed" v={m.tokens_per_sec ? `${Number(m.tokens_per_sec)} t/s` : "—"} />
                    <Stat k="Prompt /1M" v={fmtPrice(m.input_price_per_m)} />
                    <Stat k="Completion /1M" v={fmtPrice(m.output_price_per_m)} />
                  </dl>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-[10px] uppercase text-muted-foreground">{k}</dt>
      <dd className="mt-1 text-sm text-foreground">{v}</dd>
    </div>
  );
}

function FilterBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={`rounded px-3 py-1.5 text-left text-sm capitalize transition-colors ${active ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
      {children}
    </button>
  );
}
