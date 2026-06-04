import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { HScroll } from "@/components/HScroll";
import { ReviewSection } from "@/components/ReviewSection";
import { useCart, formatPrice } from "@/lib/cart-store";
import { discountInfo } from "@/lib/pricing";
import { toast } from "sonner";
import { Check, Minus, Plus, ShoppingCart, Play, Truck, ShieldCheck, RotateCcw, ChevronLeft, ChevronRight } from "lucide-react";

export const Route = createFileRoute("/products/$slug")({
  component: ProductDetail,
});

function ProductDetail() {
  const { slug } = Route.useParams();
  const navigate = useNavigate();
  const add = useCart((s) => s.add);

  const { data, isLoading } = useQuery({
    queryKey: ["product", slug],
    queryFn: async () => {
      const { data: p } = await supabase.from("products").select("*").eq("slug", slug).maybeSingle();
      if (!p) return null;
      const { data: variants } = await supabase
        .from("product_variants")
        .select("*")
        .eq("product_id", p.id);
      return { product: p, variants: variants ?? [] };
    },
  });

  const [size, setSize] = useState<string | null>(null);
  const [color, setColor] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [activeMedia, setActiveMedia] = useState(0);

  const sizes = useMemo(() => {
    const set = new Set<string>();
    data?.variants.forEach((v) => v.size && set.add(v.size));
    return Array.from(set);
  }, [data]);

  const colors = useMemo(() => {
    const map = new Map<string, { color: string; hex: string | null }>();
    data?.variants.forEach((v) => {
      if (v.color) map.set(v.color, { color: v.color, hex: v.color_hex });
    });
    return Array.from(map.values());
  }, [data]);

  const selectedVariant = useMemo(() => {
    if (!data) return null;
    return data.variants.find((v) =>
      (sizes.length === 0 || v.size === size) && (colors.length === 0 || v.color === color)
    ) ?? null;
  }, [data, size, color, sizes, colors]);

  if (isLoading) return <ProductSkeleton />;
  if (!data) return <FullPage>Product not found. <Link to="/products" className="text-accent underline">Browse all</Link></FullPage>;


  const { product, variants } = data;
  const price = Number(selectedVariant?.price_override ?? product.base_price);
  const compare = product.compare_price ? Number(product.compare_price) : null;
  const discount = discountInfo(price, compare);
  const stock = selectedVariant?.stock ?? variants.reduce((n, v) => n + v.stock, 0);
  const requiresSelection = (sizes.length > 0 && !size) || (colors.length > 0 && !color);

  const images = product.images && product.images.length > 0 ? product.images : ["https://placehold.co/800x800"];
  const media: { type: "image" | "video"; url: string }[] = [
    ...images.map((url) => ({ type: "image" as const, url })),
    ...(product.video_url ? [{ type: "video" as const, url: product.video_url }] : []),
  ];
  const safeIdx = Math.min(activeMedia, media.length - 1);
  const current = media[safeIdx];

  const handleAdd = (goToCart = false) => {
    if (requiresSelection) { toast.error("Please select all options"); return; }
    if (!selectedVariant) { toast.error("Variant unavailable"); return; }
    if (selectedVariant.stock < 1) { toast.error("Out of stock"); return; }
    if (qty > selectedVariant.stock) { toast.error(`Only ${selectedVariant.stock} in stock`); return; }
    add({
      variantId: selectedVariant.id,
      productId: product.id,
      productSlug: product.slug,
      name: product.name,
      sku: selectedVariant.sku,
      size: selectedVariant.size,
      color: selectedVariant.color,
      colorHex: selectedVariant.color_hex,
      price,
      image: images[0],
    }, qty);
    toast.success(`Added ${qty} to cart`);
    if (goToCart) navigate({ to: "/cart" });
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-6 lg:py-10 pb-28 lg:pb-10">
        <nav className="text-xs text-muted-foreground mb-4 truncate">
          <Link to="/" className="hover:text-accent">Home</Link> / <Link to="/products" className="hover:text-accent">Products</Link> / <span className="text-foreground">{product.name}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-6 lg:gap-10">
          {/* Gallery */}
          <div className="space-y-3">
            <div
              className="relative rounded-2xl bg-card shadow-card overflow-hidden aspect-square animate-fade-in group/gallery select-none"
              onTouchStart={(e) => { (e.currentTarget as any)._tx = e.touches[0].clientX; }}
              onTouchEnd={(e) => {
                const sx = (e.currentTarget as any)._tx as number | undefined;
                if (sx == null) return;
                const dx = e.changedTouches[0].clientX - sx;
                if (Math.abs(dx) > 40) {
                  setActiveMedia((i) => {
                    const next = dx < 0 ? i + 1 : i - 1;
                    return (next + media.length) % media.length;
                  });
                }
              }}
            >
              {current.type === "video" ? (
                <video src={current.url} controls className="w-full h-full object-cover transition-opacity duration-300" />
              ) : (
                <img src={current.url} alt={product.name} className="w-full h-full object-cover transition-opacity duration-300" />
              )}
              {discount && (
                <span className="absolute top-3 left-3 rounded-full bg-destructive px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-destructive-foreground shadow-elevated">
                  -{discount.pct}% OFF
                </span>
              )}
              {media.length > 1 && (
                <>
                  <button
                    onClick={() => setActiveMedia((i) => (i - 1 + media.length) % media.length)}
                    aria-label="Previous image"
                    className="absolute left-2 top-1/2 -translate-y-1/2 z-10 h-10 w-10 flex items-center justify-center rounded-full bg-background/80 backdrop-blur shadow-elevated hover:bg-accent hover:text-accent-foreground transition opacity-0 group-hover/gallery:opacity-100 md:opacity-100"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => setActiveMedia((i) => (i + 1) % media.length)}
                    aria-label="Next image"
                    className="absolute right-2 top-1/2 -translate-y-1/2 z-10 h-10 w-10 flex items-center justify-center rounded-full bg-background/80 backdrop-blur shadow-elevated hover:bg-accent hover:text-accent-foreground transition opacity-0 group-hover/gallery:opacity-100 md:opacity-100"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                    {media.map((_, i) => (
                      <span key={i} className={`h-1.5 rounded-full transition-all ${safeIdx === i ? "w-6 bg-accent" : "w-1.5 bg-background/70"}`} />
                    ))}
                  </div>
                </>
              )}
            </div>
            {media.length > 1 && (
              <div className="grid grid-cols-5 gap-2">
                {media.map((m, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveMedia(i)}
                    className={`relative aspect-square rounded-lg overflow-hidden border-2 transition ${safeIdx === i ? "border-accent ring-2 ring-accent/30" : "border-transparent hover:border-foreground/30"}`}
                  >
                    {m.type === "video" ? (
                      <>
                        <video src={m.url} className="h-full w-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                          <Play className="h-5 w-5 text-white fill-white" />
                        </div>
                      </>
                    ) : (
                      <img src={m.url} alt={`thumb-${i}`} className="h-full w-full object-cover" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <div>
              <h1 className="text-2xl lg:text-4xl font-bold leading-tight">{product.name}</h1>
            </div>

            {/* Price block */}
            <div>
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="text-3xl lg:text-4xl font-bold text-success">{formatPrice(price)}</span>
                {discount && (
                  <>
                    <span className="text-lg text-destructive line-through">{formatPrice(discount.compare)}</span>
                    <span className="rounded-md bg-destructive/10 text-destructive px-2 py-0.5 text-xs font-bold">-{discount.pct}%</span>
                  </>
                )}
              </div>
              {discount && (
                <p className="mt-1 text-sm font-semibold text-success">You save {formatPrice(discount.save)}</p>
              )}
              <div className="mt-2 text-sm">
                {stock > 0 ? (
                  <span className="inline-flex items-center gap-1 text-success"><Check className="h-4 w-4" /> In stock ({stock} available)</span>
                ) : (
                  <span className="text-destructive font-semibold">Out of stock</span>
                )}
              </div>
            </div>



            {colors.length > 0 && (
              <div>
                <div className="text-sm font-semibold mb-2">Color: <span className="font-normal text-muted-foreground">{color ?? "Select"}</span></div>
                <div className="flex flex-wrap gap-2">
                  {colors.map((c) => (
                    <button
                      key={c.color}
                      onClick={() => setColor(c.color)}
                      className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition ${color === c.color ? "border-accent ring-2 ring-accent bg-accent/5" : "hover:border-foreground/40"}`}
                    >
                      {c.hex && <span className="h-4 w-4 rounded-full border" style={{ backgroundColor: c.hex }} />}
                      {c.color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {sizes.length > 0 && (
              <div>
                <div className="text-sm font-semibold mb-2">Size: <span className="font-normal text-muted-foreground">{size ?? "Select"}</span></div>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      className={`min-w-12 rounded-lg border px-4 py-2 text-sm font-medium transition ${size === s ? "border-accent bg-accent/10 ring-2 ring-accent" : "hover:border-foreground/40"}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div className="text-sm font-semibold mb-2">Quantity</div>
              <div className="inline-flex items-center rounded-full border bg-card overflow-hidden shadow-card">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="h-11 w-11 flex items-center justify-center hover:bg-secondary disabled:opacity-40"
                  disabled={qty <= 1}
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-12 text-center text-sm font-semibold tabular-nums">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(stock || 1, q + 1))}
                  aria-label="Increase quantity"
                  className="h-11 w-11 flex items-center justify-center hover:bg-secondary disabled:opacity-40"
                  disabled={stock > 0 && qty >= stock}
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Desktop CTAs */}
            <div className="hidden lg:flex gap-3 pt-2">
              <button onClick={() => handleAdd(false)} className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border-2 border-primary px-6 py-3 text-sm font-semibold text-primary hover:bg-primary hover:text-primary-foreground transition">
                <ShoppingCart className="h-4 w-4" /> Add to Cart
              </button>
              <button onClick={() => handleAdd(true)} className="flex-1 inline-flex items-center justify-center rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground hover:opacity-90 hover:scale-105 transition">
                Buy Now
              </button>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3 pt-3 border-t">
              {[
                { Icon: Truck, label: "Free Delivery", sub: "Over Rs.5000" },
                { Icon: ShieldCheck, label: "Secure COD", sub: "Pay on delivery" },
                { Icon: RotateCcw, label: "Easy Returns", sub: "7 days" },
              ].map(({ Icon, label, sub }) => (
                <div key={label} className="text-center">
                  <Icon className="h-5 w-5 mx-auto text-accent mb-1" />
                  <div className="text-xs font-semibold">{label}</div>
                  <div className="text-[10px] text-muted-foreground">{sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Description */}
        {product.description && (
          <section className="mt-12 rounded-2xl bg-card p-6 lg:p-8 shadow-card animate-fade-in">
            <h2 className="text-xl font-bold mb-3">Product Description</h2>
            <p className="text-muted-foreground whitespace-pre-line leading-relaxed">{product.description}</p>
          </section>
        )}

        {/* Reviews */}
        <ReviewSection productId={product.id} />


        <RelatedProducts productId={product.id} categoryId={product.category_id ?? null} />
      </main>

      {/* Sticky mobile add-to-cart bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-background/95 backdrop-blur border-t shadow-elevated">
        <div className="container mx-auto px-3 py-2.5 flex items-center gap-2">
          <div className="flex-1 min-w-0">
            <div className="text-base font-bold text-primary leading-tight">{formatPrice(price)}</div>
            {discount && (
              <div className="text-[11px] text-muted-foreground line-through leading-tight">{formatPrice(discount.compare)}</div>
            )}
          </div>
          <button onClick={() => handleAdd(false)} className="inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-primary px-4 py-2.5 text-xs font-semibold text-primary">
            <ShoppingCart className="h-4 w-4" /> Cart
          </button>
          <button onClick={() => handleAdd(true)} className="inline-flex items-center justify-center rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-accent-foreground">
            Buy Now
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
}

function RelatedProducts({ productId, categoryId }: { productId: string; categoryId: string | null }) {
  const { data } = useQuery({
    queryKey: ["related", productId, categoryId],
    queryFn: async () => {
      let q = supabase
        .from("products")
        .select("id,slug,name,base_price,compare_price,images")
        .neq("id", productId)
        .limit(12);
      if (categoryId) q = q.eq("category_id", categoryId);
      const { data } = await q;
      return data ?? [];
    },
  });

  if (!data || data.length === 0) return null;

  return (
    <section className="mt-16">
      <div className="flex items-end justify-between mb-5">
        <h2 className="text-2xl font-bold">You may also like</h2>
        <Link to="/products" className="text-sm font-medium text-accent hover:underline">View all</Link>
      </div>
      <HScroll>
        {data.map((p) => (
          <div key={p.id} className="shrink-0 snap-start w-44 sm:w-52 md:w-60">
            <ProductCard p={p} />
          </div>
        ))}
      </HScroll>
    </section>
  );
}

function FullPage({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-20 text-center text-muted-foreground">{children}</main>
      <Footer />
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-6 lg:py-10">
        <div className="h-3 w-48 bg-muted rounded mb-4 animate-pulse" />
        <div className="grid lg:grid-cols-2 gap-6 lg:gap-10">
          <div className="space-y-3">
            <div className="aspect-square rounded-2xl bg-muted animate-pulse" />
            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="aspect-square rounded-lg bg-muted animate-pulse" />
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <div className="h-8 w-3/4 bg-muted rounded animate-pulse" />
            <div className="rounded-2xl bg-card p-5 shadow-card space-y-3">
              <div className="h-10 w-40 bg-muted rounded animate-pulse" />
              <div className="h-4 w-32 bg-muted rounded animate-pulse" />
            </div>
            <div className="h-20 w-full bg-muted rounded animate-pulse" />
            <div className="h-12 w-48 bg-muted rounded-full animate-pulse" />
            <div className="flex gap-3">
              <div className="h-12 flex-1 bg-muted rounded-full animate-pulse" />
              <div className="h-12 flex-1 bg-muted rounded-full animate-pulse" />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

