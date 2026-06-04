import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, Trash2, Pencil, X, Save } from "lucide-react";
import { MediaInput } from "@/components/MediaInput";

export const Route = createFileRoute("/admin/categories")({ component: AdminCategories });

interface Draft { id?: string; name: string; slug: string; image_url: string | null; }
const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function AdminCategories() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Draft | null>(null);

  const { data } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: async () => (await supabase.from("categories").select("*").order("name")).data ?? [],
  });

  const remove = async (id: string) => {
    if (!confirm("Delete this category?")) return;
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Deleted");
    qc.invalidateQueries({ queryKey: ["admin-categories"] });
    qc.invalidateQueries({ queryKey: ["categories"] });
  };

  const save = async () => {
    if (!editing) return;
    const name = editing.name.trim();
    if (!name) { toast.error("Name required"); return; }
    const slug = editing.slug.trim() || slugify(name);
    const payload = { name, slug, image_url: editing.image_url };
    if (editing.id) {
      const { error } = await supabase.from("categories").update(payload).eq("id", editing.id);
      if (error) { toast.error(error.message); return; }
    } else {
      const { error } = await supabase.from("categories").insert(payload);
      if (error) { toast.error(error.message); return; }
    }
    toast.success("Saved");
    setEditing(null);
    qc.invalidateQueries({ queryKey: ["admin-categories"] });
    qc.invalidateQueries({ queryKey: ["categories"] });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">Categories</h1>
          <p className="text-muted-foreground text-sm">Organize your catalog</p>
        </div>
        <button onClick={() => setEditing({ name: "", slug: "", image_url: null })} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
          <Plus className="h-4 w-4" /> Add Category
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {(data ?? []).map((c) => (
          <div key={c.id} className="rounded-xl bg-card p-4 shadow-card flex items-center gap-3">
            <div className="h-14 w-14 rounded-lg overflow-hidden bg-secondary flex-shrink-0">
              {c.image_url ? <img src={c.image_url} alt={c.name} className="h-full w-full object-cover" /> : <div className="h-full w-full bg-accent-gradient" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate">{c.name}</div>
              <div className="text-xs text-muted-foreground truncate">{c.slug}</div>
            </div>
            <div className="flex gap-1">
              <button onClick={() => setEditing({ id: c.id, name: c.name, slug: c.slug, image_url: c.image_url })} className="rounded-md p-1.5 text-foreground/70 hover:bg-secondary"><Pencil className="h-3.5 w-3.5" /></button>
              <button onClick={() => remove(c.id)} className="rounded-md p-1.5 text-destructive hover:bg-destructive/10"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md bg-background rounded-2xl shadow-elevated">
            <div className="flex items-center justify-between p-5 border-b">
              <h2 className="text-lg font-bold">{editing.id ? "Edit" : "New"} Category</h2>
              <button onClick={() => setEditing(null)} className="rounded-full p-1.5 hover:bg-secondary"><X className="h-4 w-4" /></button>
            </div>
            <div className="p-5 space-y-4">
              <label className="block">
                <span className="text-xs font-semibold text-muted-foreground mb-1 block">Name *</span>
                <input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value, slug: editing.slug || slugify(e.target.value) })} className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent" />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-muted-foreground mb-1 block">Slug</span>
                <input value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })} className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent" />
              </label>
              <div>
                <span className="text-xs font-semibold text-muted-foreground mb-1 block">Image</span>
                <MediaInput value={editing.image_url} onChange={(image_url) => setEditing({ ...editing, image_url })} folder="categories" label="Image" />
              </div>
            </div>
            <div className="flex justify-end gap-2 p-5 border-t">
              <button onClick={() => setEditing(null)} className="rounded-full border px-5 py-2 text-sm font-medium hover:bg-secondary">Cancel</button>
              <button onClick={save} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"><Save className="h-4 w-4" /> Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
