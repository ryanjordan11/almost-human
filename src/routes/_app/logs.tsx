import { useAuth } from "@/hooks/useAuth";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Empty, PageHeader, meta } from "@/components/PageHeader";

export const Route = createFileRoute("/_app/logs")({
  head: () => meta("Logs", "Every API request with status, model, tokens, latency and cost."),
  component: Logs,
});

function Logs() {
  const { user } = useAuth();
  const { data, refetch, isFetching } = useQuery({
    queryKey: ["logs"],
    queryFn: async () =>
      (
        await supabase
          .from("request_logs")
          .select("*, client_keys(name)")
          .eq("user_id", user!.id)
          .order("created_at", { ascending: false })
          .limit(200)
      ).data ?? [],
  });
  return (
    <div>
      <PageHeader
        title="Logs"
        description="Latest 200 requests."
        action={
          <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        }
      />
      {!data?.length ? (
        <Empty>No requests yet.</Empty>
      ) : (
        <div className="overflow-x-auto rounded border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left font-mono text-xs uppercase text-muted-foreground">
              <tr>
                <th className="p-3">Time</th>
                <th className="p-3">Key</th>
                <th className="p-3">Model</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">In</th>
                <th className="p-3 text-right">Out</th>
                <th className="p-3 text-right">Cost</th>
                <th className="p-3 text-right">Latency</th>
                <th className="p-3">Error</th>
              </tr>
            </thead>
            <tbody className="divide-y font-mono text-xs">
              {data.map((r) => (
                <tr key={r.id}>
                  <td className="whitespace-nowrap p-3 text-muted-foreground">
                    {new Date(r.created_at).toLocaleString()}
                  </td>
                  <td className="p-3">{(r.client_keys as { name: string } | null)?.name ?? "—"}</td>
                  <td className="p-3">
                    {r.requested_model}
                    {r.stream && <span className="text-muted-foreground"> · sse</span>}
                  </td>
                  <td className={`p-3 ${r.status >= 400 ? "text-destructive" : "text-success"}`}>
                    {r.status}
                  </td>
                  <td className="p-3 text-right">{r.prompt_tokens}</td>
                  <td className="p-3 text-right">{r.completion_tokens}</td>
                  <td className="p-3 text-right">${Number(r.cost_usd).toFixed(6)}</td>
                  <td className="p-3 text-right">{r.latency_ms} ms</td>
                  <td className="max-w-xs truncate p-3 text-destructive" title={r.error ?? ""}>
                    {r.error}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
