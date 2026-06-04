import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useCart, cartTotal, formatPrice } from "@/lib/cart-store";
import { deliveryFee, FREE_DELIVERY_THRESHOLD, DELIVERY_ETA } from "@/lib/delivery";
import { Minus, Plus, Trash2, ShoppingBag, Truck } from "lucide-react";

export const Route = createFileRoute("/cart")({ component: CartPage });

function CartPage() {
  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const total = cartTotal(items);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Your Cart</h1>
        {items.length === 0 ? (
          <div className="rounded-xl bg-card p-12 text-center shadow-card">
            <ShoppingBag className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">Your cart is empty</p>
            <Link to="/products" className="inline-flex rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground">Start shopping</Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1fr_360px] gap-6">
            <div className="space-y-3">
              {items.map((i) => (
                <div key={i.variantId} className="flex gap-4 rounded-xl bg-card p-4 shadow-card items-center">
                  <Link to="/products/$slug" params={{ slug: i.productSlug }} className="shrink-0">
                    <img src={i.image ?? "https://placehold.co/120"} alt={i.name} className="h-24 w-24 rounded-lg object-cover bg-secondary border" />
                  </Link>
                  <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                    <Link to="/products/$slug" params={{ slug: i.productSlug }} className="font-medium line-clamp-2 hover:text-accent transition">{i.name}</Link>
                    <div className="text-xs text-muted-foreground">
                      {[i.size, i.color].filter(Boolean).join(" • ")}{(i.size || i.color) && " · "}SKU {i.sku}
                    </div>
                    <div className="text-base font-bold text-green-600">{formatPrice(i.price)}</div>
                    <div className="mt-1 flex items-center gap-3 flex-wrap">
                      <div className="inline-flex items-center rounded-full border">
                        <button onClick={() => setQty(i.variantId, i.quantity - 1)} className="h-8 w-8 inline-flex items-center justify-center hover:bg-secondary rounded-l-full"><Minus className="h-3 w-3" /></button>
                        <span className="w-8 text-center text-sm font-medium">{i.quantity}</span>
                        <button onClick={() => setQty(i.variantId, i.quantity + 1)} className="h-8 w-8 inline-flex items-center justify-center hover:bg-secondary rounded-r-full"><Plus className="h-3 w-3" /></button>
                      </div>
                      <button onClick={() => remove(i.variantId)} className="text-xs text-muted-foreground hover:text-destructive inline-flex items-center gap-1"><Trash2 className="h-3 w-3" /> Remove</button>
                    </div>
                  </div>
                  <div className="text-right font-bold text-green-600 self-start whitespace-nowrap">{formatPrice(i.price * i.quantity)}</div>
                </div>
              ))}
            </div>
            <aside className="rounded-xl bg-card p-6 shadow-card h-fit space-y-4 sticky top-20">
              <h3 className="font-semibold">Order Summary</h3>
              {(() => {
                const fee = deliveryFee(total);
                const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - total);
                return (
                  <>
                    <div className="flex justify-between text-sm"><span className="text-muted-foreground">Subtotal</span><span>{formatPrice(total)}</span></div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Delivery</span>
                      {fee === 0
                        ? <span className="text-success font-semibold">FREE</span>
                        : <span>{formatPrice(fee)}</span>}
                    </div>
                    {remaining > 0 && (
                      <div className="rounded-lg bg-accent/10 text-xs px-3 py-2 text-accent-foreground/80 flex items-start gap-2">
                        <Truck className="h-3.5 w-3.5 mt-0.5 text-accent" />
                        <span>Add <strong>{formatPrice(remaining)}</strong> more to unlock <strong>FREE delivery</strong>.</span>
                      </div>
                    )}
                    <div className="border-t pt-3 flex justify-between font-bold text-lg"><span>Total</span><span>{formatPrice(total + fee)}</span></div>
                    <p className="text-[11px] text-muted-foreground flex items-center gap-1.5"><Truck className="h-3 w-3" /> {DELIVERY_ETA}</p>
                  </>
                );
              })()}
              <Link to="/checkout" className="block w-full text-center rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground hover:opacity-90">
                Proceed to Checkout
              </Link>
              <Link to="/products" className="block text-center text-xs text-muted-foreground hover:text-accent">Continue shopping</Link>
            </aside>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
