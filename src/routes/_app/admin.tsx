import { createFileRoute, Outlet } from "@tanstack/react-router";
import { useIsAdmin } from "@/hooks/useIsAdmin";

export const Route = createFileRoute("/_app/admin")({
  head: () => ({
    meta: [{ title: "Admin — 000 Labs" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: AdminLayout,
});

// UI gate only; every admin table and function is protected by database role checks.
function AdminLayout() {
  const { isAdmin, loading } = useIsAdmin();
  if (loading) return <p className="font-mono text-sm text-muted-foreground">loading…</p>;
  if (!isAdmin) {
    return (
      <div className="py-24 text-center">
        <h1 className="text-5xl font-bold">404</h1>
        <p className="mt-2 text-sm text-muted-foreground">Page not found.</p>
      </div>
    );
  }
  return <Outlet />;
}
