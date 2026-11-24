import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Check, Copy, MessageSquare, Search } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AppTopBar } from "@/components/AppTopBar";
import { ProviderLogo } from "@/components/ProviderLogo";
import { SiteFooter } from "@/components/SiteFooter";
import { isChatModel } from "@/lib/aihubmix-catalog";
import { getCatalog, type CatalogModel } from "@/lib/catalog.functions";
import { cn } from "@/lib/utils";

const MODALITIES = [
  "Text",
  "Image",
  "Speech",
  "Video",
  "Transcription",
  "Embeddings",
  "Rerank",
  "OCR",
  "Moderation",
] as const;
const MODALITY_TAG: Record<string, string> = {
  Image: "image-gen",
  Speech: "speech",
  Video: "video",
  Transcription: "transcription",
  Embeddings: "embeddings",
  Rerank: "rerank",
  OCR: "ocr",
  Moderation: "moderation",
};
const CATEGORIES = ["Featured", "Coding", "Free", "Discount"] as const;
const SORTS = {
  newest: "Newest",
  price: "Lowest price",
  price_high: "Highest price",
  input: "Lowest input",
  input_high: "Highest input",
  output: "Lowest output",
  output_high: "Highest output",
  context: "Highest context",
  context_low: "Lowest context",
  name: "Name",
} as const;
type Sort = keyof typeof SORTS;
const PAGE = 24;

type ColumnSort = "input" | "output" | "context";
const COLUMN_SORTS: Record<ColumnSort, { asc: Sort; desc: Sort }> = {
  input: { asc: "input", desc: "input_high" },
  output: { asc: "output", desc: "output_high" },
  context: { asc: "context_low", desc: "context" },
};

const str = (v: unknown) => (typeof v === "string" && v ? v : undefined);

