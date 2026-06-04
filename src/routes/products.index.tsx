import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { HScroll } from "@/components/HScroll";
import { Search } from "lucide-react";

type Search = { category?: string; q?: string };

export const Route = createFileRoute("/products/")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    category: typeof s.category === "string" ? s.category : undefined,
    q: typeof s.q === "string" ? s.q : undefined,
  }),
  component: ProductsPage,
});

function ProductsPage() {
  const { category, q } = Route.useSearch();
  const navigate = Route.useNavigate();

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await supabase.from("categories").select("*").order("name")).data ?? [],
  });

  const { data: products, isLoading } = useQuery({
    queryKey: ["products", q],
    queryFn: async () => {
      let query = supabase.from("products").select("id,slug,name,base_price,compare_price,images,category_id");
      if (q) query = query.ilike("name", `%${q}%`);
      const { data } = await query.order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const filtered = useMemo(() => {
    if (!products) return [];
    if (!category) return products;
    const catId = categories?.find((c) => c.slug === category)?.id;
    if (!catId) return products;
    return products.filter((p) => p.category_id === catId);
  }, [products, categories, category]);

  const setCategory = (slug?: string) =>
    navigate({ search: (prev: Search) => ({ ...prev, category: slug }) });

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold mb-1">All Products</h1>
            <p className="text-muted-foreground">Browse our full catalog</p>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="search"
              defaultValue={q ?? ""}
              placeholder="Search products..."
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  navigate({ search: (prev: Search) => ({ ...prev, q: (e.target as HTMLInputElement).value || undefined }) });
                }
              }}
              className="w-full rounded-full border bg-card pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-accent shadow-card"
            />
          </div>
        </div>

        {/* Category pills */}
        <div className="mb-6">
          <HScroll className="pb-1">
            <div className="shrink-0 snap-start">
              <CategoryPill active={!category} label="All" onClick={() => setCategory(undefined)} />
            </div>
            {(categories ?? []).map((c) => (
              <div key={c.id} className="shrink-0 snap-start">
                <CategoryPill
                  active={category === c.slug}
                  label={c.name}
                  image={c.image_url ?? undefined}
                  onClick={() => setCategory(c.slug)}
                />
              </div>
            ))}
          </HScroll>
        </div>


        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="rounded-2xl bg-card shadow-card overflow-hidden animate-pulse">
                <div className="aspect-square bg-secondary" />
                <div className="p-3 space-y-2">
                  <div className="h-3 bg-secondary rounded w-3/4" />
                  <div className="h-4 bg-secondary rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl bg-card p-10 text-center text-muted-foreground shadow-card">No products found</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 animate-fade-in">
            {filtered.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

function CategoryPill({ active, label, image, onClick }: { active: boolean; label: string; image?: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full border pl-1 pr-4 py-1 text-sm font-medium transition whitespace-nowrap ${
        active
          ? "bg-primary text-primary-foreground border-primary shadow-elevated"
          : "bg-card hover:bg-secondary border-border"
      }`}
    >
      {image ? (
        <img src={image} alt="" className="h-7 w-7 rounded-full object-cover" />
      ) : (
        <span className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold ${active ? "bg-white/15" : "bg-accent/15 text-accent"}`}>
          {label.charAt(0)}
        </span>
      )}
      {label}
    </button>
  );
}
