import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useCart, cartTotal, formatPrice } from "@/lib/cart-store";
import { deliveryFee, DELIVERY_ETA } from "@/lib/delivery";
import { toast } from "sonner";
import { Banknote, Truck } from "lucide-react";

const schema = z.object({
  customer_name: z.string().trim().min(2, "Name too short").max(100),
  phone: z.string().trim().min(8, "Invalid phone").max(20),
  address: z.string().trim().min(5).max(300),
  city: z.string().trim().min(2).max(80),
  notes: z.string().max(500).optional(),
});

export const Route = createFileRoute("/checkout")({ component: CheckoutPage });

function CheckoutPage() {
  const navigate = useNavigate();
  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);
  const subtotal = cartTotal(items);
  const fee = deliveryFee(subtotal);
  const total = subtotal + fee;
  const [submitting, setSubmitting] = useState(false);

  if (items.length === 0) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-20 text-center">
          <p className="text-muted-foreground mb-4">Your cart is empty.</p>
          <Link to="/products" className="text-accent underline">Browse products</Link>
        </main>
        <Footer />
      </div>
    );
  }

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const parsed = schema.safeParse(Object.fromEntries(fd));
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Invalid form");
      return;
    }
    setSubmitting(true);
    try {
      const { data: order, error } = await supabase
        .from("orders")
        .insert({ ...parsed.data, total })
        .select()
        .single();
      if (error || !order) throw error ?? new Error("Order failed");

      const orderItems = items.map((i) => ({
        order_id: order.id,
        product_id: i.productId,
        variant_id: i.variantId,
        product_name: i.name,
        sku: i.sku,
        size: i.size,
        color: i.color,
        quantity: i.quantity,
        price: i.price,
      }));
      const { error: itemsErr } = await supabase.from("order_items").insert(orderItems);
      if (itemsErr) throw itemsErr;

      clear();
      navigate({ to: "/order-success/$orderNumber", params: { orderNumber: order.order_number } });
    } catch (err) {
      console.error(err);
      toast.error("Could not place order. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Checkout</h1>
        <form onSubmit={onSubmit} className="grid lg:grid-cols-[1fr_360px] gap-6">
          <div className="space-y-4 rounded-xl bg-card p-6 shadow-card">
            <h2 className="font-semibold">Delivery Details</h2>
            <Field label="Full Name" name="customer_name" />
            <Field label="Phone Number" name="phone" type="tel" />
            <Field label="Address" name="address" textarea />
            <Field label="City" name="city" />
            <Field label="Order Notes (optional)" name="notes" textarea />

            <div className="rounded-lg border bg-accent/5 p-4 flex items-center gap-3 mt-4">
              <Banknote className="h-5 w-5 text-accent" />
              <div>
                <div className="font-medium text-sm">Cash on Delivery</div>
                <div className="text-xs text-muted-foreground">Pay with cash when your order arrives.</div>
              </div>
            </div>
          </div>

          <aside className="rounded-xl bg-card p-6 shadow-card h-fit space-y-3 sticky top-20">
            <h3 className="font-semibold">Your Order</h3>
            <div className="divide-y text-sm">
              {items.map((i) => (
                <div key={i.variantId} className="py-2 flex justify-between gap-2">
                  <span className="line-clamp-1">{i.name} × {i.quantity}</span>
                  <span className="font-medium">{formatPrice(i.price * i.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="border-t pt-3 space-y-1.5 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatPrice(subtotal)}</span></div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery</span>
                {fee === 0
                  ? <span className="text-success font-semibold">FREE</span>
                  : <span>{formatPrice(fee)}</span>}
              </div>
            </div>
            <div className="border-t pt-3 flex justify-between font-bold text-lg"><span>Total</span><span>{formatPrice(total)}</span></div>
            <p className="text-[11px] text-muted-foreground flex items-center gap-1.5"><Truck className="h-3 w-3" /> {DELIVERY_ETA}</p>
            <p className="text-[11px] text-muted-foreground">Free delivery on orders above Rs. 5,000. Otherwise Rs. 170 delivery charge applies.</p>
            <button disabled={submitting} className="w-full rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground hover:opacity-90 disabled:opacity-60">
              {submitting ? "Placing order..." : "Place Order (COD)"}
            </button>
          </aside>
        </form>
      </main>
      <Footer />
    </div>
  );
}

function Field({ label, name, type = "text", textarea = false }: { label: string; name: string; type?: string; textarea?: boolean }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {textarea ? (
        <textarea name={name} rows={3} className="mt-1 w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent" />
      ) : (
        <input name={name} type={type} required={name !== "notes"} className="mt-1 w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent" />
      )}
    </label>
  );
}
