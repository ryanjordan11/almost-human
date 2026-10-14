import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Empty, PageHeader, meta } from "@/components/PageHeader";

export const Route = createFileRoute("/_app/billing")({
  head: () => meta("Credits", "Token credit balances, top-ups and per-request deductions."),
  component: Billing,
});

function Billing() {
  const qc = useQueryClient();
  const { data: keys } = useQuery({
    queryKey: ["keys"],
    queryFn: async () => (await supabase.from("client_keys").select("*").order("created_at", { ascending: false })).data ?? [],
  });
  const { data: tx } = useQuery({
    queryKey: ["tx"],
    queryFn: async () =>
      (await supabase.from("credit_transactions").select("*, client_keys(name)").order("created_at", { ascending: false }).limit(200)).data ?? [],
  });
  const [keyId, setKeyId] = useState("");
  const [amount, setAmount] = useState(1000);
  const [note, setNote] = useState("");

  async function topup(e: React.FormEvent) {
    e.preventDefault();
    if (!keyId) { toast.error("Choose a key"); return; }
    const { error } = await supabase.rpc("add_key_credits", { _key_id: keyId, _amount: amount, ...(note ? { _note: note } : {}) });
    if (error) { toast.error(error.message); return; }
    toast.success("Credits added");
    setNote("");
    qc.invalidateQueries({ queryKey: ["keys"] });
    qc.invalidateQueries({ queryKey: ["tx"] });
  }

  const billed = (keys ?? []).filter((k) => k.billing_enabled);

  return (
    <div className="max-w-5xl">
      <PageHeader title="Credits" description="Billed keys spend credits per request based on each model's price per 1K tokens. Requests are blocked at zero balance." />
      <div className="mb-8 grid gap-px overflow-hidden rounded border bg-border md:grid-cols-3">
        {billed.length === 0 ? (
          <div className="bg-card p-5 text-sm text-muted-foreground md:col-span-3">No keys have billing on. Turn on "Bill credits" for a key on the API keys page.</div>
        ) : (
          billed.map((k) => (
            <div key={k.id} className="bg-card p-5">
              <p className="font-mono text-xs uppercase text-muted-foreground">{k.name}</p>
              <p className={`mt-2 text-2xl font-bold ${Number(k.credit_balance) <= 0 ? "text-destructive" : ""}`}>{Number(k.credit_balance).toFixed(2)}</p>
            </div>
          ))
        )}
      </div>
      <form onSubmit={topup} className="mb-8 grid gap-4 rounded border bg-card p-5 md:grid-cols-[1.5fr_1fr_1.5fr_auto] md:items-end">
        <div className="space-y-2">
          <Label>Key</Label>
          <Select value={keyId} onValueChange={setKeyId}>
            <SelectTrigger><SelectValue placeholder="Select key" /></SelectTrigger>
            <SelectContent>{billed.map((k) => <SelectItem key={k.id} value={k.id}>{k.name}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-2"><Label>Credits (negative to deduct)</Label><Input type="number" step="any" value={amount} onChange={(e) => setAmount(Number(e.target.value))} /></div>
        <div className="space-y-2"><Label>Note</Label><Input placeholder="Invoice #123" value={note} onChange={(e) => setNote(e.target.value)} /></div>
        <Button>Add credits</Button>
      </form>
      <h2 className="mb-3 font-mono text-xs uppercase text-muted-foreground">Transactions</h2>
      {!tx?.length ? (
        <Empty>No transactions yet.</Empty>
      ) : (
        <div className="overflow-x-auto rounded border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left font-mono text-xs uppercase text-muted-foreground">
              <tr><th className="p-3">Time</th><th className="p-3">Key</th><th className="p-3">Type</th><th className="p-3 text-right">Amount</th><th className="p-3 text-right">Balance</th><th className="p-3">Note</th></tr>
            </thead>
            <tbody className="divide-y">
              {tx.map((t) => (
                <tr key={t.id}>
                  <td className="p-3 text-xs text-muted-foreground">{new Date(t.created_at).toLocaleString()}</td>
                  <td className="p-3">{(t.client_keys as { name: string } | null)?.name ?? "—"}</td>
                  <td className="p-3 font-mono text-xs">{t.kind}</td>
                  <td className={`p-3 text-right font-mono ${Number(t.amount) < 0 ? "text-destructive" : "text-primary"}`}>{Number(t.amount).toFixed(4)}</td>
                  <td className="p-3 text-right font-mono">{Number(t.balance_after).toFixed(2)}</td>
                  <td className="p-3 text-xs text-muted-foreground">{t.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
