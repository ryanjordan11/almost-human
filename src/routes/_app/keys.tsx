import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Copy, Pencil, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Empty, PageHeader, meta } from "@/components/PageHeader";
import { fmtUsd } from "./dashboard";

export const Route = createFileRoute("/_app/keys")({
  head: () => meta("API Keys", "Create and manage your 000 Labs API keys."),
  component: Keys,
});

async function sha256Hex(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join("");
}

const parseLimit = (v: string) => (v.trim() === "" ? null : Math.max(0, Number(v)));

function Keys() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const { data = [] } = useQuery({
    queryKey: ["keys", user?.id],
    queryFn: async () => (await supabase.from("client_keys").select("*").eq("user_id", user!.id).order("created_at", { ascending: false })).data ?? [],
  });
  const { data: spend = {} } = useQuery({
    queryKey: ["key-spend", user?.id],
    queryFn: async () => {
      const rows = (await supabase.from("request_logs").select("client_key_id,cost_usd").eq("user_id", user!.id).gt("cost_usd", 0).limit(50000)).data ?? [];
      const m: Record<string, number> = {};
      rows.forEach((r) => { if (r.client_key_id) m[r.client_key_id] = (m[r.client_key_id] ?? 0) + Number(r.cost_usd); });
      return m;
    },
  });
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [limit, setLimit] = useState("");
  const [newKey, setNewKey] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ id: string; name: string; limit: string } | null>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: ["keys"] });

  async function create(e: React.FormEvent) {
    e.preventDefault();
    const rand = Array.from(crypto.getRandomValues(new Uint8Array(24))).map((x) => x.toString(16).padStart(2, "0")).join("");
    const key = `sk-000-${rand}`;
    const { error } = await supabase.from("client_keys").insert({
      name: name.trim() || "Untitled key",
      key_prefix: key.slice(0, 14),
      key_hash: await sha256Hex(key),
      credit_limit_usd: parseLimit(limit),
    });
    if (error) { toast.error(error.message); return; }
    setCreating(false);
    setNewKey(key);
    setName("");
    setLimit("");
    refresh();
  }
  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const { error } = await supabase.from("client_keys").update({ name: editing.name.trim() || "Untitled key", credit_limit_usd: parseLimit(editing.limit) }).eq("id", editing.id);
    if (error) { toast.error(error.message); return; }
    setEditing(null);
    refresh();
  }
  async function remove(id: string) {
    if (!confirm("Revoke this key? Apps using it will stop working immediately.")) return;
    await supabase.from("client_keys").delete().eq("id", id);
    refresh();
  }

  return (
    <div className="max-w-5xl">
      <PageHeader title="API Keys" description="Keys are shown once at creation. Set an optional credit limit to cap what each key can spend."
        action={<Button size="sm" onClick={() => setCreating(true)}><Plus className="mr-1 h-4 w-4" />Create key</Button>} />
      {data.length === 0 ? <Empty>No keys yet. Create one to start calling the API.</Empty> : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
              <tr><th className="p-3 font-medium">Name</th><th className="p-3 font-medium">Key</th><th className="p-3 font-medium">Credit limit</th><th className="p-3 font-medium">Created</th><th className="p-3 font-medium">Last used</th><th className="p-3 text-right font-medium">Actions</th></tr>
            </thead>
            <tbody className="divide-y">
              {data.map((k) => {
                const used = spend[k.id] ?? 0;
                return (
                  <tr key={k.id}>
                    <td className="p-3 font-medium">{k.name}</td>
                    <td className="p-3 font-mono text-xs text-muted-foreground">{k.key_prefix}…</td>
                    <td className="p-3 font-mono text-xs">
                      {k.credit_limit_usd == null ? <span className="text-muted-foreground">Unlimited</span> : <>{fmtUsd(used)} / {fmtUsd(Number(k.credit_limit_usd))}</>}
                    </td>
                    <td className="p-3 text-xs text-muted-foreground">{new Date(k.created_at).toLocaleDateString()}</td>
                    <td className="p-3 text-xs text-muted-foreground">{k.last_used_at ? new Date(k.last_used_at).toLocaleString() : "Never"}</td>
                    <td className="whitespace-nowrap p-3 text-right">
                      <Button size="icon" variant="ghost" aria-label="Copy key prefix" onClick={() => { navigator.clipboard.writeText(k.key_prefix); toast.success("Key prefix copied — the full key is only shown at creation"); }}><Copy className="h-4 w-4" /></Button>
                      <Button size="icon" variant="ghost" aria-label="Edit limit" onClick={() => setEditing({ id: k.id, name: k.name, limit: k.credit_limit_usd == null ? "" : String(k.credit_limit_usd) })}><Pencil className="h-4 w-4" /></Button>
                      <Button size="icon" variant="ghost" aria-label="Revoke" onClick={() => remove(k.id)}><Trash2 className="h-4 w-4" /></Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create API key</DialogTitle></DialogHeader>
          <form onSubmit={create} className="space-y-4">
            <div className="space-y-2"><Label>Name <span className="text-muted-foreground">(optional)</span></Label><Input placeholder="e.g. Cursor, Prod" value={name} onChange={(e) => setName(e.target.value)} /></div>
            <div className="space-y-2"><Label>Credit limit in USD <span className="text-muted-foreground">(optional)</span></Label><Input type="number" min={0} step="any" placeholder="Leave empty for unlimited" value={limit} onChange={(e) => setLimit(e.target.value)} /></div>
            <DialogFooter><Button>Create</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit key</DialogTitle></DialogHeader>
          {editing && (
            <form onSubmit={saveEdit} className="space-y-4">
              <div className="space-y-2"><Label>Name</Label><Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></div>
              <div className="space-y-2"><Label>Credit limit in USD</Label><Input type="number" min={0} step="any" placeholder="Leave empty for unlimited" value={editing.limit} onChange={(e) => setEditing({ ...editing, limit: e.target.value })} /></div>
              <DialogFooter><Button>Save</Button></DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!newKey} onOpenChange={(o) => !o && setNewKey(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Copy your new key</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">Store it somewhere safe — you won't be able to see it again.</p>
          <div className="flex gap-2">
            <code className="flex-1 break-all rounded border bg-muted p-3 font-mono text-xs">{newKey}</code>
            <Button size="icon" variant="outline" onClick={() => { navigator.clipboard.writeText(newKey ?? ""); toast.success("Copied"); }} aria-label="Copy"><Copy className="h-4 w-4" /></Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
