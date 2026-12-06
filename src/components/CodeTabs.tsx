import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { highlight } from "@/lib/highlight";

export function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      aria-label="Copy code"
      onClick={() => {
        navigator.clipboard.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
      className="rounded p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
    >
      {done ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
    </button>
  );
}

export function CodeBlock({ code, label }: { code: string; label?: string }) {
  return (
    <div className="my-4 overflow-hidden rounded-lg border bg-card">
      <div className="flex items-center justify-between border-b px-4 py-1.5">
        <span className="font-mono text-xs text-muted-foreground">{label ?? ""}</span>
        <CopyButton text={code} />
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed">
        <code>{highlight(code)}</code>
      </pre>
    </div>
  );
}

export function CodeTabs({ tabs }: { tabs: { label: string; code: string }[] }) {
  const [i, setI] = useState(0);
  const cur = tabs[i] ?? tabs[0]!;
  return (
    <div className="my-4 overflow-hidden rounded-lg border bg-card">
      <div className="flex items-center justify-between border-b pr-2">
        <div className="flex">
          {tabs.map((t, idx) => (
            <button
              key={t.label}
              onClick={() => setI(idx)}
              className={`border-b-2 px-4 py-2 font-mono text-xs transition-colors ${idx === i ? "border-brand text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <CopyButton text={cur.code} />
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed">
        <code>{highlight(cur.code)}</code>
      </pre>
    </div>
  );
}
