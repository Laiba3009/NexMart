import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/lib/cart-store";
import { ShoppingBag, Package, DollarSign, Clock } from "lucide-react";

export const Route = createFileRoute("/admin/")({ component: AdminDashboard });

function AdminDashboard() {
  const { data } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [orders, products, pending] = await Promise.all([
        supabase.from("orders").select("total,status,created_at"),
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "Pending"),
      ]);
      const revenue = (orders.data ?? []).reduce((s, o) => s + Number(o.total), 0);
      return {
        orderCount: orders.data?.length ?? 0,
        productCount: products.count ?? 0,
        pendingCount: pending.count ?? 0,
        revenue,
      };
    },
  });

  return (
    <div>
      <h1 className="text-3xl font-bold text-foreground mb-1">Dashboard</h1>
      <p className="text-muted-foreground text-sm mb-6">Overview of your store</p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat icon={ShoppingBag} label="Orders" value={data?.orderCount ?? 0} />
        <Stat icon={Clock} label="Pending" value={data?.pendingCount ?? 0} />
        <Stat icon={Package} label="Products" value={data?.productCount ?? 0} />
        <Stat icon={DollarSign} label="Revenue" value={data ? formatPrice(data.revenue) : "—"} />
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string | number }) {
  return (
    <div className="rounded-lg bg-card border border-border p-5 shadow-card hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <Icon className="h-5 w-5 text-accent" />
      </div>
      <div className="mt-2 text-2xl font-bold text-foreground">{value}</div>
    </div>
  );
}
