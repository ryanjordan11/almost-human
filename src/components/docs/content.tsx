import type { ComponentType, ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { CodeBlock, CodeTabs } from "@/components/CodeTabs";
import { useApiBase } from "@/lib/origin";

const M = "openai/gpt-4o-mini";

function H2({ children }: { children: ReactNode }) {
  return <h2 className="mb-3 mt-10 text-xl font-semibold tracking-tight">{children}</h2>;
}
function P({ children }: { children: ReactNode }) {
  return <p className="my-3 leading-7 text-muted-foreground">{children}</p>;
}
function C({ children }: { children: ReactNode }) {
  return <code className="rounded bg-accent px-1.5 py-0.5 font-mono text-[13px] text-foreground">{children}</code>;
}
function Note({ children }: { children: ReactNode }) {
  return <div className="my-4 rounded-lg border border-brand/40 bg-brand/5 p-4 text-sm leading-6">{children}</div>;
}
function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="my-4 overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
          <tr>{head.map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className="p-3 align-top">{c}</td>)}</tr>)}
        </tbody>
      </table>
    </div>
  );
}

function snippets(base: string, extra = "") {
  return [
    { label: "cURL", code: `curl ${base}/chat/completions \\\n  -H "Authorization: Bearer $ZERO_LABS_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "model": "${M}",\n    "messages": [{"role": "user", "content": "What is the meaning of life?"}]${extra}\n  }'` },
    { label: "Python", code: `from openai import OpenAI\n\nclient = OpenAI(\n    base_url="${base}",\n    api_key="<ZERO_LABS_API_KEY>",\n)\n\ncompletion = client.chat.completions.create(\n    model="${M}",\n    messages=[{"role": "user", "content": "What is the meaning of life?"}],\n)\nprint(completion.choices[0].message.content)` },
    { label: "Node.js", code: `import OpenAI from "openai";\n\nconst client = new OpenAI({\n  baseURL: "${base}",\n  apiKey: process.env.ZERO_LABS_API_KEY,\n});\n\nconst completion = await client.chat.completions.create({\n  model: "${M}",\n  messages: [{ role: "user", content: "What is the meaning of life?" }],\n});\nconsole.log(completion.choices[0].message.content);` },
  ];
}

const SAMPLE_RESPONSE = `{
  "id": "chatcmpl-abc123",
  "object": "chat.completion",
  "created": 1760400000,
  "model": "${M}",
  "choices": [
    {
      "index": 0,
      "message": { "role": "assistant", "content": "42 — according to Douglas Adams." },
      "finish_reason": "stop"
    }
  ],
  "usage": { "prompt_tokens": 14, "completion_tokens": 9, "total_tokens": 23 }
}`;

function Quickstart() {
  const base = useApiBase();
  return (
    <>
      <P>000 Labs exposes one OpenAI-compatible API for every model in the <Link to="/models" className="text-brand hover:underline">catalog</Link>. If you already use an OpenAI SDK, change two values: the <C>base_url</C> and the API key.</P>
      <H2>1. Create an API key</H2>
      <P><Link to="/auth" className="text-brand hover:underline">Sign up</Link>, open <b className="text-foreground">API keys</b> in your dashboard and generate a key. It starts with <C>sk-000-</C> and is shown only once.</P>
      <H2>2. Add credits</H2>
      <P>Requests are paid from your wallet balance at each model's listed price per million tokens.</P>
      <H2>3. Make a request</H2>
      <CodeTabs tabs={snippets(base)} />
      <H2>Response</H2>
      <CodeBlock label="200 OK · application/json" code={SAMPLE_RESPONSE} />
    </>
  );
}

function Authentication() {
  const base = useApiBase();
  return (
    <>
      <P>Every request must include your API key as a bearer token in the <C>Authorization</C> header.</P>
      <CodeBlock label="HTTP header" code={`Authorization: Bearer sk-000-xxxxxxxxxxxxxxxxxxxxxxxx`} />
      <P>OpenAI SDKs set this header for you from the <C>api_key</C> / <C>apiKey</C> option or the <C>OPENAI_API_KEY</C> environment variable.</P>
      <CodeBlock label="Environment" code={`export OPENAI_BASE_URL="${base}"\nexport OPENAI_API_KEY="sk-000-..."`} />
      <Note><b>Keep keys secret.</b> Never ship a key in browser or mobile code. Call 000 Labs from your server, and rotate any key you think was exposed by deleting it in the dashboard.</Note>
      <H2>Key management</H2>
      <Table head={["Action", "How"]} rows={[
        ["Create", "Dashboard → API keys → Generate key"],
        ["Disable temporarily", "Toggle the key's Active switch"],
        ["Revoke", "Delete the key — requests fail with 401 immediately"],
        ["Rate limit", "Set requests per minute per key"],
      ]} />
    </>
  );
}

