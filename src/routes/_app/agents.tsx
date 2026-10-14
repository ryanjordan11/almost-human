import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Empty, PageHeader, meta } from "@/components/PageHeader";

export const Route = createFileRoute("/_app/agents")({
  head: () => meta("Agents", "Configure custom agents with system prompts, exposed as agent:<slug> models."),
  component: Agents,
});

function Agents() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["agents"],
    queryFn: async () => (await supabase.from("agents").select("*").order("slug")).data ?? [],
  });
  const [f, setF] = useState({ slug: "", model: "", description: "", system_prompt: "", temperature: "" });
  const refresh = () => qc.invalidateQueries({ queryKey: ["agents"] });

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("agents").insert({
      slug: f.slug.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
      model: f.model,
      description: f.description || null,
      system_prompt: f.system_prompt,
      temperature: f.temperature === "" ? null : Number(f.temperature),
    });
    if (error) { toast.error(error.message); return; }
    setF({ slug: "", model: "", description: "", system_prompt: "", temperature: "" });
    refresh();
  }

  return (
    <div className="max-w-4xl">
      <PageHeader title="Agents" description='Call an agent with model "agent:<slug>". Its system prompt is prepended and the request goes to its model (alias or upstream name).' />
      <form onSubmit={add} className="mb-8 space-y-4 rounded border bg-card p-5">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2"><Label>Slug</Label><Input required placeholder="support" value={f.slug} onChange={(e) => setF({ ...f, slug: e.target.value })} /></div>
          <div className="space-y-2"><Label>Model</Label><Input required placeholder="fast or gpt-4o" value={f.model} onChange={(e) => setF({ ...f, model: e.target.value })} /></div>
          <div className="space-y-2"><Label>Temperature</Label><Input type="number" step="0.1" min={0} max={2} placeholder="optional" value={f.temperature} onChange={(e) => setF({ ...f, temperature: e.target.value })} /></div>
        </div>
        <div className="space-y-2"><Label>Description</Label><Input value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></div>
        <div className="space-y-2"><Label>System prompt</Label><Textarea rows={5} value={f.system_prompt} onChange={(e) => setF({ ...f, system_prompt: e.target.value })} /></div>
        <Button>Create agent</Button>
      </form>
      {!data?.length ? (
        <Empty>No agents yet.</Empty>
      ) : (
        <div className="space-y-3">
          {data.map((a) => (
            <div key={a.id} className="rounded border bg-card p-4">
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <p className="font-mono text-sm"><span className="text-primary">agent:{a.slug}</span> <span className="text-muted-foreground">→ {a.model}</span></p>
                  {a.description && <p className="text-xs text-muted-foreground">{a.description}</p>}
                </div>
                <Switch checked={a.is_active} onCheckedChange={async (v) => { await supabase.from("agents").update({ is_active: v }).eq("id", a.id); refresh(); }} />
                <Button size="icon" variant="ghost" aria-label="Delete" onClick={async () => { await supabase.from("agents").delete().eq("id", a.id); refresh(); }}><Trash2 className="h-4 w-4" /></Button>
              </div>
              <Textarea
                className="mt-3 font-mono text-xs"
                rows={3}
                defaultValue={a.system_prompt}
                onBlur={async (e) => { if (e.target.value !== a.system_prompt) { await supabase.from("agents").update({ system_prompt: e.target.value }).eq("id", a.id); toast.success("Saved"); refresh(); } }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
