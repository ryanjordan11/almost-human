import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "000 Labs — OpenAI-compatible AI Gateway" },
      { name: "description", content: "Route models, run custom agents, issue API keys and track usage behind one OpenAI-compatible endpoint." },
      { property: "og:title", content: "000 Labs — OpenAI-compatible AI Gateway" },
      { property: "og:description", content: "Route models, run custom agents, issue API keys and track usage behind one endpoint." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b px-6 py-4">
        <Logo className="text-lg" />
        <Button asChild size="sm">
          <Link to="/dashboard">Open dashboard</Link>
        </Button>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-24">
        <p className="font-mono text-sm text-primary">// ai gateway</p>
        <h1 className="mt-4 text-5xl font-bold leading-tight md:text-7xl">
          One endpoint.
          <br />
          Every model you own.
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted-foreground">
          000 Labs sits in front of AI Hub Mix and your own models. Issue client keys, route model
          aliases, ship custom agents, and see every request with token usage and rate limits.
        </p>
        <div className="mt-10 flex gap-3">
          <Button asChild size="lg">
            <Link to="/auth">Get started</Link>
          </Button>
        </div>
        <pre className="mt-16 overflow-x-auto rounded border bg-card p-6 font-mono text-sm leading-relaxed">
{`curl https://<your-domain>/v1/chat/completions \\
  -H "Authorization: Bearer sk-000-..." \\
  -H "Content-Type: application/json" \\
  -d '{"model":"agent:support","messages":[{"role":"user","content":"hi"}]}'`}
        </pre>
        <div className="mt-16 grid gap-px overflow-hidden rounded border bg-border md:grid-cols-3">
          {[
            ["Upstreams", "Plug in AI Hub Mix or any OpenAI-compatible endpoint."],
            ["Routing", "Map your own model names to upstream models and providers."],
            ["Agents", "Reusable system prompts exposed as agent:<name> models."],
            ["Client keys", "Hashed keys with per-key requests-per-minute limits."],
            ["Usage", "Token counts, latency and status for every call."],
            ["Streaming", "Server-sent events passed through with usage captured."],
          ].map(([t, d]) => (
            <div key={t} className="bg-background p-6">
              <h3 className="font-mono text-sm text-primary">{t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
