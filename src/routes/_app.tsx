import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import {
  Activity, BarChart3, PieChart, ScrollText, Settings, BookOpen, Bot, KeyRound, LogOut, MessageSquare, Plug, Route as RouteIcon, Server, Users, Wallet,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/Logo";

export const Route = createFileRoute("/_app")({ component: AppLayout });

const customerNav = [
  { to: "/dashboard", label: "Activity", icon: Activity },
  { to: "/logs", label: "Logs", icon: ScrollText },
  { to: "/usage", label: "Usage by API Key", icon: PieChart },
  { to: "/keys", label: "API Keys", icon: KeyRound },
  { to: "/credits", label: "Credits", icon: Wallet },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

const adminNav = [
  { to: "/admin", label: "Analytics", icon: BarChart3 },
  { to: "/admin/aihubmix", label: "AI Hub Mix", icon: Plug },
  { to: "/admin/providers", label: "Upstreams", icon: Server },
  { to: "/admin/models", label: "Models & pricing", icon: RouteIcon },
  { to: "/admin/agents", label: "Agents", icon: Bot },
  { to: "/admin/customers", label: "Customers", icon: Users },
] as const;

const linkCls = "flex items-center gap-3 rounded px-3 py-2 text-sm text-muted-foreground hover:bg-sidebar-accent hover:text-foreground";

function AppLayout() {
  const { session, loading, user } = useAuth();
  const { isAdmin } = useIsAdmin();
  const navigate = useNavigate();
  const qc = useQueryClient();
  useEffect(() => {
    if (!loading && !session) navigate({ to: "/auth", replace: true });
  }, [loading, session, navigate]);

  if (loading || !session) {
    return <div className="flex min-h-screen items-center justify-center font-mono text-sm text-muted-foreground">loading…</div>;
  }

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col border-r bg-sidebar">
        <Link to="/" className="border-b px-5 py-4"><Logo className="text-base" /></Link>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {customerNav.map((n) => (
            <Link key={n.to} to={n.to} className={linkCls} activeProps={{ className: "bg-sidebar-accent text-foreground" }}>
              <n.icon className="h-4 w-4" />{n.label}
            </Link>
          ))}
          <p className="px-3 pb-1 pt-5 font-mono text-[10px] uppercase text-muted-foreground">Quick links</p>
          <Link to="/playground" className={linkCls}><MessageSquare className="h-4 w-4" />Playground</Link>
          <Link to="/models" className={linkCls}><RouteIcon className="h-4 w-4" />Models</Link>
          <Link to="/docs" className={linkCls}><BookOpen className="h-4 w-4" />Docs</Link>
          {isAdmin && (
            <>
              <p className="px-3 pb-1 pt-5 font-mono text-[10px] uppercase text-brand">Admin</p>
              {adminNav.map((n) => (
                <Link key={n.to} to={n.to} className={linkCls} activeOptions={{ exact: true }} activeProps={{ className: "bg-sidebar-accent text-foreground" }}>
                  <n.icon className="h-4 w-4" />{n.label}
                </Link>
              ))}
            </>
          )}
        </nav>
        <div className="border-t p-3">
          <p className="truncate px-3 pb-2 text-xs text-muted-foreground">{user?.email}</p>
          <button onClick={signOut} className={`${linkCls} w-full`}><LogOut className="h-4 w-4" /> Sign out</button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-8">
        <Outlet />
      </main>
    </div>
  );
}
