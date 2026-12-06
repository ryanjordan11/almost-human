import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Empty, PageHeader } from "@/components/PageHeader";
import { fmtUsd } from "./dashboard";

export const Route = createFileRoute("/_app/admin/customers")({ component: Customers });

function Customers() {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [target, setTarget] = useState<{ user_id: string; email: string | null } | null>(null);
  const [amount, setAmount] = useState(10);
  const [note, setNote] = useState("");
  const { data: accounts = [] } = useQuery({
    queryKey: ["admin-customers"],
    queryFn: async () =>
      (
        await supabase
          .from("customer_accounts")
          .select("*")
          .order("created_at", { ascending: false })
      ).data ?? [],
  });
  const { data: usage = [] } = useQuery({
    queryKey: ["admin-usage-30"],
    queryFn: async () =>
      (
        await supabase
          .from("request_logs")
          .select("user_id,cost_usd,total_tokens")
          .gte("created_at", new Date(Date.now() - 30 * 864e5).toISOString())
          .limit(20000)
      ).data ?? [],
  });
  const agg: Record<string, { spend: number; tokens: number }> = {};
  usage.forEach((u) => {
    const a = (agg[u.user_id] ??= { spend: 0, tokens: 0 });
    a.spend += Number(u.cost_usd);
    a.tokens += u.total_tokens;
  });
  const list = accounts.filter(
    (a) => !q || (a.email ?? "").toLowerCase().includes(q.toLowerCase()),
  );

  async function grant(e: React.FormEvent) {
    e.preventDefault();
    if (!target) return;
    const { error } = await supabase.rpc("admin_add_credits", {
      _user_id: target.user_id,
      _amount: amount,
      ...(note ? { _note: note } : {}),
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Balance updated");
    setTarget(null);
    setNote("");
    qc.invalidateQueries({ queryKey: ["admin-customers"] });
  }

  return (
    <div className="max-w-5xl">
      <PageHeader
        title="Customers"
        description="Balances and 30-day usage. Add or remove credits manually."
      />
      <div className="relative mb-4 max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Search by email"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      {list.length === 0 ? (
        <Empty>No customers.</Empty>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left font-mono text-xs uppercase text-muted-foreground">
              <tr>
                <th className="p-3">Email</th>
                <th className="p-3">Joined</th>
                <th className="p-3 text-right">Balance</th>
                <th className="p-3 text-right">Spend 30d</th>
                <th className="p-3 text-right">Tokens 30d</th>
                <th />
              </tr>
            </thead>
            <tbody className="divide-y">
              {list.map((a) => (
                <tr key={a.user_id}>
                  <td className="p-3">{a.email}</td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {new Date(a.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-3 text-right font-mono">{fmtUsd(Number(a.balance_usd))}</td>
                  <td className="p-3 text-right font-mono">{fmtUsd(agg[a.user_id]?.spend ?? 0)}</td>
                  <td className="p-3 text-right font-mono">
                    {(agg[a.user_id]?.tokens ?? 0).toLocaleString()}
                  </td>
                  <td className="p-3 text-right">
                    <Button size="sm" variant="outline" onClick={() => setTarget(a)}>
                      Adjust
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Dialog open={!!target} onOpenChange={(o) => !o && setTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adjust balance · {target?.email}</DialogTitle>
          </DialogHeader>
          <form onSubmit={grant} className="space-y-4">
            <div className="space-y-2">
              <Label>Amount in USD (negative to deduct)</Label>
              <Input
                type="number"
                step="any"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <Label>Note</Label>
              <Input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Invoice #123"
              />
            </div>
            <Button className="w-full">Apply</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
