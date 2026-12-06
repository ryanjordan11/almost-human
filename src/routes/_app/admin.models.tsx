import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Pencil,
  Plus,
  Search,
  Trash2,
  SlidersHorizontal,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Empty, PageHeader } from "@/components/PageHeader";
import { pricePerMillion } from "@/lib/billing";

/** Back-solve the margin % needed to hit a target customer price, given upstream cost. */
function marginFromPrice(price: number, cost: number): number {
  if (cost <= 0) return 0;
  return Math.round((price / cost - 1) * 10000) / 100;
}

export const Route = createFileRoute("/_app/admin/models")({ component: AdminModels });

type Row = Database["public"]["Tables"]["model_routes"]["Row"];
type Form = {
  id?: string;
  alias: string;
  display_name: string;
  provider_label: string;
  upstream_model: string;
  provider_id: string;
  description: string;
  context_window: string;
  max_output_tokens: string;
  tags: string;
  cost_input_per_m: number;
  cost_output_per_m: number;
  margin_pct: number;
  is_public: boolean;
  is_featured: boolean;
  sort_order: number;
};
const DEFAULT = "default";
const FEATURED_LIMIT = 12;
const blank: Form = {
  alias: "",
  display_name: "",
  provider_label: "",
  upstream_model: "",
  provider_id: DEFAULT,
  description: "",
  context_window: "",
  max_output_tokens: "",
  tags: "",
  cost_input_per_m: 0,
  cost_output_per_m: 0,
  margin_pct: 30,
  is_public: true,
  is_featured: false,
  sort_order: 0,
};

const toForm = (r: Row): Form => ({
  id: r.id,
  alias: r.alias,
  display_name: r.display_name ?? "",
  provider_label: r.provider_label ?? "",
  upstream_model: r.upstream_model,
  provider_id: r.provider_id ?? DEFAULT,
  description: r.description ?? "",
  context_window: r.context_window?.toString() ?? "",
  max_output_tokens: r.max_output_tokens?.toString() ?? "",
  tags: r.tags.join(", "),
  cost_input_per_m: Number(r.cost_input_per_m),
  cost_output_per_m: Number(r.cost_output_per_m),
  margin_pct: Number(r.margin_pct),
  is_public: r.is_public,
  is_featured: r.is_featured,
  sort_order: r.sort_order,
});

