import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Empty, PageHeader } from "@/components/PageHeader";
import { pricePerMillion } from "@/lib/billing";

export const Route = createFileRoute("/_app/admin/models")({ component: AdminModels });

type Row = Database["public"]["Tables"]["model_routes"]["Row"];
type Form = {
  id?: string; alias: string; display_name: string; provider_label: string; upstream_model: string; provider_id: string;
  description: string; context_window: string; max_output_tokens: string; tags: string;
  cost_input_per_m: number; cost_output_per_m: number; margin_pct: number; is_public: boolean; sort_order: number;
};
const DEFAULT = "default";
const blank: Form = { alias: "", display_name: "", provider_label: "", upstream_model: "", provider_id: DEFAULT, description: "", context_window: "", max_output_tokens: "", tags: "", cost_input_per_m: 0, cost_output_per_m: 0, margin_pct: 30, is_public: true, sort_order: 0 };

const toForm = (r: Row): Form => ({
  id: r.id, alias: r.alias, display_name: r.display_name ?? "", provider_label: r.provider_label ?? "", upstream_model: r.upstream_model,
  provider_id: r.provider_id ?? DEFAULT, description: r.description ?? "", context_window: r.context_window?.toString() ?? "",
  max_output_tokens: r.max_output_tokens?.toString() ?? "", tags: r.tags.join(", "), cost_input_per_m: Number(r.cost_input_per_m),
  cost_output_per_m: Number(r.cost_output_per_m), margin_pct: Number(r.margin_pct), is_public: r.is_public, sort_order: r.sort_order,
});

