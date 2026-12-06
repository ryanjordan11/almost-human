import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { AppTopBar } from "@/components/AppTopBar";
import { MethodBadge } from "@/components/docs/MethodBadge";
import { DOC_SECTIONS } from "@/lib/docs-nav";

export const Route = createFileRoute("/docs")({ component: DocsLayout });

function DocsLayout() {
  return (
    <div className="min-h-screen">
      <AppTopBar />
      <div
        className="mx-auto grid max-w-[1500px] gap-8 px-6 lg:grid-cols-[240px_minmax(0,1fr)]"
        style={{ paddingTop: "calc(var(--u) * 120)" }}
      >
        <aside
          className="sticky hidden h-[calc(100vh-5rem)] overflow-y-auto border-r py-8 pr-4 lg:block"
          style={{ top: "calc(var(--u) * 120)" }}
        >
          {DOC_SECTIONS.map((s) => (
            <div key={s.title} className="mb-6">
              <p className="mb-1.5 px-3 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {s.title}
              </p>
              {s.pages.map((p) => (
                <Link
                  key={p.slug}
                  to="/docs/$slug"
                  params={{ slug: p.slug }}
                  className="flex items-center gap-2 rounded px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                  activeProps={{ className: "bg-accent text-foreground" }}
                >
                  {p.method && <MethodBadge method={p.method} />}
                  <span className={p.method ? "truncate font-mono text-xs" : ""}>{p.title}</span>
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
