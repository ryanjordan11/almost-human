import type { ComponentType, ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Clock, KeyRound, Link2 } from "lucide-react";
import { CodeBlock, CodeTabs } from "@/components/CodeTabs";
import { useApiBase } from "@/lib/origin";
import type { ConsoleSpec } from "./CodeConsole";

const M = "openai/gpt-4o-mini";

/* ---------- primitives ---------- */
function H2({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2
      id={id}
      className="mb-3 mt-12 scroll-mt-20 border-t pt-8 text-xl font-semibold tracking-tight first:mt-0 first:border-0 first:pt-0"
    >
      {children}
    </h2>
  );
}
function H3({ children }: { children: ReactNode }) {
  return <h3 className="mb-2 mt-6 font-semibold">{children}</h3>;
}
function P({ children }: { children: ReactNode }) {
  return <p className="my-3 leading-7 text-muted-foreground">{children}</p>;
}
function C({ children }: { children: ReactNode }) {
  return (
    <code className="rounded bg-accent px-1.5 py-0.5 font-mono text-[13px] text-foreground">
      {children}
    </code>
  );
}
function Note({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "warn" }) {
  return (
    <div
      className={`my-4 rounded-lg border p-4 text-sm leading-6 ${tone === "warn" ? "border-destructive/40 bg-destructive/5" : "border-brand/40 bg-brand/5"}`}
    >
      {children}
    </div>
  );
}
function Ol({ items }: { items: ReactNode[] }) {
  return (
    <ol className="my-4 space-y-3">
      {items.map((it, i) => (
        <li key={i} className="flex gap-3 leading-7 text-muted-foreground">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-xs text-foreground">
            {i + 1}
          </span>
          <span>{it}</span>
        </li>
      ))}
    </ol>
  );
}
function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="my-4 overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
          <tr>
            {head.map((h) => (
              <th key={h} className="p-3 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j} className="p-3 align-top">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function Type({ t }: { t: string }) {
  return (
    <span className="rounded border border-syntax-key/30 px-1.5 py-0.5 font-mono text-[10px] text-syntax-key">
      {t}
    </span>
  );
}
function Req({ required }: { required?: boolean | undefined }) {
  return required ? (
    <span className="rounded border border-destructive/40 px-1.5 py-0.5 font-mono text-[10px] text-destructive">
      required
    </span>
  ) : (
    <span className="font-mono text-[10px] text-muted-foreground">optional</span>
  );
}
type Field = {
  name: string;
  type: string;
  required?: boolean;
  def?: string;
  desc: ReactNode;
  children?: Field[];
};
function Fields({ fields }: { fields: Field[] }) {
  return (
    <div className="my-4 divide-y rounded-lg border">
      {fields.map((f) => (
        <div key={f.name} className="p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-semibold">{f.name}</span>
            <Type t={f.type} />
            <Req required={f.required} />
            {f.def && (
              <span className="font-mono text-[10px] text-muted-foreground">
                default: <span className="text-foreground">{f.def}</span>
              </span>
            )}
          </div>
          <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{f.desc}</p>
          {f.children && (
            <div className="mt-3 border-l pl-4">
              <Fields fields={f.children} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
function Endpoint({ method, path }: { method: string; path: string }) {
  const base = useApiBase();
  return (
    <div className="my-4 flex items-center gap-3 overflow-x-auto rounded-lg border bg-card px-4 py-3 font-mono text-sm">
      <span
        className={
          method === "POST" ? "font-semibold text-method-post" : "font-semibold text-method-get"
        }
      >
        {method}
      </span>
      <span className="text-muted-foreground">{base}</span>
      <span className="-ml-3">{path}</span>
    </div>
  );
}

/* ---------- shared samples ---------- */
const OK_JSON = `{
  "id": "chatcmpl-9f2c1a",
  "object": "chat.completion",
  "created": 1760400000,
  "model": "${M}",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "42 — according to Douglas Adams."
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 14,
    "completion_tokens": 9,
    "total_tokens": 23
  }
}`;
const STREAM_SAMPLE = `data: {"id":"chatcmpl-9f2c1a","object":"chat.completion.chunk","model":"${M}","choices":[{"index":0,"delta":{"role":"assistant","content":""}}]}

data: {"id":"chatcmpl-9f2c1a","object":"chat.completion.chunk","model":"${M}","choices":[{"index":0,"delta":{"content":"42"}}]}

data: {"id":"chatcmpl-9f2c1a","object":"chat.completion.chunk","model":"${M}","choices":[{"index":0,"delta":{"content":" — according to Douglas Adams."}}]}

data: {"id":"chatcmpl-9f2c1a","object":"chat.completion.chunk","model":"${M}","choices":[{"index":0,"delta":{},"finish_reason":"stop"}],"usage":{"prompt_tokens":14,"completion_tokens":9,"total_tokens":23}}

data: [DONE]`;
const errJson = (message: string, type: string, code: string | null = null) =>
  `{\n  "error": {\n    "message": "${message}",\n    "type": "${type}",\n    "code": ${code ? `"${code}"` : "null"}\n  }\n}`;
const E401 = errJson("Invalid API key", "authentication_error");
const E402 = errJson(
  "Insufficient credits. Add credits in your dashboard.",
  "insufficient_quota",
  "insufficient_quota",
);
const E403 = errJson("This API key is not allowed to use openai/o1", "permission_error");
const E404 = errJson(
  "Model 'openai/gpt-5-ultra' not found",
  "invalid_request_error",
  "model_not_found",
);
const E429 = errJson(
  "Rate limit exceeded. Retry after a short delay.",
  "rate_limit_error",
  "rate_limit_exceeded",
);
const E500 = errJson("Upstream provider timed out", "upstream_error");
const MODELS_JSON = `{
  "object": "list",
  "data": [
    {
      "id": "anthropic/claude-3.5-sonnet",
      "object": "model",
      "created": 1760400000,
      "owned_by": "almost-human"
    },
    {
      "id": "${M}",
      "object": "model",
      "created": 1760400000,
      "owned_by": "almost-human"
    }
  ]
}`;

function chatSnippets(base: string, stream = false) {
  const s = stream;
  return [
    {
      label: "cURL",
      code: `curl ${base}/chat/completions \\\n  -H "Authorization: Bearer $(printenv 000_LABS_API_KEY)" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "model": "${M}",\n    "messages": [\n      {"role": "user", "content": "What is the meaning of life?"}\n    ]${s ? `,\n    "stream": true` : ""}\n  }'${s ? " --no-buffer" : ""}`,
    },
    {
      label: "Python",
      code: s
        ? `import os\nfrom openai import OpenAI\n\nclient = OpenAI(base_url="${base}", api_key=os.environ.get("000_LABS_API_KEY"))\n\nstream = client.chat.completions.create(\n    model="${M}",\n    messages=[{"role": "user", "content": "What is the meaning of life?"}],\n    stream=True,\n)\nfor chunk in stream:\n    print(chunk.choices[0].delta.content or "", end="", flush=True)`
        : `import os\nfrom openai import OpenAI\n\nclient = OpenAI(\n    base_url="${base}",\n    api_key=os.environ.get("000_LABS_API_KEY"),\n)\n\ncompletion = client.chat.completions.create(\n    model="${M}",\n    messages=[{"role": "user", "content": "What is the meaning of life?"}],\n)\nprint(completion.choices[0].message.content)`,
    },
    {
      label: "TypeScript",
      code: s
        ? `import OpenAI from "openai";\n\nconst client = new OpenAI({ baseURL: "${base}", apiKey: process.env["000_LABS_API_KEY"] });\n\nconst stream = await client.chat.completions.create({\n  model: "${M}",\n  messages: [{ role: "user", content: "What is the meaning of life?" }],\n  stream: true,\n});\nfor await (const chunk of stream) {\n  process.stdout.write(chunk.choices[0]?.delta?.content ?? "");\n}`
        : `import OpenAI from "openai";\n\nconst client = new OpenAI({\n  baseURL: "${base}",\n  apiKey: process.env["000_LABS_API_KEY"],\n});\n\nconst completion = await client.chat.completions.create({\n  model: "${M}",\n  messages: [{ role: "user", content: "What is the meaning of life?" }],\n});\nconsole.log(completion.choices[0].message.content);`,
    },
    {
      label: "Go",
      code: `package main\n\nimport (\n\t"context"\n\t"fmt"\n\t"os"\n\n\t"github.com/openai/openai-go"\n\t"github.com/openai/openai-go/option"\n)\n\nfunc main() {\n\tclient := openai.NewClient(\n\t\toption.WithBaseURL("${base}/"),\n\t\toption.WithAPIKey(os.Getenv("000_LABS_API_KEY")),\n\t)\n\tresp, err := client.Chat.Completions.New(context.TODO(), openai.ChatCompletionNewParams{\n\t\tModel: "${M}",\n\t\tMessages: []openai.ChatCompletionMessageParamUnion{\n\t\t\topenai.UserMessage("What is the meaning of life?"),\n\t\t},\n\t})\n\tif err != nil {\n\t\tpanic(err)\n\t}\n\tfmt.Println(resp.Choices[0].Message.Content)\n}`,
    },
  ];
}

const chatConsole = (base: string, stream = false): ConsoleSpec => ({
  title: "POST /v1/chat/completions",
  request: chatSnippets(base, stream),
  responses: [
    stream
      ? { label: "200 stream", tone: "ok", code: STREAM_SAMPLE }
      : { label: "200", tone: "ok", code: OK_JSON },
    stream
      ? { label: "200 JSON", tone: "ok", code: OK_JSON }
      : { label: "200 stream", tone: "ok", code: STREAM_SAMPLE },
    { label: "401", tone: "err", code: E401 },
    { label: "429", tone: "err", code: E429 },
  ],
});

/* ---------- pages ---------- */
function Quickstart() {
  const base = useApiBase();
  const cards = [
    {
      icon: Clock,
      title: "5-minute setup",
      desc: "Create a key, add credits, send a request.",
      to: "#setup",
    },
    {
      icon: KeyRound,
      title: "Authentication",
      desc: "Bearer tokens with sk-000- keys.",
      slug: "authentication",
    },
    { icon: Link2, title: "Base URLs", desc: "One OpenAI-compatible endpoint.", slug: "base-urls" },
  ];
  return (
    <>
      <div className="mb-10 grid gap-3 sm:grid-cols-3">
        {cards.map((c) => {
          const inner = (
            <>
              <c.icon className="h-5 w-5 text-brand" />
              <p className="mt-3 font-semibold">{c.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{c.desc}</p>
              <ArrowRight className="mt-3 h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
            </>
          );
          const cls = "group rounded-lg border bg-card p-5 transition-colors hover:border-brand/50";
          return c.slug ? (
            <Link key={c.title} to="/docs/$slug" params={{ slug: c.slug }} className={cls}>
              {inner}
            </Link>
          ) : (
            <a key={c.title} href={c.to} className={cls}>
              {inner}
            </a>
          );
        })}
      </div>
      <P>
        000 Labs is a drop-in replacement for the OpenAI API with access to every model in the{" "}
        <Link to="/models" className="text-brand hover:underline">
          catalog
        </Link>
        . If your code already uses an OpenAI SDK, change two values — the base URL and the API key.
      </P>
      <H2 id="setup">Setup</H2>
      <Ol
        items={[
          <>
            <Link to="/auth" className="text-brand hover:underline">
              Create an account
            </Link>{" "}
            and open <b className="text-foreground">API Keys</b> in your dashboard. Keys start with{" "}
            <C>sk-000-</C> and are shown once.
          </>,
          <>
            Add credits under <b className="text-foreground">Credits</b>. Requests are billed per
            million tokens at each model's listed price.
          </>,
          <>
            Point your SDK at <C>{base}</C> and send a request:
          </>,
        ]}
      />
      <CodeTabs tabs={chatSnippets(base)} />
      <H2>Next steps</H2>
      <Table
        head={["Guide", "What you'll learn"]}
        rows={[
          [
            <DocLink slug="parameters">Parameters & Schema</DocLink>,
            "Every request field, type and default.",
          ],
          [<DocLink slug="streaming">Streaming</DocLink>, "Render tokens as they arrive."],
          [<DocLink slug="errors">Errors</DocLink>, "Status codes and how to retry."],
          [<DocLink slug="cursor">Cursor</DocLink>, "Use 000 Labs models in your editor."],
        ]}
      />
    </>
  );
}
function DocLink({ slug, children }: { slug: string; children: ReactNode }) {
  return (
    <Link to="/docs/$slug" params={{ slug }} className="text-brand hover:underline">
      {children}
    </Link>
  );
}

function Authentication() {
  const base = useApiBase();
  return (
    <>
      <P>
        Authenticate every request with your API key as a bearer token in the <C>Authorization</C>{" "}
        header. Requests without a valid key return <C>401</C>.
      </P>
      <CodeBlock label="HTTP header" code={`Authorization: Bearer <000_LABS_API_KEY>`} />
      <H2>Environment variables</H2>
      <P>
        Store your 000 Labs key as <C>000_LABS_API_KEY</C>. Since the name begins with digits, use{" "}
        <C>env</C> to pass it to your application:
      </P>
      <CodeBlock
        label="shell"
        code={`env 000_LABS_API_KEY="<your 000 Labs API key>" python3 app.py`}
      />
      <H2>Key options</H2>
      <Table
        head={["Option", "Effect when exceeded / not matched"]}
        rows={[
          [
            "Credit limit",
            <>
              Requests return <C>402</C> once the key's lifetime spend reaches its limit.
            </>,
          ],
          [
            "Expiration",
            <>
              Requests return <C>401</C> after the expiry date.
            </>,
          ],
          [
            "Model access",
            <>
              Requests for models outside the list return <C>403</C>. Ranges like <C>openai/*</C>{" "}
              are supported.
            </>,
          ],
          [
            "IP allowlist",
            <>
              Requests from other IPs return <C>403</C>. Single IPs and IPv4 CIDR ranges are
              supported.
            </>,
          ],
        ]}
      />
      <Note tone="warn">
        <b>Keep keys secret.</b> Never ship a key in browser or mobile code. Keys are stored hashed
        — if you lose one, revoke it and create a new one.
      </Note>
    </>
  );
}

function BaseUrls() {
  const base = useApiBase();
  return (
    <>
      <P>All endpoints share one OpenAI-compatible base URL:</P>
      <CodeBlock label="Base URL" code={base} />
      <Table
        head={["Method", "Path", "Description"]}
        rows={[
          [
            <span className="font-mono text-xs font-semibold text-method-post">POST</span>,
            <DocLink slug="chat-completions">
              <span className="font-mono text-xs">/chat/completions</span>
            </DocLink>,
            "Create a chat completion (streaming or not).",
          ],
          [
            <span className="font-mono text-xs font-semibold text-method-get">GET</span>,
            <DocLink slug="models">
              <span className="font-mono text-xs">/models</span>
            </DocLink>,
            "List available models.",
          ],
        ]}
      />
      <P>
        Model IDs use the <C>provider/model</C> format, e.g. <C>anthropic/claude-3.5-sonnet</C>.
        Browse every ID on the{" "}
        <Link to="/models" className="text-brand hover:underline">
          Models
        </Link>{" "}
        page.
      </P>
    </>
  );
}

function ChatCompletions() {
  return (
    <>
      <Endpoint method="POST" path="/chat/completions" />
      <P>
        Generates the next assistant message for a conversation. Fully compatible with the OpenAI
        Chat Completions API, so existing SDKs work unchanged.
      </P>
      <H2>Request body</H2>
      <Fields fields={CORE_FIELDS} />
      <P>
        See <DocLink slug="parameters">Parameters & Schema</DocLink> for every supported field.
      </P>
      <H2>Response</H2>
      <Fields
        fields={[
          {
            name: "id",
            type: "string",
            required: true,
            desc: "Unique identifier for the completion.",
          },
          {
            name: "model",
            type: "string",
            required: true,
            desc: "The 000 Labs model ID that served the request.",
          },
          {
            name: "choices",
            type: "array",
            required: true,
            desc: "Generated messages.",
            children: [
              {
                name: "message",
                type: "object",
                required: true,
                desc: (
                  <>
                    The assistant message with <C>role</C> and <C>content</C> (and <C>tool_calls</C>{" "}
                    when tools are used).
                  </>
                ),
              },
              {
                name: "finish_reason",
                type: "string",
                required: true,
                desc: (
                  <>
                    <C>stop</C>, <C>length</C>, <C>tool_calls</C> or <C>content_filter</C>.
                  </>
                ),
              },
            ],
          },
          {
            name: "usage",
            type: "object",
            required: true,
            desc: (
              <>
                Token counts used for billing: <C>prompt_tokens</C>, <C>completion_tokens</C>,{" "}
                <C>total_tokens</C>.
              </>
            ),
          },
        ]}
      />
    </>
  );
}

function Models() {
  const base = useApiBase();
  return (
    <>
      <Endpoint method="GET" path="/models" />
      <P>Returns every model your key can call, in the OpenAI list format.</P>
      <CodeBlock
        label="cURL"
        code={`curl ${base}/models \\\n  -H "Authorization: Bearer $(printenv 000_LABS_API_KEY)"`}
      />
      <H2>Response fields</H2>
      <Fields
        fields={[
          {
            name: "data[].id",
            type: "string",
            required: true,
            desc: (
              <>
                Model ID to pass as <C>model</C>.
              </>
            ),
          },
          { name: "data[].owned_by", type: "string", required: true, desc: "Always almost-human." },
          { name: "data[].created", type: "integer", required: true, desc: "Unix timestamp." },
        ]}
      />
      <P>
        Pricing, context windows and speed are listed on the{" "}
        <Link to="/models" className="text-brand hover:underline">
          Models
        </Link>{" "}
        page.
      </P>
    </>
  );
}

const CORE_FIELDS: Field[] = [
  {
    name: "model",
    type: "string",
    required: true,
    desc: (
      <>
        Model ID such as <C>anthropic/claude-3.5-sonnet</C>.
      </>
    ),
  },
  {
    name: "messages",
    type: "array",
    required: true,
    desc: "The conversation so far.",
    children: [
      {
        name: "role",
        type: "enum",
        required: true,
        desc: (
          <>
            <C>system</C>, <C>user</C>, <C>assistant</C> or <C>tool</C>.
          </>
        ),
      },
      {
        name: "content",
        type: "string | array",
        required: true,
        desc: "Text, or an array of text and image_url parts for vision models.",
      },
      {
        name: "tool_call_id",
        type: "string",
        desc: (
          <>
            Required when <C>role</C> is <C>tool</C>.
          </>
        ),
      },
    ],
  },
  {
    name: "stream",
    type: "boolean",
    def: "false",
    desc: (
      <>
        Stream tokens as server-sent events. See <DocLink slug="streaming">Streaming</DocLink>.
      </>
    ),
  },
  {
    name: "temperature",
    type: "number",
    def: "1",
    desc: "0–2. Higher values give more random output.",
  },
  {
    name: "max_tokens",
    type: "integer",
    def: "model max",
    desc: "Maximum tokens to generate in the reply.",
  },
];

function Parameters() {
  return (
    <>
      <P>
        The request body follows the OpenAI Chat Completions schema. Unknown fields are passed
        through to the model when supported.
      </P>
      <H2>Core</H2>
      <Fields fields={CORE_FIELDS} />
      <H2>Sampling</H2>
      <Fields
        fields={[
          {
            name: "top_p",
            type: "number",
            def: "1",
            desc: "0–1. Nucleus sampling; change this or temperature, not both.",
          },
          {
            name: "frequency_penalty",
            type: "number",
            def: "0",
            desc: "-2–2. Penalises repeated tokens.",
          },
          {
            name: "presence_penalty",
            type: "number",
            def: "0",
            desc: "-2–2. Encourages new topics.",
          },
          {
            name: "stop",
            type: "string | string[]",
            def: "null",
            desc: "Up to 4 sequences where generation stops.",
          },
          {
            name: "seed",
            type: "integer",
            def: "null",
            desc: "Best-effort deterministic sampling.",
          },
          {
            name: "n",
            type: "integer",
            def: "1",
            desc: "Number of choices to generate. You're billed for all of them.",
          },
        ]}
      />
      <H2>Tools</H2>
      <Fields
        fields={[
          {
            name: "tools",
            type: "array",
            def: "null",
            desc: "Functions the model may call.",
            children: [
              {
                name: "type",
                type: "string",
                required: true,
                desc: (
                  <>
                    Always <C>function</C>.
                  </>
                ),
              },
              { name: "function.name", type: "string", required: true, desc: "Function name." },
              { name: "function.description", type: "string", desc: "What the function does." },
              {
                name: "function.parameters",
                type: "JSON Schema",
                desc: "Arguments the function accepts.",
              },
            ],
          },
          {
            name: "tool_choice",
            type: "string | object",
            def: "auto",
            desc: (
              <>
                <C>none</C>, <C>auto</C>, <C>required</C>, or a specific function.
              </>
            ),
          },
        ]}
      />
      <H2>Output format</H2>
      <Fields
        fields={[
          {
            name: "response_format",
            type: "object",
            def: '{"type":"text"}',
            desc: (
              <>
                <C>{'{"type":"json_object"}'}</C> for JSON mode, or <C>json_schema</C> with a schema
                for structured outputs.
              </>
            ),
          },
        ]}
      />
      <CodeBlock
        label="Example: JSON mode"
        code={`{\n  "model": "${M}",\n  "response_format": { "type": "json_object" },\n  "messages": [\n    { "role": "system", "content": "Reply in JSON." },\n    { "role": "user", "content": "List 3 primary colours." }\n  ]\n}`}
      />
      <Note>
        Not every model supports every field. Tools and JSON mode work on most OpenAI, Anthropic,
        Google and Mistral models.
      </Note>
    </>
  );
}

function Streaming() {
  return (
    <>
      <P>
        Set <C>"stream": true</C> to receive the response as{" "}
        <b className="text-foreground">server-sent events</b>. Each event is a line starting with{" "}
        <C>data: </C> followed by a JSON chunk; the stream ends with <C>data: [DONE]</C>.
      </P>
      <H2>Chunk format</H2>
      <CodeBlock label="text/event-stream" code={STREAM_SAMPLE} />
      <Table
        head={["Field", "Description"]}
        rows={[
          [
            <C>choices[0].delta.content</C>,
            "The new text in this chunk. Append it to your output.",
          ],
          [
            <C>choices[0].finish_reason</C>,
            <>
              Set on the final content chunk (<C>stop</C>, <C>length</C>, …).
            </>,
          ],
          [<C>usage</C>, "Token counts, sent on the last chunk."],
        ]}
      />
      <H2>Parsing SSE manually</H2>
      <P>
        SDKs handle this for you. Without one, read the body incrementally, split on newlines and
        keep any partial line for the next read:
      </P>
      <CodeBlock
        label="TypeScript (fetch)"
        code={`const res = await fetch(url, { method: "POST", headers, body });\nconst reader = res.body!.getReader();\nconst decoder = new TextDecoder();\nlet buffer = "";\n\nwhile (true) {\n  const { done, value } = await reader.read();\n  if (done) break;\n  buffer += decoder.decode(value, { stream: true });\n  const lines = buffer.split("\\n");\n  buffer = lines.pop() ?? ""; // keep partial line\n\n  for (const line of lines) {\n    if (!line.startsWith("data: ")) continue;\n    const data = line.slice(6).trim();\n    if (data === "[DONE]") return;\n    const chunk = JSON.parse(data);\n    process.stdout.write(chunk.choices[0]?.delta?.content ?? "");\n  }\n}`}
      />
      <Note>
        Errors that happen before streaming starts return a normal JSON error with a status code.
        Lines starting with <C>:</C> are keep-alive comments — ignore them.
      </Note>
    </>
  );
}

function Errors() {
  return (
    <>
      <P>Errors use the OpenAI error shape, so SDK exception classes work as expected.</P>
      <CodeBlock
        label="Error shape"
        code={errJson("Human-readable description", "error_type", "optional_code")}
      />
      <H2>Status codes</H2>
      <Table
        head={["Status", "Type", "Meaning", "What to do"]}
        rows={[
          [
            <C>400</C>,
            "invalid_request_error",
            "Malformed body or bad parameter.",
            "Fix the request; don't retry.",
          ],
          [
            <C>401</C>,
            "authentication_error",
            "Missing, invalid, revoked or expired key.",
            "Check the Authorization header.",
          ],
          [
            <C>402</C>,
            "insufficient_quota",
            "Balance is empty or the key hit its credit limit.",
            "Add credits or raise the key's limit.",
          ],
          [
            <C>403</C>,
            "permission_error",
            "Model or IP not allowed for this key.",
            "Update the key's model or IP settings.",
          ],
          [
            <C>404</C>,
            "invalid_request_error",
            "Unknown model ID.",
            <>
              Check <C>/v1/models</C>.
            </>,
          ],
          [
            <C>429</C>,
            "rate_limit_error",
            "Too many requests for this key.",
            "Back off and retry.",
          ],
          [
            <>
              <C>500</C> / <C>502</C>
            </>,
            "upstream_error",
            "Model provider failed or timed out.",
            "Retry with backoff.",
          ],
        ]}
      />
      <H2>Examples</H2>
      <H3>401 Unauthorized</H3>
      <CodeBlock code={E401} />
      <H3>402 Insufficient credits</H3>
      <CodeBlock code={E402} />
      <H3>403 Model not allowed</H3>
      <CodeBlock code={E403} />
      <H3>404 Unknown model</H3>
      <CodeBlock code={E404} />
      <H3>429 Rate limited</H3>
      <CodeBlock code={E429} />
      <H3>500 Upstream timeout</H3>
      <CodeBlock code={E500} />
      <H2>Retrying</H2>
      <P>
        Retry <C>429</C> and <C>5xx</C> with exponential backoff and jitter. The official SDKs retry
        twice by default; raise it with <C>max_retries</C>:
      </P>
      <CodeBlock
        label="Python"
        code={`import os\nfrom openai import OpenAI\n\nclient = OpenAI(base_url="https://api.almosthuman.org.uk/v1", api_key=os.environ.get("000_LABS_API_KEY"), max_retries=5)`}
      />
    </>
  );
}

function Limits() {
  return (
    <>
      <H2>Billing</H2>
      <P>
        Each request is charged from your credit balance: prompt tokens × the model's prompt price
        plus completion tokens × its completion price, per million tokens. Requests are rejected
        with <C>402</C> when your balance reaches $0.
      </P>
      <H2>Per-key controls</H2>
      <Table
        head={["Control", "Set in", "Default"]}
        rows={[
          ["Credit limit (USD)", "API Keys → Create / Edit", "Unlimited"],
          ["Expiration", "API Keys → Create / Edit", "Never"],
          ["Model access", "API Keys → Create / Edit", "All models"],
          ["IP allowlist", "API Keys → Create / Edit", "Any IP"],
        ]}
      />
      <H2>Rate limits</H2>
      <P>
        Each key has a platform rate limit measured over a rolling 60-second window. When exceeded,
        requests return <C>429</C> — retry with backoff. Contact us if you need higher throughput.
      </P>
      <H2>Tracking usage</H2>
      <P>
        Every request appears under <b className="text-foreground">Logs</b> with tokens, latency and
        cost. <b className="text-foreground">Usage by API Key</b> breaks spend down per key.
      </P>
    </>
  );
}

/* ---------- integrations ---------- */
function Cursor() {
  const base = useApiBase();
  return (
    <>
      <Ol
        items={[
          <>
            Open <b className="text-foreground">Cursor Settings → Models</b>.
          </>,
          <>
            Under <b className="text-foreground">OpenAI API Key</b>, paste the value of your{" "}
            <C>000_LABS_API_KEY</C> and enable it.
          </>,
          <>
            Turn on <b className="text-foreground">Override OpenAI Base URL</b> and enter{" "}
            <C>{base}</C>.
          </>,
          <>
            Click <b className="text-foreground">+ Add model</b> and enter a model ID such as{" "}
            <C>anthropic/claude-3.5-sonnet</C>.
          </>,
          <>
            Click <b className="text-foreground">Verify</b>, then choose the model in Chat or
            Composer.
          </>,
        ]}
      />
      <Note>
        Tab autocomplete uses Cursor's own models; 000 Labs powers Chat, Composer and Cmd-K.
      </Note>
    </>
  );
}
function Continue() {
  const base = useApiBase();
  return (
    <>
      <P>
        Save your key as the <C>000_LABS_API_KEY</C> secret in Continue, then add 000 Labs to{" "}
        <C>~/.continue/config.yaml</C>:
      </P>
      <CodeBlock
        label="config.yaml"
        code={`models:\n  - name: Claude 3.5 Sonnet (000 Labs)\n    provider: openai\n    model: anthropic/claude-3.5-sonnet\n    apiBase: ${base}\n    apiKey: "\${{ secrets.000_LABS_API_KEY }}"\n    roles: [chat, edit, apply]\n  - name: Codestral (000 Labs)\n    provider: openai\n    model: mistralai/codestral\n    apiBase: ${base}\n    apiKey: "\${{ secrets.000_LABS_API_KEY }}"\n    roles: [autocomplete]`}
      />
    </>
  );
}
function LibreChat() {
  const base = useApiBase();
  return (
    <>
      <P>
        Add a custom endpoint to <C>librechat.yaml</C> and set <C>000_LABS_API_KEY</C> in your{" "}
        <C>.env</C>:
      </P>
      <CodeBlock
        label="librechat.yaml"
        code={`endpoints:\n  custom:\n    - name: "000 Labs"\n      apiKey: "\${000_LABS_API_KEY}"\n      baseURL: "${base}"\n      models:\n        default: ["anthropic/claude-3.5-sonnet", "${M}"]\n        fetch: true\n      titleConvo: true\n      titleModel: "${M}"`}
      />
    </>
  );
}
function OpenWebUI() {
  const base = useApiBase();
  return (
    <>
      <Ol
        items={[
          <>
            Open <b className="text-foreground">Admin Panel → Settings → Connections</b>.
          </>,
          <>
            Under <b className="text-foreground">OpenAI API</b>, click{" "}
            <b className="text-foreground">+</b>, set the URL to <C>{base}</C> and paste the value
            of your <C>000_LABS_API_KEY</C>.
          </>,
          <>Save — every 000 Labs model appears in the model picker.</>,
        ]}
      />
      <P>Or with Docker:</P>
      <CodeBlock
        label="shell"
        code={`docker run -d -p 3000:8080 \\\n  -e OPENAI_API_BASE_URL="${base}" \\\n  -e OPENAI_API_KEY="$(printenv 000_LABS_API_KEY)" \\\n  ghcr.io/open-webui/open-webui:main`}
      />
    </>
  );
}
function LangChain() {
  const base = useApiBase();
  return (
    <CodeTabs
      tabs={[
        {
          label: "Python",
          code: `# pip install langchain-openai\nimport os\nfrom langchain_openai import ChatOpenAI\n\nllm = ChatOpenAI(\n    model="anthropic/claude-3.5-sonnet",\n    base_url="${base}",\n    api_key=os.environ.get("000_LABS_API_KEY"),\n)\nprint(llm.invoke("Explain RAG in one sentence.").content)`,
        },
        {
          label: "TypeScript",
          code: `// npm i @langchain/openai\nimport { ChatOpenAI } from "@langchain/openai";\n\nconst llm = new ChatOpenAI({\n  model: "anthropic/claude-3.5-sonnet",\n  apiKey: process.env["000_LABS_API_KEY"],\n  configuration: { baseURL: "${base}" },\n});\nconsole.log((await llm.invoke("Explain RAG in one sentence.")).content);`,
        },
      ]}
    />
  );
}
function LlamaIndex() {
  const base = useApiBase();
  return (
    <>
      <P>
        Use <C>OpenAILike</C> so LlamaIndex accepts any model ID:
      </P>
      <CodeBlock
        label="Python"
        code={`# pip install llama-index-llms-openai-like\nimport os\nfrom llama_index.llms.openai_like import OpenAILike\n\nllm = OpenAILike(\n    model="${M}",\n    api_base="${base}",\n    api_key=os.environ.get("000_LABS_API_KEY"),\n    is_chat_model=True,\n    context_window=128000,\n)\nprint(llm.complete("Hello!"))`}
      />
    </>
  );
}
function OtherClients() {
  const base = useApiBase();
  return (
    <>
      <P>
        Any tool that lets you set a custom OpenAI base URL works with 000 Labs — Aider, Zed,
        Raycast, Jan, Chatbox, TypingMind, n8n and more. Use:
      </P>
      <Table
        head={["Setting", "Value"]}
        rows={[
          ["Provider", "OpenAI / OpenAI-compatible"],
          ["Base URL", <C>{base}</C>],
          [
            "API key",
            <>
              Value of <C>000_LABS_API_KEY</C>
            </>,
          ],
          [
            "Model",
            <>
              Any ID from{" "}
              <Link to="/models" className="text-brand hover:underline">
                /models
              </Link>
            </>,
          ],
        ]}
      />
      <H2>Ollama-style clients</H2>
      <P>
        000 Labs speaks the OpenAI protocol, not Ollama's native <C>/api/chat</C>. Most Ollama
        clients also support an "OpenAI-compatible" provider — choose that and use the values above.
      </P>
      <CodeBlock
        label="Aider"
        code={`export OPENAI_API_BASE="${base}"\nexport OPENAI_API_KEY="$(printenv 000_LABS_API_KEY)"\naider --model openai/anthropic/claude-3.5-sonnet`}
      />
    </>
  );
}

/* ---------- SDKs ---------- */
function Python() {
  const base = useApiBase();
  return (
    <>
      <CodeBlock label="Install" code="pip install openai" />
      <CodeBlock label="Python" code={chatSnippets(base)[1]!.code} />
      <H2>Streaming</H2>
      <CodeBlock label="Python" code={chatSnippets(base, true)[1]!.code} />
      <H2>Async</H2>
      <CodeBlock
        label="Python"
        code={`import os\nfrom openai import AsyncOpenAI\n\nclient = AsyncOpenAI(base_url="${base}", api_key=os.environ.get("000_LABS_API_KEY"))\nresp = await client.chat.completions.create(model="${M}", messages=[{"role": "user", "content": "Hi"}])`}
      />
    </>
  );
}
function TypeScript() {
  const base = useApiBase();
  return (
    <>
      <CodeBlock label="Install" code="npm install openai" />
      <CodeBlock label="TypeScript" code={chatSnippets(base)[2]!.code} />
      <H2>Streaming</H2>
      <CodeBlock label="TypeScript" code={chatSnippets(base, true)[2]!.code} />
      <Note>
        Never call the API from browser code with your key — proxy through your own server.
      </Note>
    </>
  );
}
function Go() {
  const base = useApiBase();
  return (
    <>
      <CodeBlock label="Install" code="go get github.com/openai/openai-go" />
      <CodeBlock label="main.go" code={chatSnippets(base)[3]!.code} />
    </>
  );
}
function Rust() {
  const base = useApiBase();
  return (
    <>
      <CodeBlock
        label="Cargo.toml"
        code={`[dependencies]\nasync-openai = "0.28"\ntokio = { version = "1", features = ["full"] }`}
      />
      <CodeBlock
        label="main.rs"
        code={`use async_openai::{config::OpenAIConfig, types::*, Client};\n\n#[tokio::main]\nasync fn main() -> Result<(), Box<dyn std::error::Error>> {\n    let config = OpenAIConfig::new()\n        .with_api_base("${base}")\n        .with_api_key(std::env::var("000_LABS_API_KEY")?);\n    let client = Client::with_config(config);\n\n    let request = CreateChatCompletionRequestArgs::default()\n        .model("${M}")\n        .messages([ChatCompletionRequestUserMessageArgs::default()\n            .content("What is the meaning of life?")\n            .build()?\n            .into()])\n        .build()?;\n\n    let response = client.chat().create(request).await?;\n    println!("{:?}", response.choices[0].message.content);\n    Ok(())\n}`}
      />
    </>
  );
}
function Curl() {
  const base = useApiBase();
  return (
    <>
      <CodeBlock label="Chat completion" code={chatSnippets(base)[0]!.code} />
      <H2>Streaming</H2>
      <CodeBlock label="Streaming" code={chatSnippets(base, true)[0]!.code} />
      <H2>List models</H2>
      <CodeBlock
        label="Models"
        code={`curl ${base}/models -H "Authorization: Bearer $(printenv 000_LABS_API_KEY)"`}
      />
    </>
  );
}

export const DOC_CONTENT: Record<string, ComponentType> = {
  quickstart: Quickstart,
  authentication: Authentication,
  "base-urls": BaseUrls,
  "chat-completions": ChatCompletions,
  models: Models,
  parameters: Parameters,
  streaming: Streaming,
  errors: Errors,
  limits: Limits,
  cursor: Cursor,
  continue: Continue,
  librechat: LibreChat,
  "open-webui": OpenWebUI,
  langchain: LangChain,
  llamaindex: LlamaIndex,
  "openai-compatible-clients": OtherClients,
  python: Python,
  typescript: TypeScript,
  go: Go,
  rust: Rust,
  curl: Curl,
};

/** Right-hand console contents per page (null = no console, content goes full width). */
export function consoleFor(slug: string, base: string): ConsoleSpec | null {
  if (slug === "models") {
    return {
      title: "GET /v1/models",
      request: [
        {
          label: "cURL",
          code: `curl ${base}/models \\\n  -H "Authorization: Bearer $(printenv 000_LABS_API_KEY)"`,
        },
        {
          label: "Python",
          code: `import os\nfrom openai import OpenAI\n\nclient = OpenAI(base_url="${base}", api_key=os.environ.get("000_LABS_API_KEY"))\nfor m in client.models.list():\n    print(m.id)`,
        },
        {
          label: "TypeScript",
          code: `import OpenAI from "openai";\n\nconst client = new OpenAI({ baseURL: "${base}", apiKey: process.env["000_LABS_API_KEY"] });\nfor await (const m of client.models.list()) console.log(m.id);`,
        },
        {
          label: "Go",
          code: `iter := client.Models.ListAutoPaging(context.TODO())\nfor iter.Next() {\n\tfmt.Println(iter.Current().ID)\n}`,
        },
      ],
      responses: [
        { label: "200", tone: "ok", code: MODELS_JSON },
        { label: "401", tone: "err", code: E401 },
      ],
    };
  }
  if (slug === "streaming") return chatConsole(base, true);
  if (slug === "errors") {
    return {
      title: "Error responses",
      request: chatSnippets(base),
      responses: [
        { label: "401", tone: "err", code: E401 },
        { label: "402", tone: "err", code: E402 },
        { label: "429", tone: "err", code: E429 },
        { label: "500", tone: "err", code: E500 },
      ],
    };
  }
  if (
    [
      "quickstart",
      "authentication",
      "base-urls",
      "chat-completions",
      "parameters",
      "limits",
      "python",
      "typescript",
      "go",
      "curl",
    ].includes(slug)
  ) {
    return chatConsole(base);
  }
  return null;
}
