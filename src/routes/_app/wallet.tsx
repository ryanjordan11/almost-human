import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Empty, PageHeader, meta } from "@/components/PageHeader";
import { fmtUsd } from "./dashboard";

export const Route = createFileRoute("/_app/wallet")({
  head: () => meta("Wallet", "Your credit balance and transaction history."),
  component: WalletPage,
});

function WalletPage() {
  const { user } = useAuth();
  const { data: account } = useQuery({
    queryKey: ["account", user?.id],
    queryFn: async () => (await supabase.from("customer_accounts").select("*").eq("user_id", user!.id).maybeSingle()).data,
  });
  const { data: tx = [] } = useQuery({
    queryKey: ["my-tx", user?.id],
    queryFn: async () =>
      (await supabase.from("account_transactions").select("*").eq("user_id", user!.id).order("created_at", { ascending: false }).limit(200)).data ?? [],
  });
  const bal = Number(account?.balance_usd ?? 0);

  return (
    <div className="max-w-4xl">
      <PageHeader title="Wallet" description="Requests are paid from this balance at each model's listed price. Requests stop when it reaches $0." />
      <div className="mb-8 rounded-lg border bg-card p-8">
        <p className="font-mono text-xs uppercase text-muted-foreground">Available balance</p>
        <p className={`mt-2 text-5xl font-bold tracking-tight ${bal <= 0 ? "text-destructive" : ""}`}>{fmtUsd(bal)}</p>
        <p className="mt-4 text-sm text-muted-foreground">Online credit purchases are coming soon. Contact 000 Labs to add credits.</p>
      </div>
      <h2 className="mb-3 font-mono text-xs uppercase text-muted-foreground">Transactions</h2>
      {tx.length === 0 ? (
        <Empty>No transactions yet.</Empty>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left font-mono text-xs uppercase text-muted-foreground">
              <tr><th className="p-3">Time</th><th className="p-3">Type</th><th className="p-3 text-right">Amount</th><th className="p-3 text-right">Balance</th><th className="p-3">Note</th></tr>
            </thead>
            <tbody className="divide-y">
              {tx.map((t) => (
                <tr key={t.id}>
                  <td className="p-3 text-xs text-muted-foreground">{new Date(t.created_at).toLocaleString()}</td>
                  <td className="p-3 font-mono text-xs">{t.kind}</td>
                  <td className={`p-3 text-right font-mono ${Number(t.amount_usd) < 0 ? "text-muted-foreground" : "text-success"}`}>{Number(t.amount_usd) > 0 ? "+" : ""}{Number(t.amount_usd).toFixed(6)}</td>
                  <td className="p-3 text-right font-mono">{fmtUsd(Number(t.balance_after))}</td>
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
