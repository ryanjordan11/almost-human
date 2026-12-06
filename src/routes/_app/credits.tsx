import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Empty, PageHeader, meta } from "@/components/PageHeader";
import { fmtUsd } from "./dashboard";

export const Route = createFileRoute("/_app/credits")({
  head: () => meta("Credits", "Your credit balance, top-ups and billing history."),
  component: Credits,
});

const TOPUPS = [10, 25, 50, 100];

function Credits() {
  const { user } = useAuth();
  const [other, setOther] = useState("");
  const [checkout, setCheckout] = useState(false);
  const { data: account } = useQuery({
    queryKey: ["account", user?.id],
    queryFn: async () =>
      (await supabase.from("customer_accounts").select("*").eq("user_id", user!.id).maybeSingle())
        .data,
  });
  const { data: tx = [] } = useQuery({
    queryKey: ["my-tx", user?.id],
    queryFn: async () =>
      (
        await supabase
          .from("account_transactions")
          .select("*")
          .eq("user_id", user!.id)
          .order("created_at", { ascending: false })
          .limit(300)
      ).data ?? [],
  });
  const bal = Number(account?.balance_usd ?? 0);
  const spent30 = tx
    .filter((t) => t.kind === "usage" && new Date(t.created_at).getTime() > Date.now() - 30 * 864e5)
    .reduce((a, t) => a - Number(t.amount_usd), 0);
  const credits = tx.filter((t) => Number(t.amount_usd) > 0);

  useEffect(() => {
    const status = new URLSearchParams(window.location.search).get("checkout");
    if (status === "success")
      toast.info("Payment received. Your balance will update when Stripe confirms it.");
    if (status === "cancel") toast.info("Checkout canceled.");
    if (status) window.history.replaceState({}, "", window.location.pathname);
  }, []);

  async function startCheckout(amount: number | string) {
    setCheckout(true);
    try {
      const { data } = await supabase.auth.getSession();
      const response = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${data.session?.access_token ?? ""}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ amount }),
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok || !json.url) throw new Error(json.error ?? "Unable to start checkout");
      window.location.assign(json.url);
    } catch (error) {
      toast.error((error as Error).message);
      setCheckout(false);
    }
  }

  function submitOther(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\d+(?:\.\d{1,2})?$/.test(other) || Number(other) < 1) {
      toast.error("Enter an amount of at least $1.00");
      return;
    }
    void startCheckout(other);
  }

  return (
    <div className="max-w-4xl space-y-8">
      <PageHeader
        title="Credits"
        description="Requests are paid from this balance at each model's listed price. Requests stop at $0."
      />
      <div className="grid gap-px overflow-hidden rounded-lg border bg-border md:grid-cols-[1.4fr_1fr]">
        <div className="bg-card p-8">
          <p className="text-xs text-muted-foreground">Balance</p>
          <p
            className={`mt-2 text-5xl font-bold tracking-tight ${bal <= 0 ? "text-destructive" : ""}`}
          >
            {fmtUsd(bal)}
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            Spent in the last 30 days: {fmtUsd(spent30)}
          </p>
        </div>
        <div className="bg-card p-8">
          <p className="text-xs text-muted-foreground">Add credits</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {TOPUPS.map((a) => (
              <Button
                key={a}
                variant="outline"
                disabled={checkout}
                onClick={() => void startCheckout(a)}
              >
                ${a}
              </Button>
            ))}
          </div>
          <form className="mt-4 flex gap-2" onSubmit={submitOther}>
            <div className="relative flex-1">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                $
              </span>
              <input
                aria-label="Other amount"
                className="h-9 w-full rounded-md border border-input bg-transparent pl-7 pr-3 text-sm"
                type="text"
                inputMode="decimal"
                min="1"
                placeholder="Other amount"
                value={other}
                onChange={(e) => setOther(e.target.value)}
                disabled={checkout}
              />
            </div>
            <Button type="submit" disabled={checkout}>
              Add
            </Button>
          </form>
          <p className="mt-3 text-xs text-muted-foreground">
            Secure checkout. Minimum top-up is $1.00.
          </p>
        </div>
      </div>

      <section>
        <h2 className="mb-3 text-sm font-semibold">Billing history</h2>
        {credits.length === 0 ? <Empty>No top-ups yet.</Empty> : <TxTable rows={credits} />}
      </section>
      <section>
        <h2 className="mb-3 text-sm font-semibold">All transactions</h2>
        {tx.length === 0 ? <Empty>No transactions yet.</Empty> : <TxTable rows={tx} />}
      </section>
    </div>
  );
}

function TxTable({
  rows,
}: {
  rows: {
    id: string;
    created_at: string;
    kind: string;
    amount_usd: number;
    balance_after: number;
    note: string | null;
  }[];
}) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
          <tr>
            <th className="p-3 font-medium">Date</th>
            <th className="p-3 font-medium">Type</th>
            <th className="p-3 text-right font-medium">Amount</th>
            <th className="p-3 text-right font-medium">Balance</th>
            <th className="p-3 font-medium">Note</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((t) => (
            <tr key={t.id}>
              <td className="p-3 text-xs text-muted-foreground">
                {new Date(t.created_at).toLocaleString()}
              </td>
              <td className="p-3 text-xs capitalize">{t.kind}</td>
              <td
                className={`p-3 text-right font-mono text-xs ${Number(t.amount_usd) < 0 ? "text-muted-foreground" : "text-success"}`}
              >
                {Number(t.amount_usd) > 0 ? "+" : ""}
                {Number(t.amount_usd).toFixed(6)}
              </td>
              <td className="p-3 text-right font-mono text-xs">
                {fmtUsd(Number(t.balance_after))}
              </td>
              <td className="p-3 text-xs text-muted-foreground">{t.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