function BaseUrls() {
  const base = useApiBase();
  return (
    <>
      <P>Use this as the <C>base_url</C> in any OpenAI-compatible client:</P>
      <CodeBlock label="Base URL" code={base} />
      <Table head={["Method", "Endpoint", "Description"]} rows={[
        [<C key="1">POST</C>, <C key="2">/chat/completions</C>, "Create a chat completion (streaming supported)"],
        [<C key="3">GET</C>, <C key="4">/models</C>, "List models available to your key"],
      ]} />
      <P>Model IDs use a <C>maker/model</C> format, e.g. <C>{M}</C>. Copy exact IDs from the <Link to="/models" className="text-brand hover:underline">models page</Link>.</P>
    </>
  );
}

function ChatCompletions() {
  const base = useApiBase();
  return (
    <>
      <CodeBlock label="Endpoint" code={`POST ${base}/chat/completions`} />
      <H2>Request body</H2>
      <Table head={["Parameter", "Type", "Required", "Description"]} rows={[
        [<C key="a">model</C>, "string", "Yes", "Model ID from the catalog, e.g. openai/gpt-4o-mini."],
        [<C key="b">messages</C>, "array", "Yes", "Conversation so far. Each item has role (system, user, assistant, tool) and content."],
        [<C key="c">stream</C>, "boolean", "No", "Stream tokens back as server-sent events. Default false."],
        [<C key="d">temperature</C>, "number", "No", "Sampling temperature, 0–2. Higher is more random. Default depends on the model."],
        [<C key="e">max_tokens</C>, "integer", "No", "Maximum tokens to generate. Capped by the model's max output."],
        [<C key="f">top_p</C>, "number", "No", "Nucleus sampling, 0–1."],
        [<C key="g">stop</C>, "string | array", "No", "Up to 4 sequences where generation stops."],
        [<C key="h">tools</C>, "array", "No", "Function definitions the model may call (supported models only)."],
        [<C key="i">response_format</C>, "object", "No", "e.g. {\"type\":\"json_object\"} for JSON mode."],
      ]} />
      <P>Other OpenAI parameters are passed through to the model unchanged.</P>
      <H2>Example</H2>
      <CodeTabs tabs={snippets(base, `,\n    "temperature": 0.7,\n    "max_tokens": 256`)} />
      <H2>Response</H2>
      <CodeBlock label="200 OK" code={SAMPLE_RESPONSE} />
      <H2>Streaming</H2>
      <P>Set <C>stream: true</C> to receive <C>text/event-stream</C> chunks. The final chunk includes <C>usage</C>; the stream ends with <C>data: [DONE]</C>.</P>
      <CodeTabs tabs={[
        { label: "Python", code: `stream = client.chat.completions.create(\n    model="${M}",\n    messages=[{"role": "user", "content": "Write a haiku"}],\n    stream=True,\n)\nfor chunk in stream:\n    if chunk.choices and chunk.choices[0].delta.content:\n        print(chunk.choices[0].delta.content, end="")` },
        { label: "Node.js", code: `const stream = await client.chat.completions.create({\n  model: "${M}",\n  messages: [{ role: "user", content: "Write a haiku" }],\n  stream: true,\n});\nfor await (const chunk of stream) {\n  process.stdout.write(chunk.choices[0]?.delta?.content ?? "");\n}` },
        { label: "cURL", code: `curl -N ${base}/chat/completions \\\n  -H "Authorization: Bearer $ZERO_LABS_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{"model":"${M}","stream":true,"messages":[{"role":"user","content":"Write a haiku"}]}'` },
      ]} />
      <CodeBlock label="Stream chunks" code={`data: {"id":"chatcmpl-1","object":"chat.completion.chunk","choices":[{"index":0,"delta":{"content":"Autumn"}}]}\n\ndata: {"id":"chatcmpl-1","object":"chat.completion.chunk","choices":[],"usage":{"prompt_tokens":11,"completion_tokens":17,"total_tokens":28}}\n\ndata: [DONE]`} />
    </>
  );
}

