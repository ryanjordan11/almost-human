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
import { Badge } from "@/components/ui/badge";
import { Empty, PageHeader } from "@/components/PageHeader";

export const Route = createFileRoute("/_app/admin/providers")({ component: Providers });

function Providers() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["providers"],
    queryFn: async () =>
      (await supabase.from("upstream_providers").select("*").order("created_at")).data ?? [],
  });
  const [form, setForm] = useState({
    name: "AI Hub Mix",
    base_url: "https://aihubmix.com/v1",
    api_key: "",
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["providers"] });

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase
      .from("upstream_providers")
      .insert({ ...form, is_default: !data?.length });
    if (error) {
      toast.error(error.message);
      return;
    }
    setForm({ ...form, api_key: "" });
    toast.success("Upstream added");
    refresh();
  }
  async function update(id: string, patch: { is_active?: boolean; is_default?: boolean }) {
    if (patch.is_default)
      await supabase.from("upstream_providers").update({ is_default: false }).neq("id", id);
    await supabase.from("upstream_providers").update(patch).eq("id", id);
    refresh();
  }

  return (
    <div className="max-w-4xl">
      <PageHeader
        title="Providers"
        description="OpenAI-compatible endpoints requests are forwarded to. Models without an explicit upstream use the default."
      />
      <form
        onSubmit={add}
        className="mb-8 grid gap-4 rounded-lg border bg-card p-5 md:grid-cols-[1fr_1.5fr_1.5fr_auto] md:items-end"
      >
        <div className="space-y-2">
          <Label>Name</Label>
          <Input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label>Base URL</Label>
          <Input
            required
            value={form.base_url}
            onChange={(e) => setForm({ ...form, base_url: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label>API key</Label>
          <Input
            required
            type="password"
            value={form.api_key}
            onChange={(e) => setForm({ ...form, api_key: e.target.value })}
          />
        </div>
        <Button>Add</Button>
      </form>
      {!data?.length ? (
        <Empty>No upstreams yet. Add your AI Hub Mix key above.</Empty>
      ) : (
        <div className="divide-y rounded-lg border">
          {data.map((p) => (
            <div key={p.id} className="flex items-center gap-4 p-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 font-medium">
                  {p.name} {p.is_default && <Badge>default</Badge>}
                </div>
                <p className="truncate font-mono text-xs text-muted-foreground">
                  {p.base_url} · key ••••{p.api_key.slice(-4)}
                </p>
              </div>
              {!p.is_default && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => update(p.id, { is_default: true })}
                >
                  Make default
                </Button>
              )}
              <Switch
                checked={p.is_active}
                onCheckedChange={(v) => update(p.id, { is_active: v })}
              />
              <Button
                size="icon"
                variant="ghost"
                aria-label="Delete"
                onClick={async () => {
                  if (confirm("Delete this upstream?")) {
                    await supabase.from("upstream_providers").delete().eq("id", p.id);
                    refresh();
                  }
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
