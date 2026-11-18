import { createFileRoute, Link } from "@tanstack/react-router";
import { AppTopBar } from "@/components/AppTopBar";
import { getCatalog, type CatalogModel } from "@/lib/catalog.functions";

type Author = { name: string; count: number; logo?: string };

const LOGOS: Record<string, string> = {
  openai: "/provider-logos/logo_GPT.svg",
  anthropic: "/provider-logos/dev-anthropic-1cf3be38.svg",
  google: "/provider-logos/logo_gemini.svg",
  grok: "/provider-logos/logo_Grok.svg",
  xai: "/provider-logos/logo_Grok.svg",
  qwen: "/provider-logos/dev-qwen-2ac3a25f.svg",
  deepseek: "/provider-logos/logo_deepseek.svg",
  zai: "/provider-logos/dev-z-ai-edbd8ffc.webp",
  "z.ai": "/provider-logos/dev-z-ai-edbd8ffc.webp",
  cohere: "/provider-logos/logo_cohere.svg",
  mistral: "/provider-logos/logo_mistral2.svg",
  nvidia: "/provider-logos/logo_nvidia.svg",
  microsoft: "/provider-logos/logo_microsoft.svg",
  meta: "/provider-logos/meta-color.svg",
  llama: "/provider-logos/dev-llama-f999eaa8.svg",
  bytedance: "/provider-logos/logo_doubao.svg",
  doubao: "/provider-logos/logo_doubao.svg",
  minimax: "/provider-logos/logo_minimax.svg",
  hunyuan: "/provider-logos/hunyuan-color.svg",
  jina: "/provider-logos/jina.svg",
  "jina ai": "/provider-logos/jina.svg",
  stability: "/provider-logos/stability-color.svg",
  "stable diffusion": "/provider-logos/stability-color.svg",
  ai21: "/provider-logos/dev-ai21-25de0b1b.svg",
  baai: "/provider-logos/baai.png",
  baseten: "/provider-logos/dev-baseten-dd496f12.svg",
  "dots studio": "/provider-logos/dev-dots-studio-df86e672.png",
  elevenlabs: "/provider-logos/dev-elevenlabs-0ff6b146.svg",
  flux: "/provider-logos/dev-flux-8ba0da55.svg",
  ideogram: "/provider-logos/dev-ideogram-6cf70f6e.svg",
  inception: "/provider-logos/dev-inception-3cbf277c.svg",
  "intern ai": "/provider-logos/dev-intern-ai-66bbcf5e.webp",
  kling: "/provider-logos/dev-kling-a0b78e78.svg",
  liquid: "/provider-logos/dev-liquid-22f87d26.webp",
  poolside: "/provider-logos/dev-poolside-8e60815f.svg",
  recursive: "/provider-logos/dev-recursive-dc1a4626.png",
  respan: "/provider-logos/dev-respan-41842c6e.png",
  sao10k: "/provider-logos/dev-sao10k-3613c73f.svg",
  stealth: "/provider-logos/dev-stealth-454eb949.svg",
  stepfun: "/provider-logos/dev-stepfun-ab0055c7.svg",
  thinkingmachines: "/provider-logos/dev-thinkingmachines-3613c73f.svg",
  typesafe: "/provider-logos/dev-typesafe-43f83bb3.png",
  upstage: "/provider-logos/dev-upstage-06725e04.png",
  "xingchen agi": "/provider-logos/dev-xingchen-agi-15827c4e.png",
};

const keyFor = (name: string) => name.trim().toLowerCase().replace(/[._-]+/g, " ").replace(/\s+/g, " ");

function authorLogo(name: string) {
  return LOGOS[keyFor(name)] ?? LOGOS[name.toLowerCase().replace(/[^a-z0-9]/g, "")];
}