function AdminModels() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({
    queryKey: ["routes"],
    queryFn: async () => (await supabase.from("model_routes").select("*").order("sort_order").order("alias")).data ?? [],
  });
  const { data: providers = [] } = useQuery({
    queryKey: ["providers"],
    queryFn: async () => (await supabase.from("upstream_providers").select("*").order("created_at")).data ?? [],
  });
  const [f, setF] = useState<Form | null>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: ["routes"] });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!f) return;
    const row = {
      alias: f.alias.trim(), display_name: f.display_name || null, provider_label: f.provider_label || null, upstream_model: f.upstream_model.trim(),
      provider_id: f.provider_id === DEFAULT ? null : f.provider_id, description: f.description || null,
      context_window: f.context_window ? Number(f.context_window) : null, max_output_tokens: f.max_output_tokens ? Number(f.max_output_tokens) : null,
      tags: f.tags.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean),
      cost_input_per_m: f.cost_input_per_m, cost_output_per_m: f.cost_output_per_m, margin_pct: f.margin_pct, is_public: f.is_public, sort_order: f.sort_order,
    };
    const { error } = f.id ? await supabase.from("model_routes").update(row).eq("id", f.id) : await supabase.from("model_routes").insert(row);
    if (error) { toast.error(error.message); return; }
    toast.success("Saved");
    setF(null);
    refresh();
  }

  return (
    <div className="max-w-6xl">
      <PageHeader title="Models & pricing" description="Your public catalog. Customer price = upstream cost × (1 + margin)." action={<Button size="sm" onClick={() => setF({ ...blank })}><Plus className="mr-1 h-4 w-4" />Add model</Button>} />
      {data.length === 0 ? <Empty>No models yet.</Empty> : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left font-mono text-xs uppercase text-muted-foreground">
              <tr><th className="p-3">Model</th><th className="p-3">Upstream</th><th className="p-3 text-right">Cost in/out per 1M</th><th className="p-3 text-right">Margin</th><th className="p-3 text-right">Price in/out per 1M</th><th className="p-3">Public</th><th className="p-3">Active</th><th /></tr>
            </thead>
            <tbody className="divide-y">
              {data.map((r) => (
                <tr key={r.id}>
                  <td className="p-3"><p className="font-medium">{r.display_name ?? r.alias}</p><p className="font-mono text-xs text-muted-foreground">{r.alias}</p></td>
                  <td className="p-3 font-mono text-xs text-muted-foreground">{r.upstream_model}<br />{providers.find((p) => p.id === r.provider_id)?.name ?? "default"}</td>
                  <td className="p-3 text-right font-mono text-xs">${Number(r.cost_input_per_m)} / ${Number(r.cost_output_per_m)}</td>
                  <td className="p-3 text-right font-mono text-xs">{Number(r.margin_pct)}%</td>
                  <td className="p-3 text-right font-mono text-xs text-brand">${pricePerMillion(r.cost_input_per_m, r.margin_pct)} / ${pricePerMillion(r.cost_output_per_m, r.margin_pct)}</td>
                  <td className="p-3"><Switch checked={r.is_public} onCheckedChange={async (v) => { await supabase.from("model_routes").update({ is_public: v }).eq("id", r.id); refresh(); }} /></td>
                  <td className="p-3"><Switch checked={r.is_active} onCheckedChange={async (v) => { await supabase.from("model_routes").update({ is_active: v }).eq("id", r.id); refresh(); }} /></td>
                  <td className="whitespace-nowrap p-3">
                    <Button size="icon" variant="ghost" aria-label="Edit" onClick={() => setF(toForm(r))}><Pencil className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" aria-label="Delete" onClick={async () => { if (confirm(`Delete ${r.alias}?`)) { await supabase.from("model_routes").delete().eq("id", r.id); refresh(); } }}><Trash2 className="h-4 w-4" /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Dialog open={!!f} onOpenChange={(o) => !o && setF(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader><DialogTitle>{f?.id ? "Edit model" : "Add model"}</DialogTitle></DialogHeader>
          {f && (
            <form onSubmit={save} className="grid gap-4 md:grid-cols-2">
              <Field label="Model ID (what customers send)"><Input required value={f.alias} onChange={(e) => setF({ ...f, alias: e.target.value })} placeholder="openai/gpt-4o-mini" /></Field>
              <Field label="Display name"><Input value={f.display_name} onChange={(e) => setF({ ...f, display_name: e.target.value })} placeholder="GPT-4o mini" /></Field>
              <Field label="Upstream model"><Input required value={f.upstream_model} onChange={(e) => setF({ ...f, upstream_model: e.target.value })} placeholder="gpt-4o-mini" /></Field>
              <Field label="Upstream">
                <Select value={f.provider_id} onValueChange={(v) => setF({ ...f, provider_id: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value={DEFAULT}>Default upstream</SelectItem>{providers.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Maker label"><Input value={f.provider_label} onChange={(e) => setF({ ...f, provider_label: e.target.value })} placeholder="OpenAI" /></Field>
              <Field label="Tags (comma separated)"><Input value={f.tags} onChange={(e) => setF({ ...f, tags: e.target.value })} placeholder="coding, reasoning, vision, fast, long-context" /></Field>
              <Field label="Context window (tokens)"><Input type="number" value={f.context_window} onChange={(e) => setF({ ...f, context_window: e.target.value })} /></Field>
              <Field label="Max output tokens"><Input type="number" value={f.max_output_tokens} onChange={(e) => setF({ ...f, max_output_tokens: e.target.value })} /></Field>
              <Field label="Upstream cost / 1M input ($)"><Input type="number" step="any" value={f.cost_input_per_m} onChange={(e) => setF({ ...f, cost_input_per_m: Number(e.target.value) })} /></Field>
              <Field label="Upstream cost / 1M output ($)"><Input type="number" step="any" value={f.cost_output_per_m} onChange={(e) => setF({ ...f, cost_output_per_m: Number(e.target.value) })} /></Field>
              <Field label="Margin (%)"><Input type="number" step="any" value={f.margin_pct} onChange={(e) => setF({ ...f, margin_pct: Number(e.target.value) })} /></Field>
              <Field label="Sort order"><Input type="number" value={f.sort_order} onChange={(e) => setF({ ...f, sort_order: Number(e.target.value) })} /></Field>
              <div className="md:col-span-2"><Field label="Description"><Textarea rows={3} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field></div>
              <p className="text-sm text-muted-foreground md:col-span-2">Customer price: <span className="font-mono text-brand">${pricePerMillion(f.cost_input_per_m, f.margin_pct)}</span> in / <span className="font-mono text-brand">${pricePerMillion(f.cost_output_per_m, f.margin_pct)}</span> out per 1M tokens</p>
              <label className="flex items-center gap-2 text-sm"><Switch checked={f.is_public} onCheckedChange={(v) => setF({ ...f, is_public: v })} />Show in public catalog</label>
              <div className="flex justify-end md:col-span-2"><Button>Save</Button></div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label>{label}</Label>{children}</div>;
}
