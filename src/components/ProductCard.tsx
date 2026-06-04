import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCart, formatPrice } from "@/lib/cart-store";
import { discountInfo } from "@/lib/pricing";
import { ShoppingCart, Star } from "lucide-react";
import { toast } from "sonner";

export interface ProductCardData {
  id: string;
  slug: string;
  name: string;
  base_price: number;
  compare_price?: number | null;
  images: string[];
}

export function ProductCard({ p }: { p: ProductCardData }) {
  const navigate = useNavigate();
  const add = useCart((s) => s.add);
  const discount = discountInfo(Number(p.base_price), p.compare_price ?? null);

  const { data: agg } = useQuery({
    queryKey: ["card-rating", p.id],
    queryFn: async () => {
      const { data } = await supabase.from("reviews").select("rating").eq("product_id", p.id);
      if (!data || data.length === 0) return null;
      const avg = data.reduce((s, r) => s + r.rating, 0) / data.length;
      return { avg, count: data.length };
    },
    staleTime: 60_000,
  });

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const { data: variants } = await supabase
      .from("product_variants")
      .select("*")
      .eq("product_id", p.id);
    if (!variants || variants.length === 0) {
      navigate({ to: "/products/$slug", params: { slug: p.slug } });
      return;
    }
    if (variants.length > 1) {
      // Multiple variants → user must pick
      navigate({ to: "/products/$slug", params: { slug: p.slug } });
      return;
    }
    const v = variants[0];
    if (v.stock < 1) { toast.error("Out of stock"); return; }
    add({
      variantId: v.id,
      productId: p.id,
      productSlug: p.slug,
      name: p.name,
      sku: v.sku,
      size: v.size,
      color: v.color,
      colorHex: v.color_hex,
      price: Number(v.price_override ?? p.base_price),
      image: p.images[0] ?? null,
    }, 1);
    toast.success("Added to cart");
  };

  return (
    <Link
      to="/products/$slug"
      params={{ slug: p.slug }}
      className="group relative flex flex-col rounded-2xl bg-card shadow-card hover:shadow-elevated transition-all duration-300 overflow-hidden hover:-translate-y-1"
    >
      <div className="relative aspect-square overflow-hidden bg-secondary">
        <img
          src={p.images[0] || "https://placehold.co/600x600/F8FAFC/0F172A?text=NexMart"}
          alt={p.name}
          loading="lazy"
          className="h-full w-full object-cover group-hover:scale-110 transition duration-700"
        />
        {discount && (
          <span className="absolute top-2 left-2 flex h-12 w-12 items-center justify-center rounded-full bg-red-600 text-white text-[11px] font-extrabold leading-tight text-center shadow-lg ring-2 ring-white">
            {discount.pct}%<br/>OFF
          </span>
        )}
      </div>
      <div className="p-3 flex flex-col flex-1">
        <h3 className="text-sm font-medium line-clamp-2 min-h-10 group-hover:text-accent transition">{p.name}</h3>
        <div className="mt-1 flex items-baseline gap-1.5 flex-wrap">
          <p className="text-base font-bold text-green-600">{formatPrice(Number(p.base_price))}</p>
          {discount && (
            <p className="text-xs text-red-500 line-through">{formatPrice(discount.compare)}</p>
          )}
        </div>
        <div className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground min-h-4">
          {agg ? (
            <>
              <Star className="h-3 w-3 fill-yellow-400 stroke-yellow-500" />
              <span className="font-semibold text-foreground">{agg.avg.toFixed(1)}</span>
              <span>({agg.count})</span>
            </>
          ) : (
            <span className="opacity-0">.</span>
          )}
        </div>
        <button
          onClick={handleQuickAdd}
          className="mt-3 inline-flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground px-3 py-2 text-xs font-semibold hover:bg-accent hover:text-accent-foreground transition shadow-sm"
        >
          <ShoppingCart className="h-3.5 w-3.5" /> Add to Cart
        </button>
      </div>
    </Link>
  );
}