function authorsFromModels(models: CatalogModel[]): Author[] {
  const counts = new Map<string, number>();
  for (const model of models) {
    const name = model.provider_label?.trim() || "Other";
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count, logo: authorLogo(name) }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

function AuthorLogo({ author }: { author: Author }) {
  return author.logo ? (
    <img className="authors-logo" src={author.logo} alt={`${author.name} logo`} />
  ) : <span className="authors-logo-missing" aria-hidden="true" />;
}

function AuthorCard({ author, featured = false }: { author: Author; featured?: boolean }) {
  return (
    <Link className={featured ? "author-featured" : "author-row"} to="/models" search={{ author: author.name }}>
      <AuthorLogo author={author} />
      <span className="author-name">{author.name}</span>
      <span className="author-count">{author.count} {author.count === 1 ? "model" : "models"}</span>
      <span className="author-chevron" aria-hidden="true">›</span>
    </Link>
  );
}

export const Route = createFileRoute("/authors")({
  loader: () => getCatalog(),
  head: () => ({
    meta: [
      { title: "Model Authors — 000 Labs" },
      { name: "description", content: "Explore the companies and labs behind the models available through 000 Labs." },
    ],
  }),
  component: AuthorsPage,
});

function AuthorsPage() {
  const authors = authorsFromModels(Route.useLoaderData());
  const featuredNames = ["OpenAI", "Anthropic", "Google"];
  const featured = featuredNames.map((name) => authors.find((author) => keyFor(author.name) === keyFor(name))).filter(Boolean) as Author[];
  const featuredSet = new Set(featured.map((author) => author.name));
  const rest = authors.filter((author) => !featuredSet.has(author.name));

  return (
    <div className="authors-page">
      <AppTopBar />
      <main className="authors-shell">
        <header className="authors-header">
          <p className="authors-kicker">THE MODEL DIRECTORY</p>
          <h1>Model authors</h1>
          <p>Explore the companies and labs building the intelligence behind one API.</p>
        </header>
        <section className="authors-featured" aria-label="Featured model authors">
          {featured.map((author) => <AuthorCard key={author.name} author={author} featured />)}
        </section>
        <section className="authors-list" aria-labelledby="all-authors-title">
          <h2 id="all-authors-title">All model authors</h2>
          <div className="authors-grid">
            {rest.map((author) => <AuthorCard key={author.name} author={author} />)}
          </div>
        </section>
      </main>
      <style>{`
        .authors-page { min-height: 100vh; background: #02060f; color: #fff; }
        .authors-shell { width: min(100% - 48px, 1376px); margin: 0 auto; padding: 150px 0 100px; }
        .authors-header { margin-bottom: 42px; }
        .authors-kicker { margin: 0 0 14px; color: #9ba4b2; font: 11px ui-monospace, SFMono-Regular, Menlo, monospace; letter-spacing: .16em; }
        .authors-header h1 { margin: 0; font-size: clamp(38px, 5vw, 64px); font-weight: 500; letter-spacing: -.045em; }
        .authors-header p:last-child { margin: 16px 0 0; color: #9ba4b2; font-size: 16px; }
        .authors-featured { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 96px; }
        .author-featured, .author-row { color: inherit; text-decoration: none; }
        .author-featured { display: grid; grid-template-columns: 42px 1fr auto 16px; align-items: center; gap: 16px; min-height: 104px; padding: 18px 22px; border: 1px solid rgba(255,255,255,.12); border-radius: 10px; background: rgba(255,255,255,.035); transition: border-color .2s, background .2s; }
        .author-featured:hover, .author-row:hover { border-color: rgba(255,255,255,.32); background: rgba(255,255,255,.07); }
        .authors-logo { width: 34px; height: 34px; object-fit: contain; }
        .author-featured .authors-logo { width: 42px; height: 42px; }
        .authors-logo-missing { width: 34px; height: 34px; border: 1px solid rgba(255,255,255,.15); border-radius: 8px; }
        .author-name { min-width: 0; color: #f5f7fa; font-size: 16px; font-weight: 500; }
        .author-count { color: #8f98a6; font-size: 13px; white-space: nowrap; }
        .author-chevron { color: #68717d; font-size: 24px; line-height: 1; }
        .authors-list h2 { margin: 0 0 26px; font-size: 28px; font-weight: 450; letter-spacing: -.025em; }
        .authors-grid { display: grid; grid-template-columns: repeat(4, 1fr); column-gap: 42px; }
        .author-row { display: grid; grid-template-columns: 34px 1fr auto 12px; align-items: center; gap: 14px; min-height: 76px; border-bottom: 1px solid rgba(255,255,255,.1); }
        .author-row .author-name { font-size: 15px; }
        @media (max-width: 1000px) { .authors-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 680px) { .authors-shell { width: min(100% - 32px, 560px); padding-top: 120px; } .authors-featured { grid-template-columns: 1fr; margin-bottom: 64px; } .authors-grid { grid-template-columns: 1fr; } .author-featured { min-height: 86px; } }
        @media (prefers-color-scheme: light) { .authors-page { background: #fcfcfb; color: #101216; } .authors-kicker, .authors-header p:last-child, .author-count { color: #737982; } .author-featured, .author-row { border-color: rgba(16,18,22,.12); } .author-featured { background: #fff; } .author-featured:hover, .author-row:hover { border-color: rgba(16,18,22,.3); background: #f5f5f3; } .author-name { color: #101216; } .author-chevron { color: #a1a5aa; } }
      `}</style>
    </div>
  );
}