function ModelsRef() {
  const base = useApiBase();
  return (
    <>
      <CodeBlock label="Endpoint" code={`GET ${base}/models`} />
      <CodeTabs tabs={[
        { label: "cURL", code: `curl ${base}/models \\\n  -H "Authorization: Bearer $ZERO_LABS_API_KEY"` },
        { label: "Python", code: `for m in client.models.list():\n    print(m.id)` },
        { label: "Node.js", code: `const models = await client.models.list();\nfor (const m of models.data) console.log(m.id);` },
      ]} />
      <CodeBlock label="200 OK" code={`{\n  "object": "list",\n  "data": [\n    {\n      "id": "${M}",\n      "object": "model",\n      "created": 1760400000,\n      "owned_by": "OpenAI",\n      "context_length": 128000,\n      "pricing": { "prompt_per_m": 0.2, "completion_per_m": 0.8 }\n    }\n  ]\n}`} />
      <Table head={["Field", "Description"]} rows={[
        [<C key="1">id</C>, "Model ID to pass as model."],
        [<C key="2">context_length</C>, "Maximum context window in tokens."],
        [<C key="3">pricing</C>, "USD per 1M prompt and completion tokens."],
      ]} />
    </>
  );
}

function Limits() {
  return (
    <>
      <H2>Billing</H2>
      <P>Each successful request is charged from your wallet: <C>prompt_tokens ÷ 1,000,000 × prompt price + completion_tokens ÷ 1,000,000 × completion price</C>. Failed requests are free. When your balance reaches $0, requests return <C>402</C> until you add credits.</P>
      <H2>Rate limits</H2>
      <P>Each API key has a requests-per-minute limit (60 by default) over a rolling 60-second window. Exceeding it returns <C>429</C>.</P>
      <H2>Usage reporting</H2>
      <P>Every response includes a <C>usage</C> object. Your dashboard shows per-request activity, tokens per day, spend and a per-model breakdown.</P>
      <H2>Handling 429s</H2>
      <CodeTabs tabs={[
        { label: "Python", code: `import time, random\nfrom openai import RateLimitError\n\ndef with_retry(fn, attempts=5):\n    for i in range(attempts):\n        try:\n            return fn()\n        except RateLimitError:\n            time.sleep(min(2 ** i, 30) + random.random())\n    raise RuntimeError("rate limited")` },
        { label: "Node.js", code: `async function withRetry(fn, attempts = 5) {\n  for (let i = 0; i < attempts; i++) {\n    try { return await fn(); }\n    catch (e) {\n      if (e.status !== 429) throw e;\n      await new Promise(r => setTimeout(r, Math.min(2 ** i, 30) * 1000 + Math.random() * 1000));\n    }\n  }\n  throw new Error("rate limited");\n}` },
      ]} />
      <Note>The official OpenAI SDKs already retry 429 and 5xx responses twice with backoff. Set <C>max_retries</C> / <C>maxRetries</C> to change this.</Note>
    </>
  );
}

function Errors() {
  return (
    <>
      <P>Errors use the OpenAI error format:</P>
      <CodeBlock label="Error body" code={`{\n  "error": {\n    "message": "Insufficient balance. Add credits in your dashboard to continue.",\n    "type": "insufficient_quota"\n  }\n}`} />
      <Table head={["Status", "Type", "Meaning", "What to do"]} rows={[
        [<C key="1">400</C>, "invalid_request_error", "Malformed JSON, missing model or messages", "Fix the request; don't retry"],
        [<C key="2">401</C>, "authentication_error", "Missing, invalid or disabled API key", "Check the Authorization header"],
        [<C key="3">402</C>, "insufficient_quota", "Wallet balance is $0", "Add credits"],
        [<C key="4">404</C>, "invalid_request_error", "Model or agent not found", "Use an ID from /v1/models"],
        [<C key="5">429</C>, "rate_limit_error", "Too many requests for this key", "Back off and retry"],
        [<C key="6">502</C>, "api_error", "Model provider unreachable", "Retry with backoff"],
        [<C key="7">503</C>, "api_error", "No provider available for the model", "Retry later or pick another model"],
      ]} />
      <P>Other provider errors (e.g. context length exceeded) are passed through with their original status code.</P>
    </>
  );
}

function Python() {
  const base = useApiBase();
  return (
    <>
      <CodeBlock label="Install" code="pip install openai" />
      <CodeBlock label="Python" code={snippets(base)[1]!.code} />
      <H2>Async</H2>
      <CodeBlock label="Python" code={`from openai import AsyncOpenAI\n\nclient = AsyncOpenAI(base_url="${base}", api_key="<ZERO_LABS_API_KEY>")\n\nasync def main():\n    r = await client.chat.completions.create(\n        model="${M}",\n        messages=[{"role": "user", "content": "Hi"}],\n    )\n    print(r.choices[0].message.content)`} />
    </>
  );
}