function AdminModels() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({
    queryKey: ["routes"],
    queryFn: async () =>
      (await supabase.from("model_routes").select("*").order("sort_order").order("alias")).data ??
      [],
  });
  const { data: providers = [] } = useQuery({
    queryKey: ["providers"],
    queryFn: async () =>
      (await supabase.from("upstream_providers").select("*").order("created_at")).data ?? [],
  });
  const [f, setF] = useState<Form | null>(null);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkMode, setBulkMode] = useState<"set" | "adjust" | "reset-zero" | "reset-default">(
    "set",
  );
  const [bulkValue, setBulkValue] = useState(10);
  const [bulkSaving, setBulkSaving] = useState(false);
  type SortKey = "model" | "upstream" | "costIn" | "costOut" | "margin" | "priceIn" | "priceOut";
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const refresh = () => qc.invalidateQueries({ queryKey: ["routes"] });

  const rows = useMemo(() => {
    const q = search.toLowerCase().trim();
    let list = data;
    if (q) {
      list = data.filter((r) => {
        const providerName = providers.find((p) => p.id === r.provider_id)?.name || "";
        return (
          (r.display_name || "").toLowerCase().includes(q) ||
          (r.alias || "").toLowerCase().includes(q) ||
          (r.provider_label || "").toLowerCase().includes(q) ||
          providerName.toLowerCase().includes(q)
        );
      });
    }
    if (!sortKey) return list;
    const sorted = [...list];
    const dir = sortDir === "asc" ? 1 : -1;
    sorted.sort((a, b) => {
      switch (sortKey) {
        case "model": {
          const an = (a.display_name || a.alias || "").toLowerCase();
          const bn = (b.display_name || b.alias || "").toLowerCase();
          if (an !== bn) return an.localeCompare(bn) * dir;
          return (a.alias || "").toLowerCase().localeCompare((b.alias || "").toLowerCase()) * dir;
        }
        case "upstream": {
          const ap = (
            a.provider_label ||
            providers.find((p) => p.id === a.provider_id)?.name ||
            ""
          ).toLowerCase();
          const bp = (
            b.provider_label ||
            providers.find((p) => p.id === b.provider_id)?.name ||
            ""
          ).toLowerCase();
          if (ap !== bp) return ap.localeCompare(bp) * dir;
          return (
            (a.upstream_model || "")
              .toLowerCase()
              .localeCompare((b.upstream_model || "").toLowerCase()) * dir
          );
        }
        case "costIn":
          return (Number(a.cost_input_per_m) - Number(b.cost_input_per_m)) * dir;
        case "costOut":
          return (Number(a.cost_output_per_m) - Number(b.cost_output_per_m)) * dir;
        case "margin":
          return (Number(a.margin_pct) - Number(b.margin_pct)) * dir;
        case "priceIn":
          return (
            (pricePerMillion(a.cost_input_per_m, a.margin_pct) -
              pricePerMillion(b.cost_input_per_m, b.margin_pct)) *
            dir
          );
        case "priceOut":
          return (
            (pricePerMillion(a.cost_output_per_m, a.margin_pct) -
              pricePerMillion(b.cost_output_per_m, b.margin_pct)) *
            dir
          );
        default:
          return 0;
      }
    });
    return sorted;
  }, [data, providers, search, sortKey, sortDir]);

  const selectedRows = data.filter((r) => selected.has(r.id));
  const allVisibleSelected = rows.length > 0 && rows.every((r) => selected.has(r.id));

  function toggleSelected(id: string, checked: boolean) {
    setSelected((current) => {
      const next = new Set(current);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function previewMargin(margin: number) {
    if (bulkMode === "set") return Math.max(0, bulkValue);
    if (bulkMode === "adjust") return Math.max(0, Number(margin) + bulkValue);
    if (bulkMode === "reset-zero") return 0;
    return 30;
  }

  async function applyBulkPricing() {
    if (!selectedRows.length) return;
    setBulkSaving(true);
    const results = await Promise.all(
      selectedRows.map((r) =>
        supabase
          .from("model_routes")
          .update({ margin_pct: previewMargin(Number(r.margin_pct)) })
          .eq("id", r.id),
      ),
    );
    const error = results.find((result) => result.error)?.error;
    setBulkSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(
      `Updated pricing for ${selectedRows.length} ${selectedRows.length === 1 ? "model" : "models"}`,
    );
    setSelected(new Set());
    setBulkOpen(false);
    refresh();
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!f) return;
    if (f.is_featured) {
      const featuredCount = data.filter((r) => r.is_featured && r.id !== f.id).length;
      if (featuredCount >= FEATURED_LIMIT) {
        toast.error(`You can feature up to ${FEATURED_LIMIT} models. Unfeature one first.`);
        return;
      }
    }
    const row = {
      alias: f.alias.trim(),
      display_name: f.display_name || null,
      provider_label: f.provider_label || null,
      upstream_model: f.upstream_model.trim(),
      provider_id: f.provider_id === DEFAULT ? null : f.provider_id,
      description: f.description || null,
      context_window: f.context_window ? Number(f.context_window) : null,
      max_output_tokens: f.max_output_tokens ? Number(f.max_output_tokens) : null,
      tags: f.tags
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
      cost_input_per_m: f.cost_input_per_m,
      cost_output_per_m: f.cost_output_per_m,
      margin_pct: f.margin_pct,
      is_public: f.is_public,
      is_featured: f.is_featured,
      sort_order: f.sort_order,
    };
    const { error } = f.id
      ? await supabase.from("model_routes").update(row).eq("id", f.id)
      : await supabase.from("model_routes").insert(row);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Saved");
    setF(null);
    refresh();
  }

  return (
    <div className="max-w-6xl">
      <PageHeader
        title="Models & pricing"
        description="Your public catalog. Customer price = upstream cost × (1 + margin)."
        action={
          <Button size="sm" onClick={() => setF({ ...blank })}>
            <Plus className="mr-1 h-4 w-4" />
            Add model
          </Button>
        }
      />
      <div className="mb-4 mt-6 flex flex-wrap items-center gap-2">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by model or provider..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-9"
          />
        </div>
        {(search || sortKey) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearch("");
              setSortKey(null);
              setSortDir("asc");
            }}
          >
            Clear
          </Button>
        )}
        <Button
          variant="outline"
          size="sm"
          disabled={!selectedRows.length}
          onClick={() => setBulkOpen(true)}
        >
          <SlidersHorizontal className="mr-1 h-4 w-4" />
          Bulk pricing{selectedRows.length ? ` (${selectedRows.length})` : ""}
        </Button>
        <div className="ml-auto text-xs text-muted-foreground">
          {rows.length} {rows.length === 1 ? "model" : "models"}
        </div>
      </div>
      {rows.length === 0 ? (
        <Empty>No models match.</Empty>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b text-left font-mono text-xs uppercase text-muted-foreground">
              <tr>
                <th className="w-10 p-3">
                  <Checkbox
                    aria-label="Select visible models"
                    checked={allVisibleSelected}
                    onCheckedChange={(checked) => {
                      setSelected((current) => {
                        const next = new Set(current);
                        rows.forEach((r) =>
                          checked === true ? next.add(r.id) : next.delete(r.id),
                        );
                        return next;
                      });
                    }}
                  />
                </th>
                <th
                  className="p-2 cursor-pointer select-none hover:text-foreground"
                  onClick={() => {
                    if (sortKey === "model") setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                    else {
                      setSortKey("model");
                      setSortDir("asc");
                    }
                  }}
                >
                  <span className="flex items-center gap-1">
                    Model
                    {sortKey === "model" ? (
                      sortDir === "asc" ? (
                        <ArrowUp className="h-3 w-3" />
                      ) : (
                        <ArrowDown className="h-3 w-3" />
                      )
                    ) : (
                      <ArrowUpDown className="h-3 w-3 opacity-40" />
                    )}
                  </span>
                </th>
                <th
                  className="p-2 text-right cursor-pointer select-none hover:text-foreground"
                  onClick={() => {
                    if (sortKey === "costIn") setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                    else {
                      setSortKey("costIn");
                      setSortDir("asc");
                    }
                  }}
                >
                  <span className="flex items-center justify-end gap-1">
                    Cost in{" "}
                    {sortKey === "costIn" ? (
                      sortDir === "asc" ? (
                        <ArrowUp className="h-3 w-3" />
                      ) : (
                        <ArrowDown className="h-3 w-3" />
                      )
                    ) : (
                      <ArrowUpDown className="h-3 w-3 opacity-40" />
                    )}
                  </span>
                </th>
                <th
                  className="p-2 text-right cursor-pointer select-none hover:text-foreground"
                  onClick={() => {
                    if (sortKey === "costOut") setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                    else {
                      setSortKey("costOut");
                      setSortDir("asc");
                    }
                  }}
                >
                  <span className="flex items-center justify-end gap-1">
                    Cost out{" "}
                    {sortKey === "costOut" ? (
                      sortDir === "asc" ? (
                        <ArrowUp className="h-3 w-3" />
                      ) : (
                        <ArrowDown className="h-3 w-3" />
                      )
                    ) : (
                      <ArrowUpDown className="h-3 w-3 opacity-40" />
                    )}
                  </span>
                </th>
                <th
                  className="p-2 text-right cursor-pointer select-none hover:text-foreground"
                  onClick={() => {
                    if (sortKey === "margin") setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                    else {
                      setSortKey("margin");
                      setSortDir("asc");
                    }
                  }}
                >
                  <span className="flex items-center justify-end gap-1">
                    Margin{" "}
                    {sortKey === "margin" ? (
                      sortDir === "asc" ? (
                        <ArrowUp className="h-3 w-3" />
                      ) : (
                        <ArrowDown className="h-3 w-3" />
                      )
                    ) : (
                      <ArrowUpDown className="h-3 w-3 opacity-40" />
                    )}
                  </span>
                </th>
                <th
                  className="p-2 text-right cursor-pointer select-none hover:text-foreground"
                  onClick={() => {
                    if (sortKey === "priceIn") setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                    else {
                      setSortKey("priceIn");
                      setSortDir("asc");
                    }
                  }}
                >
                  <span className="flex items-center justify-end gap-1">
                    Price in{" "}
                    {sortKey === "priceIn" ? (
                      sortDir === "asc" ? (
                        <ArrowUp className="h-3 w-3" />
                      ) : (
                        <ArrowDown className="h-3 w-3" />
                      )
                    ) : (
                      <ArrowUpDown className="h-3 w-3 opacity-40" />
                    )}
                  </span>
                </th>
                <th
                  className="p-2 text-right cursor-pointer select-none hover:text-foreground"
                  onClick={() => {
                    if (sortKey === "priceOut") setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                    else {
                      setSortKey("priceOut");
                      setSortDir("asc");
                    }
                  }}
                >
                  <span className="flex items-center justify-end gap-1">
                    Price out{" "}
                    {sortKey === "priceOut" ? (
                      sortDir === "asc" ? (
                        <ArrowUp className="h-3 w-3" />
                      ) : (
                        <ArrowDown className="h-3 w-3" />
                      )
                    ) : (
                      <ArrowUpDown className="h-3 w-3 opacity-40" />
                    )}
                  </span>
                </th>
                <th className="p-2">Public</th>
                <th className="p-2">Featured</th>
                <th className="p-2">Active</th>
                <th />
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="p-2">
                    <Checkbox
                      aria-label={`Select ${r.alias}`}
                      checked={selected.has(r.id)}
                      onCheckedChange={(checked) => toggleSelected(r.id, checked === true)}
                    />
                  </td>
                  <td className="p-2">
                    <p className="font-medium">{r.display_name ?? r.alias}</p>
                    <p className="font-mono text-xs text-muted-foreground">{r.alias}</p>
                    <p className="text-xs text-muted-foreground">
                      {r.provider_id
                        ? (providers.find((p) => p.id === r.provider_id)?.name ?? "Custom upstream")
                        : (providers.find((p) => p.is_default)?.name ?? "AI Hub Mix")}
                    </p>
                  </td>
                  <td className="w-[72px] p-2 text-right">
                    <InlineNumber
                      ariaLabel={`Cost in for ${r.alias}`}
                      value={Number(r.cost_input_per_m)}
                      display={`$${Number(r.cost_input_per_m)}`}
                      onCommit={async (v) => {
                        await supabase
                          .from("model_routes")
                          .update({ cost_input_per_m: v })
                          .eq("id", r.id);
                        refresh();
                      }}
                    />
                  </td>
                  <td className="w-[72px] p-2 text-right">
                    <InlineNumber
                      ariaLabel={`Cost out for ${r.alias}`}
                      value={Number(r.cost_output_per_m)}
                      display={`$${Number(r.cost_output_per_m)}`}
                      onCommit={async (v) => {
                        await supabase
                          .from("model_routes")
                          .update({ cost_output_per_m: v })
                          .eq("id", r.id);
                        refresh();
                      }}
                    />
                  </td>
                  <td className="w-[56px] p-2 text-right">
                    <InlineNumber
                      ariaLabel={`Margin for ${r.alias}`}
                      value={Number(r.margin_pct)}
                      display={`${Number(r.margin_pct)}%`}
                      onCommit={async (v) => {
                        await supabase
                          .from("model_routes")
                          .update({ margin_pct: v })
                          .eq("id", r.id);
                        refresh();
                      }}
                    />
                  </td>
                  <td className="w-[88px] p-2 text-right text-brand">
                    <InlineNumber
                      ariaLabel={`Price in for ${r.alias}`}
                      value={pricePerMillion(r.cost_input_per_m, r.margin_pct)}
                      display={`$${pricePerMillion(r.cost_input_per_m, r.margin_pct)}`}
                      onCommit={async (v) => {
                        if (Number(r.cost_input_per_m) <= 0) {
                          toast.error("Set a non-zero cost first.");
                          return;
                        }
                        await supabase
                          .from("model_routes")
                          .update({ margin_pct: marginFromPrice(v, Number(r.cost_input_per_m)) })
                          .eq("id", r.id);
                        refresh();
                      }}
                    />
                  </td>
                  <td className="w-[88px] p-2 text-right text-brand">
                    <InlineNumber
                      ariaLabel={`Price out for ${r.alias}`}
                      value={pricePerMillion(r.cost_output_per_m, r.margin_pct)}
                      display={`$${pricePerMillion(r.cost_output_per_m, r.margin_pct)}`}
                      onCommit={async (v) => {
                        if (Number(r.cost_output_per_m) <= 0) {
                          toast.error("Set a non-zero cost first.");
                          return;
                        }
                        await supabase
                          .from("model_routes")
                          .update({ margin_pct: marginFromPrice(v, Number(r.cost_output_per_m)) })
                          .eq("id", r.id);
                        refresh();
                      }}
                    />
                  </td>
                  <td className="p-2">
                    <Switch
                      checked={r.is_public}
                      onCheckedChange={async (v) => {
                        await supabase.from("model_routes").update({ is_public: v }).eq("id", r.id);
                        refresh();
                      }}
                    />
                  </td>
                  <td className="p-2">
                    <Switch
                      checked={r.is_featured}
                      onCheckedChange={async (v) => {
                        if (v && data.filter((x) => x.is_featured).length >= FEATURED_LIMIT) {
                          toast.error(
                            `You can feature up to ${FEATURED_LIMIT} models. Unfeature one first.`,
                          );
                          return;
                        }
                        await supabase
                          .from("model_routes")
                          .update({ is_featured: v })
                          .eq("id", r.id);
                        refresh();
                      }}
                    />
                  </td>
                  <td className="p-2">
                    <Switch
                      checked={r.is_active}
                      onCheckedChange={async (v) => {
                        await supabase.from("model_routes").update({ is_active: v }).eq("id", r.id);
                        refresh();
                      }}
                    />
                  </td>
                  <td className="whitespace-nowrap p-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label="Edit"
                      onClick={() => setF(toForm(r))}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label="Delete"
                      onClick={async () => {
                        if (confirm(`Delete ${r.alias}?`)) {
                          await supabase.from("model_routes").delete().eq("id", r.id);
                          refresh();
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Dialog open={!!f} onOpenChange={(o) => !o && setF(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{f?.id ? "Edit model" : "Add model"}</DialogTitle>
          </DialogHeader>
          {f && (
            <form onSubmit={save} className="grid gap-4 md:grid-cols-2">
              <Field label="Model ID (what customers send)">
                <Input
                  required
                  value={f.alias}
                  onChange={(e) => setF({ ...f, alias: e.target.value })}
                  placeholder="openai/gpt-4o-mini"
                />
              </Field>
              <Field label="Display name">
                <Input
                  value={f.display_name}
                  onChange={(e) => setF({ ...f, display_name: e.target.value })}
                  placeholder="GPT-4o mini"
                />
              </Field>
              <Field label="Upstream model">
                <Input
                  required
                  value={f.upstream_model}
                  onChange={(e) => setF({ ...f, upstream_model: e.target.value })}
                  placeholder="gpt-4o-mini"
                />
              </Field>
              <Field label="Upstream">
                <Select value={f.provider_id} onValueChange={(v) => setF({ ...f, provider_id: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={DEFAULT}>Default upstream</SelectItem>
                    {providers.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Maker label">
                <Input
                  value={f.provider_label}
                  onChange={(e) => setF({ ...f, provider_label: e.target.value })}
                  placeholder="OpenAI"
                />
              </Field>
              <Field label="Tags (comma separated)">
                <Input
                  value={f.tags}
                  onChange={(e) => setF({ ...f, tags: e.target.value })}
                  placeholder="coding, reasoning, vision, fast, long-context"
                />
              </Field>
              <Field label="Context window (tokens)">
                <Input
                  type="number"
                  value={f.context_window}
                  onChange={(e) => setF({ ...f, context_window: e.target.value })}
                />
              </Field>
              <Field label="Max output tokens">
                <Input
                  type="number"
                  value={f.max_output_tokens}
                  onChange={(e) => setF({ ...f, max_output_tokens: e.target.value })}
                />
              </Field>
              <Field label="Upstream cost / 1M input ($)">
                <Input
                  type="number"
                  step="any"
                  value={f.cost_input_per_m}
                  onChange={(e) => setF({ ...f, cost_input_per_m: Number(e.target.value) })}
                />
              </Field>
              <Field label="Upstream cost / 1M output ($)">
                <Input
                  type="number"
                  step="any"
                  value={f.cost_output_per_m}
                  onChange={(e) => setF({ ...f, cost_output_per_m: Number(e.target.value) })}
                />
              </Field>
              <Field label="Margin (%)">
                <Input
                  type="number"
                  step="any"
                  value={f.margin_pct}
                  onChange={(e) => setF({ ...f, margin_pct: Number(e.target.value) })}
                />
              </Field>
              <Field label="Sort order">
                <Input
                  type="number"
                  value={f.sort_order}
                  onChange={(e) => setF({ ...f, sort_order: Number(e.target.value) })}
                />
              </Field>
              <div className="md:col-span-2">
                <Field label="Description">
                  <Textarea
                    rows={3}
                    value={f.description}
                    onChange={(e) => setF({ ...f, description: e.target.value })}
                  />
                </Field>
              </div>
              <p className="text-sm text-muted-foreground md:col-span-2">
                Customer price:{" "}
                <span className="font-mono text-brand">
                  ${pricePerMillion(f.cost_input_per_m, f.margin_pct)}
                </span>{" "}
                in /{" "}
                <span className="font-mono text-brand">
                  ${pricePerMillion(f.cost_output_per_m, f.margin_pct)}
                </span>{" "}
                out per 1M tokens
              </p>
              <label className="flex items-center gap-2 text-sm">
                <Switch
                  checked={f.is_public}
                  onCheckedChange={(v) => setF({ ...f, is_public: v })}
                />
                Show in public catalog
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Switch
                  checked={f.is_featured}
                  onCheckedChange={(v) => setF({ ...f, is_featured: v })}
                />
                Featured on homepage
              </label>
              <div className="flex justify-end md:col-span-2">
                <Button>Save</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
      <Dialog open={bulkOpen} onOpenChange={setBulkOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Bulk pricing</DialogTitle>
            <p className="text-sm text-muted-foreground">
              Preview and apply a margin change to {selectedRows.length} selected{" "}
              {selectedRows.length === 1 ? "model" : "models"}.
            </p>
          </DialogHeader>
          <div className="grid gap-4">
            <Field label="Action">
              <Select
                value={bulkMode}
                onValueChange={(value) => setBulkMode(value as typeof bulkMode)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="set">Set margin to</SelectItem>
                  <SelectItem value="adjust">Increase / decrease margin by</SelectItem>
                  <SelectItem value="reset-zero">Reset margin to zero</SelectItem>
                  <SelectItem value="reset-default">Reset to platform default (30%)</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            {(bulkMode === "set" || bulkMode === "adjust") && (
              <Field
                label={
                  bulkMode === "set"
                    ? "Margin (%)"
                    : "Change in percentage points (use a negative number to decrease)"
                }
              >
                <Input
                  type="number"
                  step="any"
                  value={bulkValue}
                  onChange={(e) => setBulkValue(Number(e.target.value))}
                />
              </Field>
            )}
            <div className="rounded-md border">
              <div className="border-b bg-muted/50 px-3 py-2 text-xs font-medium uppercase text-muted-foreground">
                Preview
              </div>
              <div className="max-h-56 divide-y overflow-y-auto">
                {selectedRows.map((r) => (
                  <div key={r.id} className="flex items-center justify-between px-3 py-2 text-sm">
                    <span className="min-w-0 truncate">{r.display_name ?? r.alias}</span>
                    <span className="ml-4 whitespace-nowrap font-mono text-xs">
                      <span className="text-muted-foreground">{Number(r.margin_pct)}%</span> →{" "}
                      <span className="text-brand">{previewMargin(Number(r.margin_pct))}%</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Margin is applied on top of upstream cost. Changes affect customer pricing
              immediately.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setBulkOpen(false)}>
                Cancel
              </Button>
              <Button disabled={bulkSaving || !selectedRows.length} onClick={applyBulkPricing}>
                {bulkSaving ? "Applying..." : "Apply pricing"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

/** Click-to-edit numeric cell. Shows `display`, click turns it into an input, Enter/blur commits. */
function InlineNumber({
  value,
  display,
  onCommit,
  align = "right",
  ariaLabel,
}: {
  value: number;
  display: string;
  onCommit: (next: number) => void | Promise<void>;
  step?: string | number;
  align?: "left" | "right";
  ariaLabel: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));

  function start() {
    setDraft(String(value));
    setEditing(true);
  }
  async function commit() {
    setEditing(false);
    const next = Number(draft);
    if (Number.isFinite(next) && next !== value) await onCommit(next);
  }

  if (editing) {
    return (
      <input
        autoFocus
        type="text"
        inputMode="decimal"
        aria-label={ariaLabel}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            void commit();
          }
          if (e.key === "Escape") {
            e.preventDefault();
            setEditing(false);
          }
        }}
        className={`w-full min-w-0 rounded border bg-background px-1.5 py-0.5 font-mono text-xs outline-none focus:border-brand ${align === "right" ? "text-right" : "text-left"}`}
      />
    );
  }
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={start}
      className={`w-full cursor-text rounded px-1.5 py-0.5 font-mono text-xs hover:bg-white/10 ${align === "right" ? "text-right" : "text-left"}`}
    >
      {display}
    </button>
  );
}
