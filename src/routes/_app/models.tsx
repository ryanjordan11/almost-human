import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Empty, PageHeader, meta } from "@/components/PageHeader";

export const Route = createFileRoute("/_app/models")({
  head: () => meta("Model routing", "Map your own model names to upstream models, providers and prices."),
  component: Models,
});

const DEFAULT_UPSTREAM = "default";

function Models() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["routes"],
    queryFn: async () => (await supabase.from("model_routes").select("*").order("alias")).data ?? [],
  });
  const { data: providers } = useQuery({
    queryKey: ["providers"],
    queryFn: async () => (await supabase.from("upstream_providers").select("*").order("created_at")).data ?? [],
  });
  const [f, setF] = useState({ alias: "", upstream_model: "", provider: DEFAULT_UPSTREAM, inp: 1, out: 2 });
  const refresh = () => qc.invalidateQueries({ queryKey: ["routes"] });

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("model_routes").insert({
      alias: f.alias,
      upstream_model: f.upstream_model,
      provider_id: f.provider === DEFAULT_UPSTREAM ? null : f.provider,
      input_price_per_1k: f.inp,
      output_price_per_1k: f.out,
    });
    if (error) { toast.error(error.message); return; }
    setF({ ...f, alias: "", upstream_model: "" });
    refresh();
  }
  async function update(id: string, patch: { input_price_per_1k?: number; output_price_per_1k?: number; is_active?: boolean }) {
    await supabase.from("model_routes").update(patch).eq("id", id);
    refresh();
  }
  const pname = (id: string | null) => (id ? providers?.find((p) => p.id === id)?.name ?? "?" : "default upstream");

  return (
    <div className="max-w-5xl">
      <PageHeader title="Model routing" description="Clients call the alias; the gateway forwards to the upstream model. Prices are credits per 1K tokens. Unrouted names pass through to the default upstream at 1 credit / 1K." />
      <form onSubmit={add} className="mb-8 grid gap-4 rounded border bg-card p-5 md:grid-cols-[1.2fr_1.2fr_1.2fr_0.6fr_0.6fr_auto] md:items-end">
        <div className="space-y-2"><Label>Alias</Label><Input required placeholder="fast" value={f.alias} onChange={(e) => setF({ ...f, alias: e.target.value })} /></div>
        <div className="space-y-2"><Label>Upstream model</Label><Input required placeholder="gpt-4o-mini" value={f.upstream_model} onChange={(e) => setF({ ...f, upstream_model: e.target.value })} /></div>
        <div className="space-y-2">
          <Label>Upstream</Label>
          <Select value={f.provider} onValueChange={(v) => setF({ ...f, provider: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={DEFAULT_UPSTREAM}>Default upstream</SelectItem>
              {providers?.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2"><Label>In / 1K</Label><Input type="number" step="any" value={f.inp} onChange={(e) => setF({ ...f, inp: Number(e.target.value) })} /></div>
        <div className="space-y-2"><Label>Out / 1K</Label><Input type="number" step="any" value={f.out} onChange={(e) => setF({ ...f, out: Number(e.target.value) })} /></div>
        <Button>Add</Button>
      </form>
      {!data?.length ? (
        <Empty>No routes yet.</Empty>
      ) : (
        <div className="divide-y rounded border">
          {data.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center gap-4 p-4">
              <div className="min-w-0 flex-1 font-mono text-sm">
                <span className="text-primary">{r.alias}</span> <span className="text-muted-foreground">→</span> {r.upstream_model}
                <p className="text-xs text-muted-foreground">via {pname(r.provider_id)}</p>
              </div>
              <Input className="h-8 w-20" type="number" step="any" defaultValue={Number(r.input_price_per_1k)} onBlur={(e) => update(r.id, { input_price_per_1k: Number(e.target.value) })} aria-label="Input price" />
              <Input className="h-8 w-20" type="number" step="any" defaultValue={Number(r.output_price_per_1k)} onBlur={(e) => update(r.id, { output_price_per_1k: Number(e.target.value) })} aria-label="Output price" />
              <Switch checked={r.is_active} onCheckedChange={(v) => update(r.id, { is_active: v })} />
              <Button size="icon" variant="ghost" aria-label="Delete" onClick={async () => { await supabase.from("model_routes").delete().eq("id", r.id); refresh(); }}><Trash2 className="h-4 w-4" /></Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
