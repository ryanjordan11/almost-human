import { createFileRoute, Link } from "@tanstack/react-router";
import { AppTopBar } from "@/components/AppTopBar";
import { ProviderLogo, providerKey } from "@/components/ProviderLogo";
import { SiteFooter } from "@/components/SiteFooter";
import { getCatalog, type CatalogModel } from "@/lib/catalog.functions";

type Author = { name: string; count: number };

const keyFor = providerKey;

function authorsFromModels(models: CatalogModel[]): Author[] {
  const counts = new Map<string, number>();
  for (const model of models) {
    const name = model.provider_label?.trim() || "Other";
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  if (![...counts.keys()].some((name) => /^Almost\s*Human$/i.test(name))) {
    counts.set("Almost Human", 0);
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .sort((a, b) => Number(b.name === "Almost Human") - Number(a.name === "Almost Human"));
}

function AuthorLogo({ author }: { author: Author }) {
  if (/^Almost\s*Human$/i.test(author.name)) {
    return (
      <img className="authors-logo" src="/almost-human-logoi.png" alt={`${author.name} logo`} />
    );
  }
  return (
    <span className="authors-logo-wrap">
      <ProviderLogo name={author.name} />
    </span>
  );
}

function AuthorCard({ author, featured = false }: { author: Author; featured?: boolean }) {
  return (
    <Link
      className={featured ? "author-featured" : "author-row"}
      to="/models"
      search={{ author: author.name }}
    >
      <AuthorLogo author={author} />
      <span className="author-name">{author.name}</span>
      <span className="author-count">
        {author.count} {author.count === 1 ? "model" : "models"}
      </span>
      <span className="author-chevron" aria-hidden="true">
        ›
      </span>
    </Link>
  );
}

export const Route = createFileRoute("/authors")({
  loader: () => getCatalog(),
  head: () => ({
    meta: [
      { title: "Model Providers — Almost Human" },
      {
        name: "description",
        content: "Explore the companies and labs behind the models available through Almost Human.",
      },
    ],
  }),
  component: AuthorsPage,
});

function AuthorsPage() {
  const authors = authorsFromModels(Route.useLoaderData());
  const featuredNames = ["OpenAI", "Anthropic", "Google"];
  const featured = featuredNames
    .map((name) => authors.find((author) => keyFor(author.name) === keyFor(name)))
    .filter(Boolean) as Author[];
  const featuredSet = new Set(featured.map((author) => author.name));
  const rest = authors.filter((author) => !featuredSet.has(author.name));

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#000000", color: "#ffffff" }}>
      <AppTopBar />
      <main
        className="mx-auto max-w-7xl px-6"
        style={{ paddingTop: "calc(var(--u) * 120)", paddingBottom: "2.5rem" }}
      >
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Model Providers</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Explore the companies and labs building the intelligence behind one API.
          </p>
        </div>
        <section className="authors-featured" aria-label="Featured model providers">
          {featured.map((author) => (
            <AuthorCard key={author.name} author={author} featured />
          ))}
        </section>
        <section className="authors-list" aria-labelledby="all-authors-title">
          <h2 id="all-authors-title">All Model Providers</h2>
          <div className="authors-grid">
            {rest.map((author) => (
              <AuthorCard key={author.name} author={author} />
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
      <style>{`
        .authors-featured { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin: 32px 0 96px; }
        .author-featured, .author-row { color: inherit; text-decoration: none; }
        .author-featured { display: grid; grid-template-columns: 42px 1fr auto 16px; align-items: center; gap: 16px; min-height: 104px; padding: 18px 22px; border: 1px solid rgba(255,255,255,.12); border-radius: 10px; background: rgba(255,255,255,.035); transition: border-color .2s, background .2s; }
        .author-featured:hover, .author-row:hover { border-color: rgba(255,255,255,.32); background: rgba(255,255,255,.07); }
        .authors-logo, .authors-logo-wrap { width: 34px; height: 34px; display: inline-flex; align-items: center; justify-content: center; }
        .authors-logo { object-fit: contain; }
        .authors-logo-wrap .provider-logo { width: 34px; height: 34px; border: 0; background: transparent; }
        .authors-logo-wrap .provider-logo img { width: 100%; height: 100%; }
        .author-featured .authors-logo, .author-featured .authors-logo-wrap { width: 42px; height: 42px; }
        .author-featured .authors-logo-wrap .provider-logo { width: 42px; height: 42px; }
        .authors-logo-missing { width: 34px; height: 34px; border: 1px solid rgba(255,255,255,.15); border-radius: 8px; }
        .author-name { min-width: 0; color: #f5f7fa; font-size: 16px; font-weight: 500; }
        .author-count { color: #8f98a6; font-size: 13px; white-space: nowrap; }
        .author-chevron { color: #68717d; font-size: 24px; line-height: 1; }
        .authors-list h2 { margin: 0 0 26px; font-size: 28px; font-weight: 450; letter-spacing: -.025em; }
        .authors-grid { display: grid; grid-template-columns: repeat(4, 1fr); column-gap: 42px; }
        .author-row { display: grid; grid-template-columns: 34px 1fr auto 12px; align-items: center; gap: 14px; min-height: 76px; border-bottom: 1px solid rgba(255,255,255,.1); }
        .author-row .author-name { font-size: 15px; }
        @media (max-width: 1000px) { .authors-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 680px) {
          .authors-featured { grid-template-columns: 1fr; margin-bottom: 64px; }
          .authors-grid { grid-template-columns: 1fr; }
          .author-featured { min-height: 86px; }
        }
      `}</style>
    </div>
  );
}
