import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Columns2, Plus, Send, Trash2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { getCatalog, type CatalogModel } from "@/lib/catalog.functions";
import { isChatModel } from "@/lib/aihubmix-catalog";
import { AppTopBar } from "@/components/AppTopBar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/playground")({
  validateSearch: (s: Record<string, unknown>): { model?: string | undefined } => ({
    model: typeof s["model"] === "string" ? s["model"] : undefined,
  }),
  loader: () => getCatalog(),
  head: () => ({
    meta: [
      { title: "Playground — 000 Labs" },
      {
        name: "description",
        content: "Chat with and compare 000 Labs models side by side in your browser.",
      },
      { property: "og:title", content: "Playground — 000 Labs" },
      {
        property: "og:description",
        content: "Chat with and compare models side by side in your browser.",
      },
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
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${data.session?.access_token}`,
    },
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
        if (delta) {
          text += delta;
          onText(text);
        }
      } catch {
        /* partial line */
      }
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
  const [cols, setCols] = useState<Column[]>([
    { id: 1, model: initial ?? models[0]?.id ?? "", msgs: [], busy: false, stats: "" },
  ]);
  const [system, setSystem] = useState("");
  const [temp, setTemp] = useState(0.7);
  const [input, setInput] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isModelMenuOpen, setIsModelMenuOpen] = useState(false);
  const [selectedModel, setSelectedModel] = useState({ id: "pro", label: "Pro", icon: "✨" });
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const anyBusy = cols.some((c) => c.busy);
  const handleInputChange = (e) => {
    setInput(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(Math.max(textareaRef.current.scrollHeight, 80), 250)}px`;
    }
  };
  const handleSend = () => {
    if (!input.trim() && selectedFiles.length === 0) return;
    setInput("");
    setSelectedFiles([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = "80px";
    }
  };
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const filesArray = Array.from(e.target.files);
      setSelectedFiles((prev) => [...prev, ...filesArray]);
      e.target.value = "";
    }
  };
  const removeFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };
  const selectModel = (model) => {
    setSelectedModel(model);
    setIsModelMenuOpen(false);
  };
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest(".model-select")) {
        setIsModelMenuOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);
  const patch = (id: number, p: Partial<Column> | ((c: Column) => Partial<Column>)) =>
    setCols((cs) =>
      cs.map((c) => (c.id === id ? { ...c, ...(typeof p === "function" ? p(c) : p) } : c)),
    );

  function addColumn() {
    if (cols.length >= MAX_COLS) return;
    const used = new Set(cols.map((c) => c.model));
    const m = models.find((x) => !used.has(x.id))?.id ?? models[0]?.id ?? "";
    setCols((cs) => [...cs, { id: nextId.current++, model: m, msgs: [], busy: false, stats: "" }]);
  }

  async function runColumn(col: Column, userText: string) {
    const history: Msg[] = [...col.msgs, { role: "user", content: userText }];
    patch(col.id, {
      msgs: [...history, { role: "assistant", content: "" }],
      busy: true,
      stats: "",
    });
    const started = performance.now();
    try {
      const usage = await streamChat(
        {
          model: col.model,
          temperature: temp,
          messages: system ? [{ role: "system", content: system }, ...history] : history,
        },
        (t) =>
          patch(col.id, (c) => ({
            msgs: [...c.msgs.slice(0, -1), { role: "assistant", content: t }],
          })),
      );
      const secs = (performance.now() - started) / 1000;
      const out = usage?.completion_tokens ?? 0;
      patch(col.id, {
        busy: false,
        stats: usage
          ? `${usage.prompt_tokens ?? 0} in · ${out} out · ${secs.toFixed(1)}s · ${(out / secs).toFixed(0)} t/s`
          : `${secs.toFixed(1)}s`,
      });
    } catch (e) {
      patch(col.id, (c) => ({
        busy: false,
        msgs: [...c.msgs.slice(0, -1), { role: "assistant", content: `⚠ ${(e as Error).message}` }],
      }));
    }
  }

  function send() {
    const text = input.trim();
    if (!text || anyBusy) return;
    setInput("");
    cols.forEach((c) => c.model && runColumn(c, text));
  }

  return (
    <>
      <style>{`
        .chat-container { position: relative; width: 100%; }
        .chat-glow {
          position: absolute; inset: -2px; border-radius: 30px;
          background: conic-gradient(from 0deg, #7c3aed, #ec4899, #3b82f6, #7c3aed);
          filter: blur(14px); opacity: 0; transition: opacity 0.3s ease;
        }
        .chat-container:hover .chat-glow { opacity: 0.85; }
        .chat-inner {
          position: relative; isolate: true;
          background: radial-gradient(ellipse 90% 70% at 50% -10%, #15151b 0%, #0a0a0b 72%);
          border: 1px solid rgba(255, 255, 255, 0.06); border-radius: 28px; padding: 16px;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.4), 0 8px 24px -12px rgba(0, 0, 0, 0.6);
          overflow: hidden;
        }
        .chat-attachments { display: flex; flex-wrap: wrap; gap: 8px; padding: 4px 8px 12px; }
        .file-badge {
          display: inline-flex; align-items: center; gap: 6px;
          background: rgba(255, 255, 255, 0.1); border: 1px solid rgba(255, 255, 255, 0.15);
          border-radius: 999px; padding: 4px 10px; font-size: 12px; color: #e2ebf5;
        }
        .file-badge button { background: transparent; border: none; color: rgba(255, 255, 255, 0.6); cursor: pointer; padding: 0; }
        .chat-textarea {
          width: 100%; resize: none; background: transparent; border: none; color: #fff; font: inherit; font-size: 16px;
          line-height: 1.6; padding: 4px 12px; min-height: 80px; max-height: 250px; outline: none;
        }
        .chat-textarea::placeholder { color: rgba(255, 255, 255, 0.4); }
        .chat-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 4px 0; }
        .chat-toolbar-left, .chat-toolbar-right { display: flex; align-items: center; gap: 4px; }
        .chat-btn {
          width: 32px; height: 32px; border-radius: 999px; border: none; background: transparent;
          color: rgba(255, 255, 255, 0.5); display: flex; align-items: center; justify_content: center;
          cursor: pointer; transition: all 0.15s;
        }
        .chat-btn:hover { background: rgba(255, 255, 255, 0.1); color: #fff; }
        .model-select { position: relative; }
        .model-btn {
          height: 32px; padding: 0 10px; border-radius: 999px; border: none; background: transparent;
          color: rgba(255, 255, 255, 0.7); display: flex; align-items: center; gap: 6px; font-size: 13px; cursor: pointer;
        }
        .model-btn:hover, .model-btn.active { background: rgba(255, 255, 255, 0.1); color: #fff; }
        .model-menu {
          position: absolute; bottom: calc(100% + 8px); right: 0; width: 260px;
          background: radial-gradient(ellipse 90% 70% at 50% -10%, #15151b 0%, #0a0a0b 72%);
          border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 16px; padding: 6px; display: none;
          box-shadow: 0 24px 60px -16px rgba(0, 0, 0, 0.72); z-index: 10;
        }
        .model-menu.active { display: block; }
        .model-option {
          width: 100%; display: flex; align-items: flex-start; gap: 10px; padding: 10px 12px; border: none;
          background: transparent; color: rgba(255, 255, 255, 0.85); text-align: left; border-radius: 12px; cursor: pointer;
        }
        .model-option:hover { background: rgba(255, 255, 255, 0.08); }
        .model-option.active { background: rgba(255, 255, 255, 0.1); }
        .model-option div { display: flex; flex-direction: column; gap: 2px; }
        .model-option small { color: rgba(255, 255, 255, 0.4); font-size: 11px; }
        .send-btn {
          width: 32px; height: 32px; border-radius: 999px; border: none; background: #dc2626; color: #fff;
          display: flex; align-items: center; justify-content: center; cursor: pointer;
        }
        .send-btn:disabled { background: rgba(255, 255, 255, 0.1); color: rgba(255, 255, 255, 0.3); cursor: not-allowed; }
      `}</style>
      <AppTopBar />
      <div className="flex min-h-screen flex-col" style={{ paddingTop: "calc(var(--u) * 120)" }}>
        <div className="mx-auto grid w-full max-w-[1600px] flex-1 gap-6 overflow-hidden px-6 py-6 lg:grid-cols-[260px_1fr]">
          <aside className="space-y-5 overflow-y-auto">
            <div className="space-y-2">
              <p className="font-mono text-xs uppercase text-muted-foreground">System prompt</p>
              <Textarea
                rows={5}
                value={system}
                onChange={(e) => setSystem(e.target.value)}
                placeholder="You are a helpful assistant."
              />
            </div>
            <div className="space-y-3">
              <p className="flex justify-between font-mono text-xs uppercase text-muted-foreground">
                Temperature <span className="text-foreground">{temp.toFixed(1)}</span>
              </p>
              <Slider
                min={0}
                max={2}
                step={0.1}
                value={[temp]}
                onValueChange={(v) => setTemp(v[0] ?? 0.7)}
              />
            </div>
            <Button
              variant="outline"
              className="w-full"
              onClick={addColumn}
              disabled={cols.length >= MAX_COLS}
            >
              <Columns2 className="mr-2 h-4 w-4" />
              Compare another model
            </Button>
            <Button
              variant="ghost"
              className="w-full"
              onClick={() => setCols((cs) => cs.map((c) => ({ ...c, msgs: [], stats: "" })))}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Clear all chats
            </Button>
            <p className="text-xs text-muted-foreground">
              Your message is sent to every model at once. Usage is billed to your credits.
            </p>
          </aside>

          <section className="flex min-h-0 flex-col gap-4">
            <div
              className="grid min-h-0 flex-1 gap-4"
              style={{ gridTemplateColumns: `repeat(${cols.length}, minmax(0, 1fr))` }}
            >
              {cols.map((c) => (
                <ChatColumn
                  key={c.id}
                  col={c}
                  models={models}
                  canRemove={cols.length > 1}
                  onModel={(m) => patch(c.id, { model: m, msgs: [], stats: "" })}
                  onRemove={() => setCols((cs) => cs.filter((x) => x.id !== c.id))}
                />
              ))}
            </div>
            <div className="rounded-lg border bg-card p-3">
              {!loading && !session ? (
                <p className="py-2 text-center text-sm text-muted-foreground">
                  <Link to="/auth" className="text-brand hover:underline">
                    Sign in
                  </Link>{" "}
                  to chat. Usage is billed to your credits.
                </p>
              ) : (
                <div className="chat-container">
                  <div className="chat-glow" />
                  <div className="chat-inner">
                    {selectedFiles.length > 0 && (
                      <div className="chat-attachments">
                        {selectedFiles.map((file, idx) => (
                          <span className="file-badge" key={idx}>
                            📄 {file.name}
                            <button onClick={() => removeFile(idx)}>✕</button>
                          </span>
                        ))}
                      </div>
                    )}
                    <textarea
                      ref={textareaRef}
                      className="chat-textarea"
                      placeholder="Ask anything, or drop files…"
                      rows={3}
                      value={input}
                      onChange={(e) => {
                        setInput(e.target.value);
                        if (textareaRef.current) {
                          textareaRef.current.style.height = "auto";
                          textareaRef.current.style.height = `${Math.min(Math.max(textareaRef.current.scrollHeight, 80), 250)}px`;
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          if (input.trim() || selectedFiles.length > 0) send();
                        }
                      }}
                    />
                    <div className="chat-toolbar">
                      <div className="chat-toolbar-left">
                        <button
                          className="chat-btn"
                          aria-label="Attach files"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84L9.41 17.41a2 2 0 0 1-2.83-2.83L15.07 6.1" />
                          </svg>
                        </button>
                        <button
                          className="chat-btn"
                          aria-label="Attach images"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                            <circle cx="9" cy="9" r="2" />
                            <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                          </svg>
                        </button>
                        <input
                          type="file"
                          ref={fileInputRef}
                          multiple
                          accept="image/*,application/pdf,text/*"
                          hidden
                          onChange={handleFileChange}
                        />
                      </div>
                      <div className="chat-toolbar-right">
                        <div className="model-select">
                          <button
                            className={`model-btn ${isModelMenuOpen ? "active" : ""}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsModelMenuOpen(!isModelMenuOpen);
                            }}
                          >
                            <span>{selectedModel.icon}</span>
                            <span>{selectedModel.label}</span>
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="m6 9 6 6 6-6" />
                            </svg>
                          </button>
                          <div className={`model-menu ${isModelMenuOpen ? "active" : ""}`}>
                            <button
                              className={`model-option ${selectedModel.id === "fast" ? "active" : ""}`}
                              onClick={() => selectModel({ id: "fast", label: "Fast", icon: "🚀" })}
                            >
                              <span>🚀</span>
                              <div>
                                <div>Fast</div>
                                <small>Snappiest replies</small>
                              </div>
                            </button>
                            <button
                              className={`model-option ${selectedModel.id === "thinking" ? "active" : ""}`}
                              onClick={() =>
                                selectModel({ id: "thinking", label: "Thinking", icon: "💡" })
                              }
                            >
                              <span>💡</span>
                              <div>
                                <div>Thinking</div>
                                <small>Step by step reasoning</small>
                              </div>
                            </button>
                            <button
                              className={`model-option ${selectedModel.id === "pro" ? "active" : ""}`}
                              onClick={() => selectModel({ id: "pro", label: "Pro", icon: "✨" })}
                            >
                              <span>✨</span>
                              <div>
                                <div>Pro</div>
                                <small>Top quality with multimodal</small>
                              </div>
                            </button>
                          </div>
                        </div>
                        <button
                          className="send-btn"
                          disabled={!input.trim() && selectedFiles.length === 0}
                          onClick={send}
                        >
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="m5 12 7-7 7 7" />
                            <path d="M12 19V5" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

function ChatColumn({
  col,
  models,
  canRemove,
  onModel,
  onRemove,
}: {
  col: Column;
  models: CatalogModel[];
  canRemove: boolean;
  onModel: (m: string) => void;
  onRemove: () => void;
}) {
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [col.msgs]);
  const info = models.find((m) => m.id === col.model);
  return (
    <div className="flex min-h-0 flex-col rounded-lg border bg-card">
      <div className="flex items-center gap-2 border-b p-2">
        <Select value={col.model} onValueChange={onModel}>
          <SelectTrigger className="h-8 flex-1 border-0 bg-transparent">
            <SelectValue placeholder="Choose a model" />
          </SelectTrigger>
          <SelectContent className="max-h-80">
            {models.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                {m.display_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {canRemove && (
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8"
            aria-label="Remove model"
            onClick={onRemove}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
      {info && (
        <p className="border-b px-3 py-1.5 font-mono text-[10px] text-muted-foreground">
          ${Number(info.input_price_per_m)}/M in · ${Number(info.output_price_per_m)}/M out
          {col.stats && ` · ${col.stats}`}
        </p>
      )}
      <div className="flex-1 space-y-5 overflow-y-auto p-4">
        {col.msgs.length === 0 && (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            {models.length === 0 ? "No models available." : "Send a message to start."}
          </div>
        )}
        {col.msgs.map((m, i) => (
          <div
            key={i}
            className={
              m.role === "user" ? "ml-auto max-w-[85%] rounded-lg bg-accent px-3 py-2" : ""
            }
          >
            <p className="whitespace-pre-wrap text-sm leading-relaxed">
              {m.content || (col.busy && i === col.msgs.length - 1 ? "…" : "")}
            </p>
          </div>
        ))}
        <div ref={endRef} />
      </div>
    </div>
  );
}

export { Plus };
