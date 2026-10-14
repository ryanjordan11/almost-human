import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Send, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { getCatalog } from "@/lib/catalog.functions";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/playground")({
  validateSearch: (s: Record<string, unknown>): { model?: string | undefined } => ({ model: typeof s["model"] === "string" ? s["model"] : undefined }),
  loader: () => getCatalog(),
  head: () => ({
    meta: [
      { title: "Playground — 000 Labs" },
      { name: "description", content: "Chat with any 000 Labs model directly in your browser." },
      { property: "og:title", content: "Playground — 000 Labs" },
      { property: "og:description", content: "Chat with any model directly in your browser." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Playground,
});

type Msg = { role: "user" | "assistant" | "system"; content: string };

function Playground() {
  const models = Route.useLoaderData();
  const { model: initial } = Route.useSearch();
  const { session, loading } = useAuth();
  const [model, setModel] = useState(initial ?? models[0]?.id ?? "");
  const [system, setSystem] = useState("");
  const [temp, setTemp] = useState(0.7);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [stats, setStats] = useState<string>("");
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), [msgs]);

  async function send() {
    if (!input.trim() || !model || busy) return;
    const history: Msg[] = [...msgs, { role: "user", content: input }];
    setMsgs([...history, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    setStats("");
    const started = performance.now();
    try {
      const { data } = await supabase.auth.getSession();
      const res = await fetch("/api/playground", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session?.access_token}` },
        body: JSON.stringify({
          model,
          stream: true,
          temperature: temp,
          messages: system ? [{ role: "system", content: system }, ...history] : history,
        }),
      });
      if (!res.ok || !res.body) {
        const j = await res.json().catch(() => null);
        throw new Error(j?.error?.message ?? `Request failed (${res.status})`);
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      let text = "";
      let usage: { completion_tokens?: number; prompt_tokens?: number } | undefined;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const l of lines) {
          const d = l.replace(/^data:\s*/, "").trim();
          if (!d || d === "[DONE]") continue;
          try {
            const p = JSON.parse(d);
            if (p.usage) usage = p.usage;
            const delta = p.choices?.[0]?.delta?.content;
            if (delta) {
              text += delta;
              setMsgs((m) => [...m.slice(0, -1), { role: "assistant", content: text }]);
            }
          } catch {
            /* partial */
          }
        }
      }
      const secs = (performance.now() - started) / 1000;
      if (usage) setStats(`${usage.prompt_tokens ?? 0} in · ${usage.completion_tokens ?? 0} out · ${secs.toFixed(1)}s · ${((usage.completion_tokens ?? 0) / secs).toFixed(0)} t/s`);
    } catch (e) {
      setMsgs((m) => [...m.slice(0, -1), { role: "assistant", content: `⚠ ${(e as Error).message}` }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex h-screen flex-col">
      <SiteHeader />
      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-6 overflow-hidden px-6 py-6 lg:grid-cols-[280px_1fr]">
        <aside className="space-y-5">
          <div className="space-y-2">
            <p className="font-mono text-xs uppercase text-muted-foreground">Model</p>
            <Select value={model} onValueChange={setModel}>
              <SelectTrigger><SelectValue placeholder="Choose a model" /></SelectTrigger>
              <SelectContent>{models.map((m) => <SelectItem key={m.id} value={m.id}>{m.display_name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <p className="font-mono text-xs uppercase text-muted-foreground">System prompt</p>
            <Textarea rows={5} value={system} onChange={(e) => setSystem(e.target.value)} placeholder="You are a helpful assistant." />
          </div>
          <div className="space-y-3">
            <p className="flex justify-between font-mono text-xs uppercase text-muted-foreground">Temperature <span className="text-foreground">{temp.toFixed(1)}</span></p>
            <Slider min={0} max={2} step={0.1} value={[temp]} onValueChange={(v) => setTemp(v[0] ?? 0.7)} />
          </div>
          <Button variant="outline" className="w-full" onClick={() => { setMsgs([]); setStats(""); }}><Trash2 className="mr-2 h-4 w-4" />Clear chat</Button>
          {stats && <p className="font-mono text-xs text-muted-foreground">{stats}</p>}
        </aside>
        <section className="flex min-h-0 flex-col rounded-lg border bg-card">
          <div className="flex-1 space-y-6 overflow-y-auto p-6">
            {msgs.length === 0 && (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                {models.length === 0 ? "No models are available yet." : "Send a message to start."}
              </div>
            )}
            {msgs.map((m, i) => (
              <div key={i} className={m.role === "user" ? "ml-auto max-w-[80%] rounded-lg bg-accent px-4 py-3" : "max-w-[90%]"}>
                <p className="mb-1 font-mono text-[10px] uppercase text-muted-foreground">{m.role === "user" ? "You" : model}</p>
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{m.content || (busy && i === msgs.length - 1 ? "…" : "")}</p>
              </div>
            ))}
            <div ref={endRef} />
          </div>
          <div className="border-t p-4">
            {!loading && !session ? (
              <p className="text-center text-sm text-muted-foreground"><Link to="/auth" className="text-brand hover:underline">Sign in</Link> to chat. Usage is billed to your wallet.</p>
            ) : (
              <div className="flex gap-2">
                <Textarea
                  rows={2}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                  placeholder="Message… (Enter to send)"
                  className="resize-none"
                />
                <Button onClick={send} disabled={busy || !input.trim()} aria-label="Send"><Send className="h-4 w-4" /></Button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
