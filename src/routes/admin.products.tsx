import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/lib/cart-store";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, X, Save, Package } from "lucide-react";
import { MultiImageInput } from "@/components/MultiImageInput";
import { MediaInput } from "@/components/MediaInput";
import type { Database } from "@/integrations/supabase/types";

type Variant = Database["public"]["Tables"]["product_variants"]["Row"];

export const Route = createFileRoute("/admin/products")({ component: AdminProducts });

interface VariantDraft {
  id?: string;
  sku: string;
  size: string;
  color: string;
  color_hex: string;
  stock: number;
  price_override: number | null;
}

interface ProductDraft {
  id?: string;
  name: string;
  slug: string;
  product_code: string;
  description: string;
  base_price: number;
  compare_price: number | null;
  category_id: string | null;
  images: string[];
  video_url: string | null;
  featured: boolean;
  variants: VariantDraft[];
}

const emptyDraft = (): ProductDraft => ({
  name: "", slug: "", product_code: "", description: "", base_price: 0, compare_price: null, category_id: null,
  images: [], video_url: null, featured: false, variants: [],
});

const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function AdminProducts() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<ProductDraft | null>(null);
  const [search, setSearch] = useState("");

  const { data: products } = useQuery({
    queryKey: ["admin-products"],
    queryFn: async () => {
      const { data } = await supabase
        .from("products")
        .select("*, product_variants(*), categories(name)")
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const { data: categories } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: async () => (await supabase.from("categories").select("*").order("name")).data ?? [],
  });

  const startNew = () => setEditing(emptyDraft());

  const startEdit = (p: NonNullable<typeof products>[number]) => {
    setEditing({
      id: p.id, name: p.name, slug: p.slug, product_code: (p as { product_code?: string | null }).product_code ?? "",
      description: p.description ?? "",
      base_price: Number(p.base_price),
      compare_price: p.compare_price != null ? Number(p.compare_price) : null,
      category_id: p.category_id, images: p.images ?? [],
      video_url: p.video_url, featured: p.featured,
      variants: (p.product_variants ?? []).map((v: Variant) => ({
        id: v.id, sku: v.sku, size: v.size ?? "", color: v.color ?? "",
        color_hex: v.color_hex ?? "", stock: v.stock,
        price_override: v.price_override !== null ? Number(v.price_override) : null,
      })),
    });
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this product and all its variants?")) return;
    await supabase.from("product_variants").delete().eq("product_id", id);
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Deleted");
    qc.invalidateQueries({ queryKey: ["admin-products"] });
  };

  const save = async () => {
    if (!editing) return;
    if (!editing.name.trim()) { toast.error("Name required"); return; }
    const slug = editing.slug.trim() || slugify(editing.name);

    const payload = {
      name: editing.name.trim(), slug, description: editing.description.trim() || null,
      product_code: editing.product_code.trim() || null,
      base_price: editing.base_price,
      compare_price: editing.compare_price !== null && !Number.isNaN(Number(editing.compare_price)) && Number(editing.compare_price) > 0 ? Number(editing.compare_price) : null,
      category_id: editing.category_id,
      images: editing.images, video_url: editing.video_url, featured: editing.featured,
    };

    let productId = editing.id;
    if (productId) {
      const { error } = await supabase.from("products").update(payload).eq("id", productId);
      if (error) { toast.error(error.message); return; }
    } else {
      const { data, error } = await supabase.from("products").insert(payload).select("id").single();
      if (error) { toast.error(error.message); return; }
      productId = data.id;
    }

    // Replace variants: simple strategy — delete & re-insert
    await supabase.from("product_variants").delete().eq("product_id", productId);
    if (editing.variants.length > 0) {
      const rows = editing.variants.map((v) => ({
        product_id: productId!,
        sku: v.sku.trim() || `${slug}-${Math.random().toString(36).slice(2, 6)}`.toUpperCase(),
        size: v.size.trim() || null,
        color: v.color.trim() || null,
        color_hex: v.color_hex.trim() || null,
        stock: Number(v.stock) || 0,
        price_override: v.price_override !== null && !Number.isNaN(Number(v.price_override)) ? Number(v.price_override) : null,
      }));
      const { error } = await supabase.from("product_variants").insert(rows);
      if (error) { toast.error("Variants: " + error.message); return; }
    }

    toast.success(editing.id ? "Updated" : "Created");
    qc.invalidateQueries({ queryKey: ["admin-products"] });
    setEditing(null);
  };

  const s = search.trim().toLowerCase();
  const filteredProducts = (products ?? []).filter((p) => {
    if (!s) return true;
    const code = (p as { product_code?: string | null }).product_code ?? "";
    return p.name.toLowerCase().includes(s)
      || code.toLowerCase().includes(s)
      || (p.product_variants ?? []).some((v) => (v.sku ?? "").toLowerCase().includes(s));
  });

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold mb-1">Products</h1>
          <p className="text-muted-foreground text-sm">Manage catalog & variants</p>
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, code, SKU…"
            className="rounded-full border bg-background px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-accent w-64"
          />
          <button onClick={startNew} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
            <Plus className="h-4 w-4" /> Add Product
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {filteredProducts.map((p) => {
          const totalStock = (p.product_variants ?? []).reduce((n, v) => n + v.stock, 0);
          const code = (p as { product_code?: string | null }).product_code;
          return (
            <div key={p.id} className="rounded-xl bg-card p-4 shadow-card flex gap-4">
              <img src={p.images[0] ?? "https://placehold.co/80"} alt={p.name} className="h-20 w-20 rounded-lg object-cover bg-secondary flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-semibold">{p.name}</h3>
                  <span className="font-bold whitespace-nowrap">{formatPrice(Number(p.base_price))}</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  {code ? <span className="font-mono mr-2 rounded bg-secondary px-1.5 py-0.5">{code}</span> : null}
                  {p.categories?.name ?? "—"} · {totalStock} in stock · {p.product_variants?.length ?? 0} variants{p.featured ? " · Featured" : ""}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(p.product_variants ?? []).map((v) => (
                    <span key={v.id} className="rounded-md border px-2 py-0.5 text-xs">
                      {[v.size, v.color].filter(Boolean).join("/") || "—"} · {v.stock}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <button onClick={() => startEdit(p)} className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs hover:bg-secondary"><Pencil className="h-3 w-3" /> Edit</button>
                <button onClick={() => remove(p.id)} className="inline-flex items-center gap-1 rounded-lg border border-destructive/30 text-destructive px-3 py-1.5 text-xs hover:bg-destructive hover:text-destructive-foreground"><Trash2 className="h-3 w-3" /> Delete</button>
              </div>
            </div>
          );
        })}
        {(products ?? []).length === 0 && (
          <div className="rounded-xl bg-card p-10 text-center text-muted-foreground shadow-card">
            <Package className="h-10 w-10 mx-auto mb-2 opacity-40" />
            No products yet. Add your first one.
          </div>
        )}
      </div>

      {editing && (
        <ProductEditor
          draft={editing}
          categories={categories ?? []}
          onChange={setEditing}
          onClose={() => setEditing(null)}
          onSave={save}
        />
      )}
    </div>
  );
}

function ProductEditor({
  draft, categories, onChange, onClose, onSave,
}: {
  draft: ProductDraft;
  categories: { id: string; name: string }[];
  onChange: (d: ProductDraft) => void;
  onClose: () => void;
  onSave: () => void;
}) {
  const update = (patch: Partial<ProductDraft>) => onChange({ ...draft, ...patch });

  const addVariant = () => update({
    variants: [...draft.variants, { sku: "", size: "", color: "", color_hex: "", stock: 0, price_override: null }],
  });
  const updateVariant = (i: number, patch: Partial<VariantDraft>) =>
    update({ variants: draft.variants.map((v, idx) => idx === i ? { ...v, ...patch } : v) });
  const removeVariant = (i: number) => update({ variants: draft.variants.filter((_, idx) => idx !== i) });

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-start sm:items-center justify-center p-2 sm:p-6 overflow-y-auto" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-3xl bg-background rounded-2xl shadow-elevated my-auto">
        <div className="flex items-center justify-between p-5 border-b sticky top-0 bg-background rounded-t-2xl z-10">
          <h2 className="text-lg font-bold">{draft.id ? "Edit Product" : "New Product"}</h2>
          <button onClick={onClose} className="rounded-full p-1.5 hover:bg-secondary"><X className="h-4 w-4" /></button>
        </div>
        <div className="p-5 space-y-5">
          <div className="grid sm:grid-cols-2 gap-3">
            <Field label="Name *">
              <input value={draft.name} onChange={(e) => update({ name: e.target.value, slug: draft.slug || slugify(e.target.value) })} className={inputCls} />
            </Field>
            <Field label="URL slug">
              <input value={draft.slug} onChange={(e) => update({ slug: slugify(e.target.value) })} className={inputCls} />
            </Field>
            <Field label="Product Code (admin only, hidden from customers)">
              <input value={draft.product_code} placeholder="e.g. NX-A100" onChange={(e) => update({ product_code: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Category">
              <select value={draft.category_id ?? ""} onChange={(e) => update({ category_id: e.target.value || null })} className={inputCls}>
                <option value="">— None —</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
          </div>

          <PriceFields
            base={draft.compare_price}
            selling={draft.base_price}
            onChange={(p) => update({ compare_price: p.compare, base_price: p.selling })}
          />

          <Field label="Description">
            <textarea rows={3} value={draft.description} onChange={(e) => update({ description: e.target.value })} className={inputCls} />
          </Field>

          <Field label="Images (up to 4, first is cover)">
            <MultiImageInput values={draft.images} onChange={(images) => update({ images })} max={4} folder="products" />
          </Field>

          <Field label="Video (optional, 1)">
            <MediaInput value={draft.video_url} onChange={(video_url) => update({ video_url })} folder="products" accept="video/*" label="Video" isVideo />
          </Field>

          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={draft.featured} onChange={(e) => update({ featured: e.target.checked })} />
            Featured on homepage
          </label>

          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">Variants (size / color / stock)</h3>
              <button type="button" onClick={addVariant} className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs hover:bg-secondary"><Plus className="h-3 w-3" /> Add variant</button>
            </div>
            <div className="space-y-2">
              {draft.variants.length === 0 && <p className="text-xs text-muted-foreground">No variants. Add at least one so customers can order.</p>}
              {draft.variants.map((v, i) => (
                <div key={i} className="grid grid-cols-[1fr_1fr_1fr_70px_90px_90px_auto] gap-2 items-center bg-secondary/40 rounded-lg p-2">
                  <input placeholder="SKU" value={v.sku} onChange={(e) => updateVariant(i, { sku: e.target.value })} className={inputClsSm} />
                  <input placeholder="Size" value={v.size} onChange={(e) => updateVariant(i, { size: e.target.value })} className={inputClsSm} />
                  <input placeholder="Color" value={v.color} onChange={(e) => updateVariant(i, { color: e.target.value })} className={inputClsSm} />
                  <input type="color" value={v.color_hex || "#000000"} onChange={(e) => updateVariant(i, { color_hex: e.target.value })} className="h-9 w-full rounded-md border" />
                  <input type="number" min={0} placeholder="Stock" value={v.stock} onChange={(e) => updateVariant(i, { stock: Number(e.target.value) })} className={inputClsSm} />
                  <input type="number" min={0} placeholder="Price" value={v.price_override ?? ""} onChange={(e) => updateVariant(i, { price_override: e.target.value === "" ? null : Number(e.target.value) })} className={inputClsSm} />
                  <button type="button" onClick={() => removeVariant(i)} className="text-destructive hover:bg-destructive/10 rounded-md p-1.5"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-2 p-5 border-t sticky bottom-0 bg-background rounded-b-2xl">
          <button onClick={onClose} className="rounded-full border px-5 py-2 text-sm font-medium hover:bg-secondary">Cancel</button>
          <button onClick={onSave} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
            <Save className="h-4 w-4" /> Save Product
          </button>
        </div>
      </div>
    </div>
  );
}

const inputCls = "w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent";
const inputClsSm = "w-full rounded-md border bg-background px-2 py-1.5 text-xs outline-none focus:ring-2 focus:ring-accent";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold text-muted-foreground mb-1 block">{label}</span>
      {children}
    </label>
  );
}

function PriceFields({
  base, selling, onChange,
}: {
  base: number | null;
  selling: number;
  onChange: (p: { compare: number | null; selling: number }) => void;
}) {
  const compareNum = base ?? 0;
  const hasDiscount = compareNum > 0 && compareNum > selling && selling > 0;
  const save = hasDiscount ? compareNum - selling : 0;
  const pct = hasDiscount ? Math.round((save / compareNum) * 100) : 0;

  return (
    <div className="rounded-xl border bg-secondary/30 p-4 space-y-3">
      <div className="grid sm:grid-cols-2 gap-3">
        <Field label="Base Price (original, Rs.)">
          <input
            type="number" min={0}
            value={base ?? ""}
            placeholder="e.g. 3000"
            onChange={(e) => onChange({ compare: e.target.value === "" ? null : Number(e.target.value), selling })}
            className={inputCls}
          />
        </Field>
        <Field label="Selling Price (actual, Rs.) *">
          <input
            type="number" min={0}
            value={selling}
            placeholder="e.g. 2000"
            onChange={(e) => onChange({ compare: base, selling: Number(e.target.value) })}
            className={inputCls}
          />
        </Field>
      </div>
      {hasDiscount ? (
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="rounded-full bg-destructive text-destructive-foreground px-2.5 py-1 text-xs font-bold">-{pct}% OFF</span>
          <span className="text-muted-foreground line-through">Rs. {compareNum.toLocaleString()}</span>
          <span className="font-bold text-primary">Rs. {selling.toLocaleString()}</span>
          <span className="text-success font-semibold">You save Rs. {save.toLocaleString()}</span>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          Leave "Base Price" empty for no discount. To show a discount, Base Price must be higher than Selling Price.
        </p>
      )}
    </div>
  );
}
