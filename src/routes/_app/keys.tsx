import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Copy, Pencil, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Empty, PageHeader, meta } from "@/components/PageHeader";
import { fmtUsd } from "./dashboard";
import { isExpired } from "@/lib/key-rules";
import {
  KeyOptionsForm,
  blankKeyOptions,
  optionsToRow,
  rowToOptions,
  type KeyOptions,
} from "@/components/KeyOptionsForm";

export const Route = createFileRoute("/_app/keys")({
  head: () => meta("API Keys", "Create and manage your 000 Labs API keys."),
  component: Keys,
});

async function sha256Hex(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b))
    .map((x) => x.toString(16).padStart(2, "0"))
    .join("");
}

function Keys() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const { data = [] } = useQuery({
    queryKey: ["keys", user?.id],
    queryFn: async () =>
      (
        await supabase
          .from("client_keys")
          .select("*")
          .eq("user_id", user!.id)
          .order("created_at", { ascending: false })
      ).data ?? [],
  });
  const { data: spend = {} } = useQuery({
    queryKey: ["key-spend", user?.id],
    queryFn: async () => {
      const rows =
        (
          await supabase
            .from("request_logs")
            .select("client_key_id,cost_usd")
            .eq("user_id", user!.id)
            .gt("cost_usd", 0)
            .limit(50000)
        ).data ?? [];
      const m: Record<string, number> = {};
      rows.forEach((r) => {
        if (r.client_key_id) m[r.client_key_id] = (m[r.client_key_id] ?? 0) + Number(r.cost_usd);
      });
      return m;
    },
  });
  const [creating, setCreating] = useState(false);
  const [opts, setOpts] = useState<KeyOptions>(blankKeyOptions());
  const [newKey, setNewKey] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ id: string; opts: KeyOptions } | null>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: ["keys"] });

  async function create(e: React.FormEvent) {
    e.preventDefault();
    const rand = Array.from(crypto.getRandomValues(new Uint8Array(24)))
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("");
    const key = `sk-000-${rand}`;
    const { error } = await supabase.from("client_keys").insert({
      ...optionsToRow(opts),
      key_prefix: key.slice(0, 14),
      key_hash: await sha256Hex(key),
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    setCreating(false);
    setNewKey(key);
    setOpts(blankKeyOptions());
    refresh();
  }
  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const { error } = await supabase
      .from("client_keys")
      .update(optionsToRow(editing.opts))
      .eq("id", editing.id);
    if (error) {
      toast.error(error.message);
      return;
    }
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
      <PageHeader
        title="API Keys"
        description="Keys are shown once at creation. Set an optional credit limit to cap what each key can spend."
        action={
          <Button size="sm" onClick={() => setCreating(true)}>
            <Plus className="mr-1 h-4 w-4" />
            Create key
          </Button>
        }
      />
      {data.length === 0 ? (
        <Empty>No keys yet. Create one to start calling the API.</Empty>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
              <tr>
                <th className="p-3 font-medium">Name</th>
                <th className="p-3 font-medium">Key</th>
                <th className="p-3 font-medium">Quota</th>
                <th className="p-3 font-medium">Models</th>
                <th className="p-3 font-medium">Expires</th>
                <th className="p-3 font-medium">Last used</th>
                <th className="p-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.map((k) => {
                const used = spend[k.id] ?? 0;
                return (
                  <tr key={k.id}>
                    <td className="p-3 font-medium">{k.name}</td>
                    <td className="p-3 font-mono text-xs text-muted-foreground">{k.key_prefix}…</td>
                    <td className="p-3 font-mono text-xs">
                      {k.credit_limit_usd == null ? (
                        <span className="text-muted-foreground">Unlimited</span>
                      ) : (
                        <>
                          {fmtUsd(used)} / {fmtUsd(Number(k.credit_limit_usd))}
                        </>
                      )}
                    </td>
                    <td className="p-3 text-xs">
                      {k.allowed_models?.length ? (
                        <span title={k.allowed_models.join(", ")}>
                          {k.allowed_models.length === 1
                            ? k.allowed_models[0]
                            : `${k.allowed_models.length} models`}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">All models</span>
                      )}
                      {k.allowed_ips?.length ? (
                        <span className="ml-2 rounded border px-1 text-[10px] text-muted-foreground">
                          IP limited
                        </span>
                      ) : null}
                    </td>
                    <td className="p-3 text-xs">
                      {!k.expires_at ? (
                        <span className="text-muted-foreground">Never</span>
                      ) : isExpired(k.expires_at) ? (
                        <span className="text-destructive">Expired</span>
                      ) : (
                        new Date(k.expires_at).toLocaleDateString()
                      )}
                    </td>
                    <td className="p-3 text-xs text-muted-foreground">
                      {k.last_used_at ? new Date(k.last_used_at).toLocaleString() : "Never"}
                    </td>
                    <td className="whitespace-nowrap p-3 text-right">
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Copy key prefix"
                        onClick={() => {
                          navigator.clipboard.writeText(k.key_prefix);
                          toast.success(
                            "Key prefix copied — the full key is only shown at creation",
                          );
                        }}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Edit key"
                        onClick={() => setEditing({ id: k.id, opts: rowToOptions(k) })}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Revoke"
                        onClick={() => remove(k.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create API key</DialogTitle>
          </DialogHeader>
          <form onSubmit={create} className="space-y-5">
            <KeyOptionsForm value={opts} onChange={setOpts} />
            <DialogFooter>
              <Button>Create key</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit key</DialogTitle>
          </DialogHeader>
          {editing && (
            <form onSubmit={saveEdit} className="space-y-5">
              <KeyOptionsForm
                value={editing.opts}
                onChange={(o) => setEditing({ ...editing, opts: o })}
              />
              <DialogFooter>
                <Button>Save</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!newKey} onOpenChange={(o) => !o && setNewKey(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Copy your new key</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Store it somewhere safe — you won't be able to see it again.
          </p>
          <div className="flex gap-2">
            <code className="flex-1 break-all rounded border bg-muted p-3 font-mono text-xs">
              {newKey}
            </code>
            <Button
              size="icon"
              variant="outline"
              onClick={() => {
                navigator.clipboard.writeText(newKey ?? "");
                toast.success("Copied");
              }}
              aria-label="Copy"
            >
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