export const Route = createFileRoute("/models")({
  validateSearch: (
    s: Record<string, unknown>,
  ): {
    q?: string | undefined;
    modality?: string | undefined;
    category?: string | undefined;
    author?: string | undefined;
    sort?: Sort | undefined;
  } => ({
    q: str(s["q"]),
    modality: str(s["modality"]),
    category: str(s["category"]),
    author: str(s["author"]),
    sort: (String(s["sort"]) in SORTS ? s["sort"] : undefined) as Sort | undefined,
  }),
  loader: () => getCatalog(),
  head: () => ({
    meta: [
      { title: "Models — 000 Labs" },
      {
        name: "description",
        content:
          "Browse every model on 000 Labs by modality, author and category, with context windows and prompt/completion pricing per million tokens.",
      },
      { property: "og:title", content: "Models — 000 Labs" },
      {
        property: "og:description",
        content: "Every model on 000 Labs with context windows and pricing per million tokens.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ModelsPage,
});

const fmtCtx = (n: number | null) =>
  n == null ? "—" : n >= 1_000_000 ? `${+(n / 1_000_000).toFixed(1)}M` : `${Math.round(n / 1000)}K`;
const fmtPrice = (n: number) => (Number(n) === 0 ? "Free" : `$${+Number(n).toFixed(4)}`);
const outputModality = (m: CatalogModel) =>
  MODALITIES.find((x) => MODALITY_TAG[x] && m.tags.includes(MODALITY_TAG[x]!)) ?? "Text";
const isFree = (m: CatalogModel) =>
  Number(m.input_price_per_m) === 0 && Number(m.output_price_per_m) === 0;
const inCategory = (m: CatalogModel, c: string) =>
  c === "Featured"
    ? m.is_featured
    : c === "Coding"
      ? m.tags.includes("coding")
      : c === "Free"
        ? isFree(m)
        : c === "Discount"
          ? Number(m.discount_pct) > 0
          : true;

function ModelsPage() {
  const models = Route.useLoaderData();
  const { q = "", modality, category, author, sort = "newest" } = Route.useSearch();
  const navigate = useNavigate({ from: "/models" });
  const [shown, setShown] = useState(PAGE);
  const set = (
    patch: Partial<{
      q: string | undefined;
      modality: string | undefined;
      category: string | undefined;
      author: string | undefined;
      sort: Sort | undefined;
    }>,
  ) => {
    // Keep scroll position on filter/sort updates; only reset pagination when the list membership changes.
    const filtersChanged =
      ("q" in patch && patch.q !== q) ||
      ("modality" in patch && patch.modality !== modality) ||
      ("category" in patch && patch.category !== category) ||
      ("author" in patch && patch.author !== author);
    if (filtersChanged) setShown(PAGE);
    navigate({
      search: (prev) => ({ ...prev, ...patch }),
      replace: true,
      resetScroll: false,
    });
  };

  const authors = useMemo(() => {
    const c: Record<string, number> = {};
    models.forEach((m) => {
      const p = m.provider_label ?? "Other";
      c[p] = (c[p] ?? 0) + 1;
    });
    return Object.entries(c).sort((a, b) => b[1] - a[1]);
  }, [models]);
  const modalityCount = useMemo(() => {
    const c: Record<string, number> = {};
    models.forEach((m) => {
      const k = outputModality(m);
      c[k] = (c[k] ?? 0) + 1;
    });
    return c;
  }, [models]);

  const list = useMemo(() => {
    const needle = q.toLowerCase().trim();
    const out = models.filter(
      (m) =>
        (!needle ||
          `${m.display_name} ${m.id} ${m.provider_label ?? ""} ${m.description ?? ""}`
            .toLowerCase()
            .includes(needle)) &&
        (!modality || outputModality(m) === modality) &&
        (!category || inCategory(m, category)) &&
        (!author || (m.provider_label ?? "Other") === author),
    );
    const total = (m: CatalogModel) => Number(m.input_price_per_m) + Number(m.output_price_per_m);
    const by: Record<Sort, (a: CatalogModel, b: CatalogModel) => number> = {
      newest: (a, b) => String(b.released_at ?? "").localeCompare(String(a.released_at ?? "")),
      price: (a, b) => total(a) - total(b),
      price_high: (a, b) => total(b) - total(a),
      input: (a, b) => Number(a.input_price_per_m) - Number(b.input_price_per_m),
      input_high: (a, b) => Number(b.input_price_per_m) - Number(a.input_price_per_m),
      output: (a, b) => Number(a.output_price_per_m) - Number(b.output_price_per_m),
      output_high: (a, b) => Number(b.output_price_per_m) - Number(a.output_price_per_m),
      context: (a, b) => (b.context_window ?? 0) - (a.context_window ?? 0),
      context_low: (a, b) => (a.context_window ?? 0) - (b.context_window ?? 0),
      name: (a, b) => a.display_name.localeCompare(b.display_name),
    };
    return out.sort(by[sort]);
  }, [models, q, modality, category, author, sort]);

  const toggleColumnSort = (column: ColumnSort) => {
    const { asc, desc } = COLUMN_SORTS[column];
    if (sort === asc) set({ sort: desc });
    else if (sort === desc) set({ sort: asc });
    else set({ sort: asc });
  };

  const columnDir = (column: ColumnSort): "asc" | "desc" | null => {
    const { asc, desc } = COLUMN_SORTS[column];
    if (sort === asc) return "asc";
    if (sort === desc) return "desc";
    return null;
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#000000", color: "#ffffff" }}>
      <AppTopBar />
      <main
        className="mx-auto max-w-7xl px-6"
        style={{ paddingTop: "calc(var(--u) * 120)", paddingBottom: "2.5rem" }}
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Models</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {models.length} models from {authors.length} providers through one API.
            </p>
          </div>
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="h-10 pl-9"
              placeholder={`Search ${models.length} models…`}
              defaultValue={q}
              onChange={(e) => set({ q: e.target.value || undefined })}
            />
          </div>
        </div>

        <div className="mt-8 space-y-4 rounded-lg border bg-card p-4">
          <FilterRow label="Output">
            <Pill active={!modality} onClick={() => set({ modality: undefined })}>
              All
            </Pill>
            {MODALITIES.map((m) => {
              const n = modalityCount[m] ?? 0;
              return (
                <Pill
                  key={m}
                  active={modality === m}
                  disabled={n === 0}
                  onClick={() => set({ modality: m })}
                >
                  {m}
                  <span className="ml-1.5 text-muted-foreground">{n}</span>
                </Pill>
              );
            })}
          </FilterRow>
          <FilterRow label="Category">
            <Pill active={!category} onClick={() => set({ category: undefined })}>
              All
            </Pill>
            {CATEGORIES.map((c) => {
              const n = models.filter((m) => inCategory(m, c)).length;
              return (
                <Pill
                  key={c}
                  active={category === c}
                  disabled={n === 0}
                  onClick={() => set({ category: c })}
                >
                  {c}
                  <span className="ml-1.5 text-muted-foreground">{n}</span>
                </Pill>
              );
            })}
          </FilterRow>
          <FilterRow label="Providers">
            <Pill active={!author} onClick={() => set({ author: undefined })}>
              All
            </Pill>
            {authors.map(([a, n]) => (
              <Pill key={a} active={author === a} onClick={() => set({ author: a })}>
                <ProviderLogo name={a} size="xs" />
                <span className="ml-1.5">{a}</span>
                <span className="ml-1.5 text-muted-foreground">{n}</span>
              </Pill>
            ))}
          </FilterRow>
        </div>

        <div className="mb-4 mt-8 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {list.length} result{list.length === 1 ? "" : "s"}
          </p>
          <Select value={sort} onValueChange={(v) => set({ sort: v as Sort })}>
            <SelectTrigger className="h-9 w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(SORTS).map(([k, l]) => (
                <SelectItem key={k} value={k}>
                  {l}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {list.length === 0 ? (
          <div className="rounded-lg border border-dashed p-16 text-center text-sm text-muted-foreground">
            No models match these filters.
          </div>
        ) : (
          <>
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="min-w-[220px]">Model</TableHead>
                    <TableHead className="min-w-[180px]">ID</TableHead>
                    <SortableHead
                      label="Input / M"
                      dir={columnDir("input")}
                      onClick={() => toggleColumnSort("input")}
                    />
                    <SortableHead
                      label="Output / M"
                      dir={columnDir("output")}
                      onClick={() => toggleColumnSort("output")}
                    />
                    <SortableHead
                      label="Context"
                      dir={columnDir("context")}
                      onClick={() => toggleColumnSort("context")}
                    />
                    <TableHead>Tags</TableHead>
                    <TableHead className="text-right"> </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {list.slice(0, shown).map((m) => (
                    <ModelRow key={m.id} m={m} />
                  ))}
                </TableBody>
              </Table>
            </div>
            {shown < list.length && (
              <div className="mt-8 text-center">
                <button
                  onClick={() => setShown((s) => s + PAGE)}
                  className="rounded-md border px-6 py-2 text-sm hover:bg-accent"
                >
                  Show more ({list.length - shown} left)
                </button>
              </div>
            )}
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

function SortableHead({
  label,
  dir,
  onClick,
}: {
  label: string;
  dir: "asc" | "desc" | null;
  onClick: () => void;
}) {
  return (
    <TableHead
      className="cursor-pointer select-none text-right hover:text-foreground"
      onClick={onClick}
      aria-sort={dir === "asc" ? "ascending" : dir === "desc" ? "descending" : "none"}
    >
      <span className="inline-flex items-center justify-end gap-1">
        {label}
        {dir === "asc" ? (
          <ArrowUp className="h-3 w-3" />
        ) : dir === "desc" ? (
          <ArrowDown className="h-3 w-3" />
        ) : (
          <ArrowUpDown className={cn("h-3 w-3 opacity-40")} />
        )}
      </span>
    </TableHead>
  );
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 md:flex-row md:items-start">
      <p className="w-20 shrink-0 pt-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function Pill({
  active,
  disabled,
  onClick,
  children,
}: {
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center rounded-full border px-3 py-1 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${active ? "border-foreground bg-foreground text-background [&_span]:text-background/70" : "hover:border-foreground/40"}`}
    >
      {children}
    </button>
  );
}

function StatusBadges({ m }: { m: CatalogModel }) {
  const discount = Number(m.discount_pct);
  return (
    <>
      {m.status_tag === "new" && (
        <span className="rounded bg-success/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-success">
          New
        </span>
      )}
      {m.status_tag === "deprecated" && (
        <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-muted-foreground">
          Deprecated
        </span>
      )}
      {m.status_tag === "beta" && (
        <span className="rounded bg-brand/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-brand">
          Beta
        </span>
      )}
      {discount > 0 && (
        <span className="rounded bg-destructive/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-destructive">
          -{discount}%
        </span>
      )}
      {isFree(m) && (
        <span className="rounded bg-success/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-success">
          Free
        </span>
      )}
    </>
  );
}

function ModelRow({ m }: { m: CatalogModel }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(m.id);
    setCopied(true);
    toast.success(`Copied ${m.id}`);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <TableRow>
      <TableCell>
        <div className="flex items-center gap-3">
          <ProviderLogo name={m.provider_label ?? "Other"} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-medium">{m.display_name}</span>
              <StatusBadges m={m} />
            </div>
            <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
              {m.provider_label ?? "Other"}
            </p>
          </div>
        </div>
      </TableCell>
      <TableCell>
        <button
          onClick={copy}
          className="group flex max-w-full items-center gap-1 font-mono text-[11px] text-muted-foreground hover:text-foreground"
          aria-label={`Copy model ID ${m.id}`}
        >
          <span className="truncate">{m.id}</span>
          {copied ? (
            <Check className="h-3 w-3 shrink-0 text-success" />
          ) : (
            <Copy className="h-3 w-3 shrink-0 opacity-60 group-hover:opacity-100" />
          )}
        </button>
      </TableCell>
      <TableCell className="text-right font-mono text-sm">
        {fmtPrice(m.input_price_per_m)}
      </TableCell>
      <TableCell className="text-right font-mono text-sm">
        {fmtPrice(m.output_price_per_m)}
      </TableCell>
      <TableCell className="text-right font-mono text-sm">{fmtCtx(m.context_window)}</TableCell>
      <TableCell>
        <div className="flex flex-wrap gap-1">
          {m.tags.slice(0, 3).map((t) => (
            <span
              key={t}
              className="rounded border px-1.5 py-0.5 font-mono text-[9px] uppercase text-muted-foreground"
            >
              {t}
            </span>
          ))}
        </div>
      </TableCell>
      <TableCell className="text-right">
        {isChatModel(m.tags) ? (
          <Link
            to="/playground"
            search={{ model: m.id }}
            className="inline-flex items-center gap-1 text-xs text-brand hover:underline"
          >
            <MessageSquare className="h-3 w-3" />
            Playground
          </Link>
        ) : (
          <span className="text-xs text-muted-foreground">API only</span>
        )}
      </TableCell>
    </TableRow>
  );
}
