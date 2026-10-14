import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { DOC_SECTIONS } from "@/lib/docs-nav";

export const Route = createFileRoute("/docs")({ component: DocsLayout });

function DocsLayout() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-[230px_1fr]">
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] overflow-y-auto py-8 lg:block">
          {DOC_SECTIONS.map((s) => (
            <div key={s.title} className="mb-6">
              <p className="mb-2 px-3 text-xs font-semibold text-foreground">{s.title}</p>
              {s.pages.map((p) => (
                <Link
                  key={p.slug}
                  to="/docs/$slug"
                  params={{ slug: p.slug }}
                  className="block rounded px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                  activeProps={{ className: "bg-accent text-foreground" }}
                >
                  {p.title}
                </Link>
              ))}
            </div>
          ))}
        </aside>
        <main className="min-w-0 py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