function TypeScript() {
  const base = useApiBase();
  return (
    <>
      <CodeBlock label="Install" code="npm install openai" />
      <CodeBlock label="TypeScript" code={snippets(base)[2]!.code} />
      <H2>Vercel AI SDK</H2>
      <CodeBlock label="TypeScript" code={`import { createOpenAI } from "@ai-sdk/openai";\nimport { generateText } from "ai";\n\nconst zero = createOpenAI({ baseURL: "${base}", apiKey: process.env.ZERO_LABS_API_KEY });\n\nconst { text } = await generateText({\n  model: zero.chat("${M}"),\n  prompt: "Hello!",\n});`} />
    </>
  );
}

function Curl() {
  const base = useApiBase();
  return (
    <>
      <CodeBlock label="Shell" code={snippets(base)[0]!.code} />
      <H2>List models</H2>
      <CodeBlock label="Shell" code={`curl ${base}/models -H "Authorization: Bearer $ZERO_LABS_API_KEY"`} />
    </>
  );
}

function Cursor() {
  const base = useApiBase();
  return (
    <>
      <ol className="my-4 list-decimal space-y-3 pl-5 leading-7 text-muted-foreground">
        <li>Open <b className="text-foreground">Cursor Settings → Models</b>.</li>
        <li>Under <b className="text-foreground">API Keys</b>, enable <b className="text-foreground">OpenAI API Key</b> and paste your <C>sk-000-</C> key.</li>
        <li>Enable <b className="text-foreground">Override OpenAI Base URL</b> and enter:</li>
      </ol>
      <CodeBlock label="Base URL" code={base} />
      <ol start={4} className="my-4 list-decimal space-y-3 pl-5 leading-7 text-muted-foreground">
        <li>Click <b className="text-foreground">+ Add model</b> and type a model ID, e.g. <C>{M}</C>.</li>
        <li>Click <b className="text-foreground">Verify</b>, then pick the model in chat.</li>
      </ol>
      <Note>Cursor sends some requests from its own servers, so your key and base URL must be reachable from the internet — use your published 000 Labs URL.</Note>
    </>
  );
}

function OpenWebUI() {
  const base = useApiBase();
  return (
    <>
      <ol className="my-4 list-decimal space-y-3 pl-5 leading-7 text-muted-foreground">
        <li>Open <b className="text-foreground">Admin Panel → Settings → Connections</b>.</li>
        <li>Under <b className="text-foreground">OpenAI API</b>, click <b className="text-foreground">+</b> to add a connection.</li>
        <li>Set the URL and key below, then save. Models from <C>/v1/models</C> appear in the model picker.</li>
      </ol>
      <Table head={["Field", "Value"]} rows={[["API Base URL", <C key="1">{base}</C>], ["API Key", <C key="2">sk-000-...</C>]]} />
      <H2>Docker</H2>
      <CodeBlock label="Shell" code={`docker run -d -p 3000:8080 \\\n  -e OPENAI_API_BASE_URL="${base}" \\\n  -e OPENAI_API_KEY="sk-000-..." \\\n  -v open-webui:/app/backend/data \\\n  ghcr.io/open-webui/open-webui:main`} />
    </>
  );
}

function LangChain() {
  const base = useApiBase();
  return (
    <CodeTabs tabs={[
      { label: "Python", code: `# pip install langchain-openai\nfrom langchain_openai import ChatOpenAI\n\nllm = ChatOpenAI(\n    model="${M}",\n    base_url="${base}",\n    api_key="<ZERO_LABS_API_KEY>",\n)\nprint(llm.invoke("Hello!").content)` },
      { label: "Node.js", code: `// npm install @langchain/openai\nimport { ChatOpenAI } from "@langchain/openai";\n\nconst llm = new ChatOpenAI({\n  model: "${M}",\n  apiKey: process.env.ZERO_LABS_API_KEY,\n  configuration: { baseURL: "${base}" },\n});\nconsole.log((await llm.invoke("Hello!")).content);` },
    ]} />
  );
}

export const DOC_CONTENT: Record<string, ComponentType> = {
  quickstart: Quickstart,
  authentication: Authentication,
  "base-urls": BaseUrls,
  "chat-completions": ChatCompletions,
  models: ModelsRef,
  limits: Limits,
  errors: Errors,
  python: Python,
  typescript: TypeScript,
  curl: Curl,
  cursor: Cursor,
  "open-webui": OpenWebUI,
  langchain: LangChain,
};
