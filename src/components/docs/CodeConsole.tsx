import { useState } from "react";
import { CopyButton } from "@/components/CodeTabs";
import { highlight } from "@/lib/highlight";

export type ConsoleSpec = {
  title: string;
  request: { label: string; code: string }[];
  responses: { label: string; tone: "ok" | "err"; code: string }[];
};

/** Right-hand sticky console: language tabs for the request + tabbed response inspector. */
export function CodeConsole({ spec }: { spec: ConsoleSpec }) {
  const [lang, setLang] = useState(0);
  const [resp, setResp] = useState(0);
  const req = spec.request[lang] ?? spec.request[0];
  const res = spec.responses[resp] ?? spec.responses[0];
  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-lg border bg-card">
        <div className="flex items-center justify-between border-b px-3 py-2">
          <span className="font-mono text-xs text-muted-foreground">{spec.title}</span>
          {req && <CopyButton text={req.code} />}
        </div>
        <div className="flex border-b">
          {spec.request.map((r, i) => (
            <button
              key={r.label}
              onClick={() => setLang(i)}
              className={`border-b-2 px-3 py-1.5 font-mono text-[11px] ${i === lang ? "border-brand text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            >
              {r.label}
            </button>
          ))}
        </div>
        <pre className="max-h-[42vh] overflow-auto p-4 font-mono text-[12px] leading-relaxed">
          <code>{req ? highlight(req.code) : null}</code>
        </pre>
      </div>
      {spec.responses.length > 0 && (
        <div className="overflow-hidden rounded-lg border bg-card">
          <div className="flex items-center justify-between border-b pr-2">
            <div className="flex">
              {spec.responses.map((r, i) => (
                <button
                  key={r.label}
                  onClick={() => setResp(i)}
                  className={`flex items-center gap-1.5 border-b-2 px-3 py-2 font-mono text-[11px] ${i === resp ? "border-brand text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${r.tone === "ok" ? "bg-success" : "bg-destructive"}`}
                  />
                  {r.label}
                </button>
              ))}
            </div>
            {res && <CopyButton text={res.code} />}
          </div>
          <pre className="max-h-[36vh] overflow-auto p-4 font-mono text-[12px] leading-relaxed">
            <code>{res ? highlight(res.code) : null}</code>
          </pre>
        </div>
      )}
    </div>
  );
}
