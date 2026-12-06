import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ALL_DOC_PAGES, findDoc } from "@/lib/docs-nav";
import { DOC_CONTENT, consoleFor } from "@/components/docs/content";
import { CodeConsole } from "@/components/docs/CodeConsole";
import { MethodBadge } from "@/components/docs/MethodBadge";
import { useApiBase } from "@/lib/origin";

export const Route = createFileRoute("/docs/$slug")({
  loader: ({ params }) => {
    const page = findDoc(params.slug);
    if (!page) throw notFound();
    return page;
  },
  head: ({ loaderData }) => {
    const title = loaderData
      ? `${loaderData.method ? `${loaderData.method} ` : ""}${loaderData.title} — 000 Labs Docs`
      : "Docs — 000 Labs";
    const description = loaderData?.description ?? "000 Labs API documentation.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  notFoundComponent: () => <p className="text-muted-foreground">This page doesn't exist.</p>,
  component: DocPageView,
});

function DocPageView() {
  const page = Route.useLoaderData();
  const base = useApiBase();
  const Body = DOC_CONTENT[page.slug];
  const spec = consoleFor(page.slug, base);
  const idx = ALL_DOC_PAGES.findIndex((p) => p.slug === page.slug);
  const prev = ALL_DOC_PAGES[idx - 1];
  const next = ALL_DOC_PAGES[idx + 1];
  return (
    <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_440px]">
      <article className="min-w-0 max-w-3xl">
        <nav className="mb-4 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Link to="/docs" className="hover:text-foreground">
            Docs
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span>{page.section}</span>
          <ChevronRight className="h-3 w-3" />
          <span className="text-foreground">{page.title}</span>
        </nav>
        <h1 className="flex flex-wrap items-center gap-3 text-3xl font-bold tracking-tight">
          {page.method && <MethodBadge method={page.method} size="md" />}
          <span className={page.method ? "font-mono text-2xl" : ""}>{page.title}</span>
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">{page.description}</p>
        <div className="mt-8">{Body ? <Body /> : null}</div>
        <div className="mt-16 flex justify-between border-t pt-6 text-sm">
          {prev ? (
            <Link
              to="/docs/$slug"
              params={{ slug: prev.slug }}
              className="flex items-center gap-1 text-muted-foreground hover:text-foreground"
            >
              <ChevronLeft className="h-4 w-4" />
              {prev.title}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link
              to="/docs/$slug"
              params={{ slug: next.slug }}
              className="flex items-center gap-1 text-muted-foreground hover:text-foreground"
            >
              {next.title}
              <ChevronRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </article>
      {spec && (
        <aside className="hidden xl:block">
          <div className="sticky top-20">
            <CodeConsole spec={spec} />
          </div>
        </aside>
      )}
    </div>
  );
}
