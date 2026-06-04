import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { HeroSlider } from "@/components/HeroSlider";
import { HScroll } from "@/components/HScroll";
import { FlashSale } from "@/components/FlashSale";
import {
  ArrowRight,
  Truck,
  ShieldCheck,
  RotateCcw,
  Headphones,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import "../styles.css";

export const Route = createFileRoute("/")({
  component: Index,
});

const PRODUCT_COLS = "id,slug,name,base_price,compare_price,images";

function Index() {
  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await supabase.from("categories").select("*").order("name")).data ?? [],
  });

  const { data: featured } = useQuery({
    queryKey: ["featured-products"],
    queryFn: async () => (await supabase.from("products").select(PRODUCT_COLS).eq("featured", true).limit(12)).data ?? [],
  });

  const { data: latest } = useQuery({
    queryKey: ["latest-products"],
    queryFn: async () => (await supabase.from("products").select(PRODUCT_COLS).order("created_at", { ascending: false }).limit(12)).data ?? [],
  });

  const { data: trending } = useQuery({
    queryKey: ["trending-products"],
    queryFn: async () => (await supabase.from("products").select(PRODUCT_COLS).order("created_at", { ascending: false }).limit(12)).data ?? [],
  });

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <HeroSlider />

        {/* Benefits */}
        <section className="border-b bg-card">
          <div className="container mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 px-4 py-6">
            {[
              { Icon: Truck, label: "Free Delivery", sub: "Orders over Rs. 5000" },
              { Icon: ShieldCheck, label: "Secure COD", sub: "Pay on delivery" },
              { Icon: RotateCcw, label: "Easy Returns", sub: "7-day policy" },
              { Icon: Headphones, label: "24/7 Support", sub: "We're here to help" },
            ].map(({ Icon, label, sub }) => (
              <div key={label} className="flex items-center gap-3 group">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/15 text-accent group-hover:scale-110 transition">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold">{label}</div>
                  <div className="text-xs text-muted-foreground">{sub}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Featured Categories slider */}
        <section className="container mx-auto px-4 py-10">
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold">Featured Categories</h2>
              <p className="text-muted-foreground text-sm">Find what you love</p>
            </div>
            <Link to="/products" className="text-sm font-medium text-accent hover:underline">View all</Link>
          </div>
          <HScroll>
            {(categories ?? []).map((c) => (
              <Link
                key={c.id}
                to="/products"
                search={{ category: c.slug } as never}
                className="group relative shrink-0 snap-start w-40 md:w-52 aspect-[4/5] overflow-hidden rounded-xl shadow-card hover:shadow-elevated transition"
              >
                {c.image_url ? (
                  <img src={c.image_url} alt={c.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover group-hover:scale-110 transition duration-700" />
                ) : (
                  <div className="absolute inset-0 bg-accent-gradient" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <h3 className="text-base font-bold text-primary-foreground">{c.name}</h3>
                  <p className="text-xs text-primary-foreground/80 mt-0.5 group-hover:text-accent transition">Shop now →</p>
                </div>
              </Link>
            ))}
          </HScroll>
        </section>

        {/* Flash Sale */}
        <FlashSale />

        {/* Trending */}
        <section className="container mx-auto px-4 py-6">
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold flex items-center gap-2">
                <TrendingUp className="h-6 w-6 text-accent" /> Trending Products
              </h2>
              <p className="text-muted-foreground text-sm">What everyone's loving right now</p>
            </div>
            <Link to="/products" className="text-sm font-medium text-accent hover:underline">View all</Link>
          </div>
          <HScroll>
            {(trending ?? []).map((p) => (
              <div key={p.id} className="shrink-0 snap-start w-44 sm:w-52 md:w-60">
                <ProductCard p={p} />
              </div>
            ))}
          </HScroll>
        </section>

        {/* Featured deals */}
        <section className="container mx-auto px-4 py-6">
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold flex items-center gap-2">
                <Sparkles className="h-6 w-6 text-accent" /> Featured Deals
              </h2>
              <p className="text-muted-foreground text-sm">Hand-picked for you</p>
            </div>
            <Link to="/products" className="text-sm font-medium text-accent hover:underline">View all</Link>
          </div>
          <HScroll>
            {(featured ?? []).map((p) => (
              <div key={p.id} className="shrink-0 snap-start w-44 sm:w-52 md:w-60">
                <ProductCard p={p} />
              </div>
            ))}
          </HScroll>
        </section>

        {/* Promo strip */}
        <section className="container mx-auto px-4 py-10 bg-sky-100 rounded-3xl">
          <div className="rounded-2xl bg-sky-200 p-8 lg:p-12 text-slate-900 flex flex-col md:flex-row items-center gap-6 justify-between shadow-elevated">
            <div>
              <h3 className="text-2xl lg:text-3xl font-bold">Join the NexMart family</h3>
              <p className="text-slate-700 mt-1">Get the latest drops, deals, and exclusive offers.</p>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 hover:opacity-90 hover:scale-105 transition"
            >
              <span className="text-white">Start Shopping</span>
              <ArrowRight className="h-4 w-4 text-white" />
            </Link>
          </div>
        </section>

        {/* New arrivals */}
        <section className="container mx-auto px-4 py-10">
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold">New Arrivals</h2>
              <p className="text-muted-foreground text-sm">Fresh products, just in</p>
            </div>
            <Link to="/products" className="text-sm font-medium text-accent hover:underline">View all</Link>
          </div>
          <HScroll>
            {(latest ?? []).map((p) => (
              <div key={p.id} className="shrink-0 snap-start w-44 sm:w-52 md:w-60">
                <ProductCard p={p} />
              </div>
            ))}
          </HScroll>
        </section>
      </main>
      <Footer />
    </div>
  );
}
