import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CheckCircle2, Copy } from "lucide-react";
import { toast } from "sonner";
import { formatPrice } from "@/lib/cart-store";

export const Route = createFileRoute("/order-success/$orderNumber")({ component: SuccessPage });

function SuccessPage() {
  const { orderNumber } = Route.useParams();

  const { data } = useQuery({
    queryKey: ["order", orderNumber],
    queryFn: async () => {
      const { data: order } = await supabase.from("orders").select("*").eq("order_number", orderNumber).maybeSingle();
      if (!order) return null;
      const { data: items } = await supabase.from("order_items").select("*").eq("order_id", order.id);
      return { order, items: items ?? [] };
    },
  });

  const copy = () => {
    if (!data) return;
    const text = formatOrderText(data);
    navigator.clipboard.writeText(text);
    toast.success("Order copied to clipboard");
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-12 max-w-2xl">
        <div className="rounded-2xl bg-card p-8 shadow-card text-center">
          <CheckCircle2 className="h-14 w-14 text-success mx-auto mb-4" />
          <h1 className="text-2xl font-bold">Order Placed!</h1>
          <p className="text-muted-foreground mt-1">Thank you for shopping with NexMart.</p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm font-mono font-semibold">
            {orderNumber}
            <button onClick={copy} className="hover:text-accent"><Copy className="h-4 w-4" /></button>
          </div>
        </div>

        {data && (
          <div className="mt-6 rounded-2xl bg-card p-6 shadow-card space-y-3">
            <h2 className="font-semibold">Order Summary</h2>
            <div className="text-sm text-muted-foreground">
              Deliver to: {data.order.customer_name}, {data.order.address}, {data.order.city} · {data.order.phone}
            </div>
            <div className="divide-y border-y">
              {data.items.map((i) => (
                <div key={i.id} className="py-2 flex justify-between text-sm">
                  <div>
                    <div className="font-medium">{i.product_name} × {i.quantity}</div>
                    <div className="text-xs text-muted-foreground">{[i.size, i.color].filter(Boolean).join(" • ")} · SKU {i.sku}</div>
                  </div>
                  <div className="font-medium">{formatPrice(Number(i.price) * i.quantity)}</div>
                </div>
              ))}
            </div>
            <div className="flex justify-between font-bold"><span>Total (COD)</span><span>{formatPrice(Number(data.order.total))}</span></div>
            <div className="flex gap-2 pt-2">
              <button onClick={copy} className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border px-4 py-2 text-sm font-medium hover:bg-secondary">
                <Copy className="h-4 w-4" /> Copy Order
              </button>
              <Link to="/" className="flex-1 inline-flex items-center justify-center rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Back home</Link>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

function formatOrderText(data: { order: { order_number: string; customer_name: string; phone: string; address: string; city: string; total: number | string }; items: Array<{ product_name: string; quantity: number; size: string | null; color: string | null; sku: string | null; price: number | string }> }) {
  const lines = [
    `Order: ${data.order.order_number}`,
    `Customer: ${data.order.customer_name}`,
    `Phone: ${data.order.phone}`,
    `Address: ${data.order.address}, ${data.order.city}`,
    `---`,
    ...data.items.map((i) => `• ${i.product_name} (${[i.size, i.color].filter(Boolean).join("/") || "—"}) × ${i.quantity} — SKU ${i.sku ?? "-"} — Rs. ${i.price}`),
    `---`,
    `Total: Rs. ${data.order.total} (COD)`,
  ];
  return lines.join("\n");
}
