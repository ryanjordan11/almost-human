import type { ReactNode } from "react";

// Tiny, dependency-free highlighter good enough for docs snippets (cURL, Python, JS/TS, Go, Rust, JSON).
const TOKEN =
  /(\/\/[^\n]*|#(?![!{])[^\n]*|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`|\b\d+(?:\.\d+)?\b|\b(?:import|from|export|const|let|var|await|async|function|return|for|of|in|if|else|new|def|class|package|func|use|fn|mut|pub|struct|impl|match|true|false|null|None|True|False|nil|print|println)\b|--?[a-zA-Z][\w-]*|\b[A-Za-z_][\w]*(?=\())/g;

const KW =
  /^(import|from|export|const|let|var|await|async|function|return|for|of|in|if|else|new|def|class|package|func|use|fn|mut|pub|struct|impl|match)$/;
const LIT = /^(true|false|null|None|True|False|nil)$/;

export function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const m of code.matchAll(TOKEN)) {
    const t = m[0];
    const start = m.index ?? 0;
    if (start > last) out.push(code.slice(last, start));
    let cls = "";
    if (t.startsWith("//") || (t.startsWith("#") && !t.startsWith("#!")))
      cls = "text-muted-foreground italic";
    else if (/^["'`]/.test(t)) {
      // JSON keys (string followed by colon) get a distinct colour
      const isKey = code.slice(start + t.length).match(/^\s*:/);
      cls = isKey ? "text-syntax-key" : "text-syntax-string";
    } else if (/^\d/.test(t)) cls = "text-syntax-number";
    else if (KW.test(t)) cls = "text-syntax-keyword";
    else if (LIT.test(t)) cls = "text-syntax-number";
    else if (t.startsWith("-")) cls = "text-syntax-fn";
    else if (t === "print" || t === "println") cls = "text-syntax-fn";
    else cls = "text-syntax-fn";
    out.push(
      <span key={i++} className={cls}>
        {t}
      </span>,
    );
    last = start + t.length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}
