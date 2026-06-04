import { createFileRoute, useNavigate, Link, Outlet } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/lib/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/Logo";
import { LayoutDashboard, Package, ShoppingBag, Tag, LogOut, Loader2 } from "lucide-react";

export const Route = createFileRoute("/admin")({ component: AdminLayout });

function AdminLayout() {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) navigate({ to: "/login" });
  }, [user, isAdmin, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }
  if (!user || !isAdmin) {
    // Redirect effect will fire; render nothing instead of flicker text
    return <div className="min-h-screen bg-secondary/30" />;
  }

  const logout = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-[240px_1fr] bg-secondary/30">
      <aside className="border-r bg-card p-4 lg:min-h-screen">
        <Logo />
        <nav className="mt-6 space-y-1 text-sm">
          <NavItem to="/admin" exact icon={LayoutDashboard} label="Dashboard" />
          <NavItem to="/admin/orders" icon={ShoppingBag} label="Orders" />
          <NavItem to="/admin/products" icon={Package} label="Products" />
          <NavItem to="/admin/categories" icon={Tag} label="Categories" />
        </nav>
        <div className="mt-6 pt-4 border-t space-y-1">
          <Link to="/" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground/70 hover:bg-secondary">
            ← Back to store
          </Link>
          <button onClick={logout} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary w-full">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>
      <main className="p-6">
        <Outlet />
      </main>
    </div>
  );
}

function NavItem({ to, label, icon: Icon, exact }: { to: string; label: string; icon: React.ComponentType<{ className?: string }>; exact?: boolean }) {
  return (
    <Link to={to} activeOptions={{ exact }} activeProps={{ className: "bg-primary text-primary-foreground" }} className="flex items-center gap-2 rounded-lg px-3 py-2 text-foreground/80 hover:bg-secondary">
      <Icon className="h-4 w-4" /> {label}
    </Link>
  );
}
