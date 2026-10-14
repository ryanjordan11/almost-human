import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Columns2, Plus, Send, Trash2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { getCatalog, type CatalogModel } from "@/lib/catalog.functions";
import { isChatModel } from "@/lib/aihubmix-catalog";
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
      { name: "description", content: "Chat with and compare 000 Labs models side by side in your browser." },
      { property: "og:title", content: "Playground — 000 Labs" },
      { property: "og:description", content: "Chat with and compare models side by side in your browser." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Playground,
});

type Msg = { role: "user" | "assistant" | "system"; content: string };
type Column = { id: number; model: string; msgs: Msg[]; busy: boolean; stats: string };
const MAX_COLS = 4;

async function streamChat(body: Record<string, unknown>, onText: (t: string) => void) {
  const { data } = await supabase.auth.getSession();
  const res = await fetch("/api/playground", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session?.access_token}` },
    body: JSON.stringify({ ...body, stream: true }),
  });
  if (!res.ok || !res.body) {
    const j = await res.json().catch(() => null);
    throw new Error(j?.error?.message ?? `Request failed (${res.status})`);
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  let text = "";
  let usage: { prompt_tokens?: number; completion_tokens?: number } | undefined;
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
        if (delta) { text += delta; onText(text); }
      } catch { /* partial line */ }
    }
  }
  return usage;
}

function Playground() {
  const all = Route.useLoaderData();
  const models = all.filter((m) => isChatModel(m.tags) && m.status_tag !== "deprecated");
  const { model: initial } = Route.useSearch();
  const { session, loading } = useAuth();
  const nextId = useRef(2);
  const [cols, setCols] = useState<Column[]>([{ id: 1, model: initial ?? models[0]?.id ?? "", msgs: [], busy: false, stats: "" }]);
  const [system, setSystem] = useState("");
  const [temp, setTemp] = useState(0.7);
  const [input, setInput] = useState("");
  const anyBusy = cols.some((c) => c.busy);
  const patch = (id: number, p: Partial<Column> | ((c: Column) => Partial<Column>)) =>
    setCols((cs) => cs.map((c) => (c.id === id ? { ...c, ...(typeof p === "function" ? p(c) : p) } : c)));

  function addColumn() {
    if (cols.length >= MAX_COLS) return;
    const used = new Set(cols.map((c) => c.model));
    const m = models.find((x) => !used.has(x.id))?.id ?? models[0]?.id ?? "";
    setCols((cs) => [...cs, { id: nextId.current++, model: m, msgs: [], busy: false, stats: "" }]);
  }

  async function runColumn(col: Column, userText: string) {
    const history: Msg[] = [...col.msgs, { role: "user", content: userText }];
    patch(col.id, { msgs: [...history, { role: "assistant", content: "" }], busy: true, stats: "" });
    const started = performance.now();
    try {
      const usage = await streamChat(
        { model: col.model, temperature: temp, messages: system ? [{ role: "system", content: system }, ...history] : history },
        (t) => patch(col.id, (c) => ({ msgs: [...c.msgs.slice(0, -1), { role: "assistant", content: t }] })),
      );
      const secs = (performance.now() - started) / 1000;
      const out = usage?.completion_tokens ?? 0;
      patch(col.id, { busy: false, stats: usage ? `${usage.prompt_tokens ?? 0} in · ${out} out · ${secs.toFixed(1)}s · ${(out / secs).toFixed(0)} t/s` : `${secs.toFixed(1)}s` });
    } catch (e) {
      patch(col.id, (c) => ({ busy: false, msgs: [...c.msgs.slice(0, -1), { role: "assistant", content: `⚠ ${(e as Error).message}` }] }));
    }
  }

  function send() {
    const text = input.trim();
    if (!text || anyBusy) return;
    setInput("");
    cols.forEach((c) => c.model && runColumn(c, text));
  }

  return (
    <div className="flex h-screen flex-col">
      <SiteHeader />
      <div className="mx-auto grid w-full max-w-[1600px] flex-1 gap-6 overflow-hidden px-6 py-6 lg:grid-cols-[260px_1fr]">
        <aside className="space-y-5 overflow-y-auto">
          <div className="space-y-2">
            <p className="font-mono text-xs uppercase text-muted-foreground">System prompt</p>
            <Textarea rows={5} value={system} onChange={(e) => setSystem(e.target.value)} placeholder="You are a helpful assistant." />
          </div>
          <div className="space-y-3">
            <p className="flex justify-between font-mono text-xs uppercase text-muted-foreground">Temperature <span className="text-foreground">{temp.toFixed(1)}</span></p>
            <Slider min={0} max={2} step={0.1} value={[temp]} onValueChange={(v) => setTemp(v[0] ?? 0.7)} />
          </div>
          <Button variant="outline" className="w-full" onClick={addColumn} disabled={cols.length >= MAX_COLS}>
            <Columns2 className="mr-2 h-4 w-4" />Compare another model
          </Button>
          <Button variant="ghost" className="w-full" onClick={() => setCols((cs) => cs.map((c) => ({ ...c, msgs: [], stats: "" })))}>
            <Trash2 className="mr-2 h-4 w-4" />Clear all chats
          </Button>
          <p className="text-xs text-muted-foreground">Your message is sent to every model at once. Usage is billed to your credits.</p>
        </aside>

        <section className="flex min-h-0 flex-col gap-4">
          <div className="grid min-h-0 flex-1 gap-4" style={{ gridTemplateColumns: `repeat(${cols.length}, minmax(0, 1fr))` }}>
            {cols.map((c) => (
              <ChatColumn key={c.id} col={c} models={models} canRemove={cols.length > 1}
                onModel={(m) => patch(c.id, { model: m, msgs: [], stats: "" })}
                onRemove={() => setCols((cs) => cs.filter((x) => x.id !== c.id))} />
            ))}
          </div>
          <div className="rounded-lg border bg-card p-3">
            {!loading && !session ? (
              <p className="py-2 text-center text-sm text-muted-foreground"><Link to="/auth" className="text-brand hover:underline">Sign in</Link> to chat. Usage is billed to your credits.</p>
            ) : (
              <div className="flex gap-2">
                <Textarea rows={2} value={input} onChange={(e) => setInput(e.target.value)} className="resize-none"
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                  placeholder={cols.length > 1 ? `Message ${cols.length} models… (Enter to send)` : "Message… (Enter to send)"} />
                <Button onClick={send} disabled={anyBusy || !input.trim()} aria-label="Send"><Send className="h-4 w-4" /></Button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function ChatColumn({ col, models, canRemove, onModel, onRemove }: { col: Column; models: CatalogModel[]; canRemove: boolean; onModel: (m: string) => void; onRemove: () => void }) {
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [col.msgs]);
  const info = models.find((m) => m.id === col.model);
  return (
    <div className="flex min-h-0 flex-col rounded-lg border bg-card">
      <div className="flex items-center gap-2 border-b p-2">
        <Select value={col.model} onValueChange={onModel}>
          <SelectTrigger className="h-8 flex-1 border-0 bg-transparent"><SelectValue placeholder="Choose a model" /></SelectTrigger>
          <SelectContent className="max-h-80">{models.map((m) => <SelectItem key={m.id} value={m.id}>{m.display_name}</SelectItem>)}</SelectContent>
        </Select>
        {canRemove && <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Remove model" onClick={onRemove}><X className="h-4 w-4" /></Button>}
      </div>
      {info && <p className="border-b px-3 py-1.5 font-mono text-[10px] text-muted-foreground">${Number(info.input_price_per_m)}/M in · ${Number(info.output_price_per_m)}/M out{col.stats && ` · ${col.stats}`}</p>}
      <div className="flex-1 space-y-5 overflow-y-auto p-4">
        {col.msgs.length === 0 && <div className="flex h-full items-center justify-center text-sm text-muted-foreground">{models.length === 0 ? "No models available." : "Send a message to start."}</div>}
        {col.msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "ml-auto max-w-[85%] rounded-lg bg-accent px-3 py-2" : ""}>
            <p className="whitespace-pre-wrap text-sm leading-relaxed">{m.content || (col.busy && i === col.msgs.length - 1 ? "…" : "")}</p>
          </div>
        ))}
        <div ref={endRef} />
      </div>
    </div>
  );
}

export { Plus };
