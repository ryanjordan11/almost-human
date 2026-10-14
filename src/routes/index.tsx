import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/SiteHeader";
import { CodeTabs } from "@/components/CodeTabs";
import { VideoIntro } from "@/components/VideoIntro";
import { getCatalog } from "@/lib/catalog.functions";
import { useApiBase } from "@/lib/origin";

export const Route = createFileRoute("/")({
  loader: () => getCatalog(),
  head: () => ({
    meta: [
      { title: "000 Labs — One API for every model" },
      {
        name: "description",
        content:
          "OpenAI-compatible API for top AI models. One key, one wallet, transparent per-million-token pricing.",
      },
      { property: "og:title", content: "000 Labs — One API for every model" },
      {
        property: "og:description",
        content:
          "OpenAI-compatible API for top AI models. One key, one wallet, transparent pricing.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const models = Route.useLoaderData();
  const base = useApiBase();
  const [showIntro, setShowIntro] = useState(() => {
    if (typeof window !== "undefined" && localStorage.getItem("000labs.intro.seen") === "true")
      return false;
    return true;
  });
  return (
    <>
      {showIntro && <VideoIntro onComplete={() => setShowIntro(false)} />}
      <div className="min-h-screen">
        <SiteHeader />
        <main className="mx-auto max-w-7xl px-6">
          <section className="grid gap-12 py-24 lg:grid-cols-[1.1fr_1fr] lg:items-center">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-brand">
                OpenAI-compatible
              </p>
              <h1 className="mt-4 text-5xl font-bold leading-[1.05] tracking-tight md:text-6xl">
                One API.
                <br />
                Every model.
              </h1>
              <p className="mt-6 max-w-lg text-lg text-muted-foreground">
                Swap your <code className="font-mono text-foreground">base_url</code> and reach{" "}
                {models.length ? `${models.length} models` : "every model"} through a single key and
                a single wallet. Pay per million tokens, nothing more.
              </p>
              <div className="mt-8 flex gap-3">
                <Button asChild size="lg">
                  <Link to="/auth">Get an API key</Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link to="/models">
                    Browse models <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
            <CodeTabs
              tabs={[
                {
                  label: "Python",
                  code: `import os\nfrom openai import OpenAI\n\nclient = OpenAI(\n    base_url="${base}",\n    api_key=os.environ.get("000_LABS_API_KEY"),\n)\n\nr = client.chat.completions.create(\n    model="${models[0]?.id ?? "gpt-4o-mini"}",\n    messages=[{"role": "user", "content": "Hello!"}],\n)\nprint(r.choices[0].message.content)`,
                },
                {
                  label: "TypeScript",
                  code: `import OpenAI from "openai";\n\nconst client = new OpenAI({\n  baseURL: "${base}",\n  apiKey: process.env["000_LABS_API_KEY"],\n});\n\nconst r = await client.chat.completions.create({\n  model: "${models[0]?.id ?? "gpt-4o-mini"}",\n  messages: [{ role: "user", content: "Hello!" }],\n});`,
                },
                {
                  label: "cURL",
                  code: `curl ${base}/chat/completions \\\n  -H "Authorization: Bearer $(printenv 000_LABS_API_KEY)" \\\n  -H "Content-Type: application/json" \\\n  -d '{"model":"${models[0]?.id ?? "gpt-4o-mini"}","messages":[{"role":"user","content":"Hello!"}]}'`,
                },
              ]}
            />
          </section>
          <section className="grid gap-px overflow-hidden rounded-lg border bg-border md:grid-cols-3">
            {[
              [
                "Drop-in compatible",
                "Works with the OpenAI SDKs, Cursor, Open WebUI, LangChain and anything that speaks the Chat Completions API.",
              ],
              [
                "One wallet",
                "Prepaid USD balance, deducted per request at the listed prompt and completion prices.",
              ],
              [
                "Full visibility",
                "Per-request logs, token usage charts and per-key rate limits in your dashboard.",
              ],
            ].map(([t, d]) => (
              <div key={t} className="bg-background p-8">
                <h3 className="font-semibold">{t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{d}</p>
              </div>
            ))}
          </section>
          {models.length > 0 && (
            <section className="py-20">
              <div className="mb-6 flex items-end justify-between">
                <h2 className="text-2xl font-bold">Featured models</h2>
                <Link to="/models" className="text-sm text-muted-foreground hover:text-foreground">
                  View all →
                </Link>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                {models.slice(0, 6).map((m) => (
                  <Link
                    key={m.id}
                    to="/models"
                    search={{ q: m.id }}
                    className="rounded-lg border bg-card p-5 transition-colors hover:border-brand"
                  >
                    <p className="font-semibold">{m.display_name}</p>
                    <p className="font-mono text-xs text-muted-foreground">{m.id}</p>
                    <p className="mt-4 font-mono text-xs text-muted-foreground">
                      ${Number(m.input_price_per_m)}/M in · ${Number(m.output_price_per_m)}/M out
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </main>
        <footer className="mt-20 border-t py-8 text-center text-xs text-muted-foreground">
          © 000 Labs
        </footer>
      </div>
    </>
  );
}
