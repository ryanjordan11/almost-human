import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import {
  Activity,
  BarChart3,
  PieChart,
  ScrollText,
  Settings,
  BookOpen,
  Bot,
  KeyRound,
  LogOut,
  MessageSquare,
  Plug,
  Route as RouteIcon,
  Server,
  Users,
  Wallet,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/Logo";
import { AppTopBar } from "@/components/AppTopBar";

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
  { to: "/admin/providers", label: "Providers", icon: Server },
  { to: "/admin/models", label: "Models & pricing", icon: RouteIcon },
  { to: "/admin/agents", label: "Agents", icon: Bot },
  { to: "/admin/customers", label: "Customers", icon: Users },
] as const;

const linkCls =
  "flex items-center gap-3 rounded px-3 py-2 text-sm text-muted-foreground hover:bg-sidebar-accent hover:text-foreground";

function AppLayout() {
  const { session, loading, user } = useAuth();
  const { isAdmin } = useIsAdmin();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [collapsed, setCollapsed] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const openWidth = 240;
  const closedWidth = 72;

  useEffect(() => {
    if (!loading && !session) navigate({ to: "/auth", replace: true });
  }, [loading, session, navigate]);

  if (loading || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center font-mono text-sm text-muted-foreground">
        loading…
      </div>
    );
  }

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  const width = collapsed ? closedWidth : openWidth;

  return (
    <div className="flex min-h-screen">
      <AppTopBar />
      <aside
        ref={sidebarRef}
        style={{ width: `${width}px`, transition: "width 0.2s ease" }}
        className="dashboard-sidebar fixed left-0 flex bottom-0 shrink-0 flex-col border-r bg-sidebar overflow-hidden z-20"
      >
        <div className={`flex h-10 items-center border-b ${collapsed ? "px-5" : "px-4"}`}>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="flex h-8 w-8 items-center justify-center rounded hover:bg-sidebar-accent transition-colors"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>
        <nav className="flex-1 min-h-0 space-y-1 overflow-y-auto p-3">
          {customerNav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className={`flex items-center gap-3 rounded px-3 py-2 text-sm ${collapsed ? "justify-center" : "text-muted-foreground"} hover:bg-sidebar-accent hover:text-foreground`}
              activeProps={{ className: "bg-sidebar-accent text-foreground" }}
            >
              <n.icon className="h-4 w-4" />
              {!collapsed && n.label}
            </Link>
          ))}
          {!collapsed && (
            <p className="px-3 pb-1 pt-5 font-mono text-[10px] uppercase text-muted-foreground">
              Quick links
            </p>
          )}
          <Link
            to="/playground"
            className={`flex items-center gap-3 rounded px-3 py-2 text-sm ${collapsed ? "justify-center" : "text-muted-foreground"} hover:bg-sidebar-accent hover:text-foreground`}
          >
            <MessageSquare className="h-4 w-4" />
            {!collapsed && "Playground"}
          </Link>
          <Link
            to="/models"
            className={`flex items-center gap-3 rounded px-3 py-2 text-sm ${collapsed ? "justify-center" : "text-muted-foreground"} hover:bg-sidebar-accent hover:text-foreground`}
          >
            <RouteIcon className="h-4 w-4" />
            {!collapsed && "Models"}
          </Link>
          <Link
            to="/docs"
            className={`flex items-center gap-3 rounded px-3 py-2 text-sm ${collapsed ? "justify-center" : "text-muted-foreground"} hover:bg-sidebar-accent hover:text-foreground`}
          >
            <BookOpen className="h-4 w-4" />
            {!collapsed && "Docs"}
          </Link>
          {isAdmin && (
            <>
              {!collapsed && (
                <p className="px-3 pb-1 pt-5 font-mono text-[10px] uppercase text-brand">Admin</p>
              )}
              {adminNav.map((n) => (
                <Link
                  key={n.to}
                  to={n.to}
                  className={`flex items-center gap-3 rounded px-3 py-2 text-sm ${collapsed ? "justify-center" : "text-muted-foreground"} hover:bg-sidebar-accent hover:text-foreground`}
                  activeOptions={{ exact: true }}
                  activeProps={{ className: "bg-sidebar-accent text-foreground" }}
                >
                  <n.icon className="h-4 w-4" />
                  {!collapsed && n.label}
                </Link>
              ))}
            </>
          )}
        </nav>
        <div className="shrink-0 border-t p-3">
          <p
            className={`truncate px-3 pb-2 text-xs text-muted-foreground ${collapsed ? "hidden" : ""}`}
          >
            {user?.email}
          </p>
          <button
            onClick={signOut}
            className={`flex items-center gap-3 rounded px-3 py-2 text-sm ${collapsed ? "justify-center" : "text-muted-foreground"} w-full hover:bg-sidebar-accent hover:text-foreground`}
          >
            <LogOut className="h-4 w-4" />
            {!collapsed && "Sign out"}
          </button>
        </div>
      </aside>
      <main
        className={`min-w-0 flex-1 p-8 transition-all duration-200`}
        style={{ marginLeft: width, paddingTop: "calc(var(--u) * 120)" }}
      >
        <Outlet />
      </main>
    </div>
  );
}
