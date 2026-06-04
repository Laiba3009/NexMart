import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Star, MessageSquare, X, PenLine } from "lucide-react";

export function ReviewSection({ productId }: { productId: string }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);

  const { data: reviews } = useQuery({
    queryKey: ["reviews", productId],
    queryFn: async () => {
      const { data } = await supabase
        .from("reviews")
        .select("*")
        .eq("product_id", productId)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const avg = reviews && reviews.length > 0
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : 0;

  return (
    <section className="mt-12">
      <div className="flex items-center justify-between gap-3 mb-5 flex-wrap">
        <div className="flex items-center gap-3">
          <MessageSquare className="h-6 w-6 text-accent" />
          <h2 className="text-2xl font-bold">Reviews</h2>
          {reviews && reviews.length > 0 && (
            <div className="flex items-center gap-1.5 text-sm">
              <Stars value={Math.round(avg)} size={14} />
              <span className="font-semibold">{avg.toFixed(1)}</span>
              <span className="text-muted-foreground">({reviews.length})</span>
            </div>
          )}
        </div>
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          <PenLine className="h-4 w-4" /> Write a Review
        </button>
      </div>

      <div className="space-y-3">
        {(reviews ?? []).length === 0 ? (
          <div className="rounded-xl bg-card p-8 text-center text-muted-foreground shadow-card">
            No reviews yet. Be the first to share your experience!
          </div>
        ) : (
          (reviews ?? []).map((r) => (
            <div key={r.id} className="rounded-xl bg-card p-4 shadow-card">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/15 text-accent font-bold text-sm">
                    {r.reviewer_name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-semibold text-sm">{r.reviewer_name}</div>
                    <Stars value={r.rating} size={12} />
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</span>
              </div>
              {r.comment && <p className="mt-2 text-sm text-foreground/85">{r.comment}</p>}
            </div>
          ))
        )}
      </div>

      {open && (
        <ReviewModal
          productId={productId}
          onClose={() => setOpen(false)}
          onSaved={() => {
            setOpen(false);
            qc.invalidateQueries({ queryKey: ["reviews", productId] });
            qc.invalidateQueries({ queryKey: ["card-rating", productId] });
          }}
        />
      )}
    </section>
  );
}

function ReviewModal({ productId, onClose, onSaved }: { productId: string; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !comment.trim()) { toast.error("Please add your name and comment"); return; }
    setBusy(true);
    const { error } = await supabase.from("reviews").insert({
      product_id: productId, reviewer_name: name.trim(), rating, comment: comment.trim(),
    });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Thanks for your review!");
    onSaved();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="w-full max-w-md bg-background rounded-2xl shadow-elevated p-6 space-y-4 animate-scale-in">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">Write a Review</h3>
          <button type="button" onClick={onClose} className="rounded-full p-1.5 hover:bg-secondary"><X className="h-4 w-4" /></button>
        </div>
        <div>
          <span className="text-xs font-semibold text-muted-foreground block mb-1">Rating</span>
          <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" onMouseEnter={() => setHover(n)} onClick={() => setRating(n)}>
                <Star className={`h-8 w-8 transition ${(hover || rating) >= n ? "fill-yellow-400 stroke-yellow-500" : "stroke-muted-foreground/40"}`} />
              </button>
            ))}
          </div>
        </div>
        <label className="block">
          <span className="text-xs font-semibold text-muted-foreground block mb-1">Your name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent" />
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-muted-foreground block mb-1">Comment</span>
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={4} maxLength={1000} className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent" />
        </label>
        <button disabled={busy} className="w-full rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60">
          {busy ? "Posting..." : "Post Review"}
        </button>
      </form>
    </div>
  );
}

function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <div className="flex">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} style={{ width: size, height: size }} className={n <= value ? "fill-yellow-400 stroke-yellow-500" : "stroke-muted-foreground/40"} />
      ))}
    </div>
  );
}
