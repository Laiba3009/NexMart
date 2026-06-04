import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/lib/cart-store";
import { toast } from "sonner";
import { Copy, Search, Trash2, Filter } from "lucide-react";

export const Route = createFileRoute("/admin/orders")({ component: AdminOrders });

const STATUSES = ["Pending", "Ordered", "Delivered", "Cancelled"] as const;
type Status = typeof STATUSES[number];

const STATUS_STYLES: Record<Status, string> = {
  Pending: "bg-orange-100 text-orange-800 border-orange-300",
  Ordered: "bg-yellow-100 text-yellow-800 border-yellow-300",
  Delivered: "bg-green-100 text-green-800 border-green-300",
  Cancelled: "bg-red-100 text-red-800 border-red-300",
};

function AdminOrders() {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Status | "All">("All");

  const { data: orders } = useQuery({
    queryKey: ["admin-orders"],
    queryFn: async () => {
      const { data } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  // Map product_id -> product_code for searching orders by admin product code
  const { data: productCodeMap } = useQuery({
    queryKey: ["product-code-map"],
    queryFn: async () => {
      const { data } = await supabase.from("products").select("id, product_code");
      const map: Record<string, string> = {};
      (data ?? []).forEach((p) => { if (p.product_code) map[p.id] = p.product_code.toLowerCase(); });
      return map;
    },
  });

  const filtered = useMemo(() => {
    if (!orders) return [];
    let list = orders;
    if (filter !== "All") list = list.filter((o) => o.status === filter);
    const s = q.trim().toLowerCase();
    if (!s) return list;
    return list.filter((o) =>
      o.order_number.toLowerCase().includes(s) ||
      o.phone.toLowerCase().includes(s) ||
      o.customer_name.toLowerCase().includes(s) ||
      (o.order_items ?? []).some((i) =>
        (i.sku ?? "").toLowerCase().includes(s) ||
        (i.product_id && productCodeMap?.[i.product_id]?.includes(s))
      )
    );
  }, [orders, q, filter, productCodeMap]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: orders?.length ?? 0 };
    STATUSES.forEach((s) => { c[s] = (orders ?? []).filter((o) => o.status === s).length; });
    return c;
  }, [orders]);

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success(`Status: ${status}`);
    qc.invalidateQueries({ queryKey: ["admin-orders"] });
  };

  const removeOrder = async (id: string, num: string) => {
    if (!confirm(`Delete order ${num}? This cannot be undone.`)) return;
    await supabase.from("order_items").delete().eq("order_id", id);
    const { error } = await supabase.from("orders").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Order deleted");
    qc.invalidateQueries({ queryKey: ["admin-orders"] });
  };

  const copyOrder = (o: typeof filtered[number]) => {
    const lines = [
      `Order: ${o.order_number}`,
      `Customer: ${o.customer_name} (${o.phone})`,
      `Address: ${o.address}, ${o.city}`,
      `---`,
      ...(o.order_items ?? []).map((i) => `• ${i.product_name} (${[i.size, i.color].filter(Boolean).join("/") || "—"}) × ${i.quantity} — SKU ${i.sku ?? "-"} — Rs. ${i.price}`),
      `---`,
      `Total: Rs. ${o.total} (COD)`,
    ];
    navigator.clipboard.writeText(lines.join("\n"));
    toast.success("Order copied");
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Orders</h1>
      <p className="text-muted-foreground text-sm mb-6">Manage and fulfill orders</p>

      <div className="rounded-xl bg-card p-4 shadow-card mb-4 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by order #, phone, name, SKU, product code..." className="w-full rounded-lg border bg-background pl-9 pr-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent" />
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Filter className="h-3.5 w-3.5 text-muted-foreground" />
          {(["All", ...STATUSES] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`rounded-full border px-3 py-1 font-medium transition ${
                filter === s ? "bg-primary text-primary-foreground border-primary" : "hover:bg-secondary"
              }`}
            >
              {s} <span className="opacity-70">({counts[s] ?? 0})</span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((o) => {
          const statusStyle = STATUS_STYLES[o.status as Status] ?? "bg-secondary text-foreground border-border";
          return (
            <div key={o.id} className="rounded-xl bg-card p-5 shadow-card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-sm font-semibold">{o.order_number}</span>
                    <span className={`text-[10px] uppercase font-bold border rounded-full px-2 py-0.5 ${statusStyle}`}>{o.status}</span>
                  </div>
                  <div className="text-sm mt-1">{o.customer_name} · {o.phone}</div>
                  <div className="text-xs text-muted-foreground">{o.address}, {o.city}</div>
                  <div className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString()}</div>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <select value={o.status} onChange={(e) => updateStatus(o.id, e.target.value)} className="rounded-lg border bg-background px-2 py-1.5 text-sm">
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                  <button onClick={() => copyOrder(o)} className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs hover:bg-secondary"><Copy className="h-3 w-3" /> Copy</button>
                  <button onClick={() => removeOrder(o.id, o.order_number)} className="inline-flex items-center gap-1 rounded-lg border border-destructive/30 text-destructive px-3 py-1.5 text-xs hover:bg-destructive hover:text-destructive-foreground"><Trash2 className="h-3 w-3" /> Delete</button>
                </div>
              </div>
              <div className="mt-3 border-t pt-3 text-sm divide-y">
                {(o.order_items ?? []).map((i) => (
                  <div key={i.id} className="py-1.5 flex justify-between gap-2">
                    <div>
                      <div>{i.product_name} × {i.quantity}</div>
                      <div className="text-xs text-muted-foreground">{[i.size, i.color].filter(Boolean).join(" • ")} · SKU {i.sku}</div>
                    </div>
                    <div className="font-medium">{formatPrice(Number(i.price) * i.quantity)}</div>
                  </div>
                ))}
              </div>
              <div className="mt-2 text-right font-bold">{formatPrice(Number(o.total))}</div>
            </div>
          );
        })}
        {filtered.length === 0 && <div className="rounded-xl bg-card p-10 text-center text-muted-foreground shadow-card">No orders found</div>}
      </div>
    </div>
  );
}
