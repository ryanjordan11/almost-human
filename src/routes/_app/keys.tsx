import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Copy, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Empty, PageHeader, meta } from "@/components/PageHeader";

export const Route = createFileRoute("/_app/keys")({
  head: () => meta("API keys", "Generate and manage client API keys with rate limits."),
  component: Keys,
});

async function sha256Hex(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join("");
}

function Keys() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["keys"],
    queryFn: async () => (await supabase.from("client_keys").select("*").order("created_at", { ascending: false })).data ?? [],
  });
  const [name, setName] = useState("");
  const [rpm, setRpm] = useState(60);
  const [billing, setBilling] = useState(false);
  const [newKey, setNewKey] = useState<string | null>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: ["keys"] });

  async function create(e: React.FormEvent) {
    e.preventDefault();
    const rand = Array.from(crypto.getRandomValues(new Uint8Array(24))).map((x) => x.toString(16).padStart(2, "0")).join("");
    const key = `sk-000-${rand}`;
    const { error } = await supabase.from("client_keys").insert({
      name,
      key_prefix: key.slice(0, 12),
      key_hash: await sha256Hex(key),
      rate_limit_rpm: rpm,
      billing_enabled: billing,
    });
    if (error) { toast.error(error.message); return; }
    setNewKey(key);
    setName("");
    refresh();
  }
  async function update(id: string, patch: { is_active?: boolean; rate_limit_rpm?: number; billing_enabled?: boolean }) {
    await supabase.from("client_keys").update(patch).eq("id", id);
    refresh();
  }
  async function remove(id: string) {
    if (!confirm("Revoke and delete this key?")) return;
    await supabase.from("client_keys").delete().eq("id", id);
    refresh();
  }

  return (
    <div className="max-w-5xl">
      <PageHeader title="API keys" description="Keys your customers use to call the gateway. Stored hashed — shown once." />
      <form onSubmit={create} className="mb-8 grid gap-4 rounded border bg-card p-5 md:grid-cols-[2fr_1fr_auto_auto] md:items-end">
        <div className="space-y-2"><Label>Name</Label><Input required placeholder="Acme production" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="space-y-2"><Label>Requests / min</Label><Input type="number" min={1} value={rpm} onChange={(e) => setRpm(Number(e.target.value))} /></div>
        <label className="flex items-center gap-2 pb-2 text-sm"><Switch checked={billing} onCheckedChange={setBilling} /> Bill credits</label>
        <Button>Generate key</Button>
      </form>
      {!data?.length ? (
        <Empty>No keys yet.</Empty>
      ) : (
        <div className="overflow-x-auto rounded border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left font-mono text-xs uppercase text-muted-foreground">
              <tr><th className="p-3">Name</th><th className="p-3">Key</th><th className="p-3">RPM</th><th className="p-3">Billing</th><th className="p-3">Balance</th><th className="p-3">Last used</th><th className="p-3">Active</th><th /></tr>
            </thead>
            <tbody className="divide-y">
              {data.map((k) => (
                <tr key={k.id}>
                  <td className="p-3 font-medium">{k.name}</td>
                  <td className="p-3 font-mono text-xs text-muted-foreground">{k.key_prefix}…</td>
                  <td className="p-3">
                    <Input className="h-8 w-20" type="number" defaultValue={k.rate_limit_rpm} onBlur={(e) => Number(e.target.value) !== k.rate_limit_rpm && update(k.id, { rate_limit_rpm: Number(e.target.value) })} />
                  </td>
                  <td className="p-3"><Switch checked={k.billing_enabled} onCheckedChange={(v) => update(k.id, { billing_enabled: v })} /></td>
                  <td className="p-3 font-mono">{k.billing_enabled ? Number(k.credit_balance).toFixed(2) : "—"}</td>
                  <td className="p-3 text-xs text-muted-foreground">{k.last_used_at ? new Date(k.last_used_at).toLocaleString() : "never"}</td>
                  <td className="p-3"><Switch checked={k.is_active} onCheckedChange={(v) => update(k.id, { is_active: v })} /></td>
                  <td className="p-3"><Button size="icon" variant="ghost" onClick={() => remove(k.id)} aria-label="Delete"><Trash2 className="h-4 w-4" /></Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Dialog open={!!newKey} onOpenChange={(o) => !o && setNewKey(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Copy your new key</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">You won't be able to see it again.</p>
          <div className="flex gap-2">
            <code className="flex-1 break-all rounded border bg-muted p-3 font-mono text-xs">{newKey}</code>
            <Button size="icon" variant="outline" onClick={() => { navigator.clipboard.writeText(newKey ?? ""); toast.success("Copied"); }} aria-label="Copy"><Copy className="h-4 w-4" /></Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
