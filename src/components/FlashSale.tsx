import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ProductCard } from "./ProductCard";
import { HScroll } from "./HScroll";
import { Flame } from "lucide-react";

function useCountdown(targetMs: number) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const diff = Math.max(0, targetMs - now);
  const h = Math.floor(diff / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  const s = Math.floor((diff % 60_000) / 1000);
  return { h, m, s };
}

export function FlashSale() {
  // Rolling 24h sale window: end of today UTC
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);
  const { h, m, s } = useCountdown(endOfDay.getTime());

  const { data } = useQuery({
    queryKey: ["flash-sale"],
    queryFn: async () => {
      const { data } = await supabase
        .from("products")
        .select("id,slug,name,base_price,compare_price,images")
        .not("compare_price", "is", null)
        .order("created_at", { ascending: false })
        .limit(12);
      return (data ?? []).filter((p) => Number(p.compare_price) > Number(p.base_price));
    },
  });

  if (!data || data.length === 0) return null;

  return (
    <section className="container mx-auto px-4 py-10">
      <div className="rounded-2xl overflow-hidden shadow-elevated relative" style={{ backgroundImage: "linear-gradient(135deg,#fb923c 0%,#fdba74 55%,#fde68a 100%)" }}>
        <div className="absolute -top-10 -right-10 h-48 w-48 bg-white/20 rounded-full blur-3xl" />
        <div className="relative p-5 lg:p-7">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20 backdrop-blur">
                <Flame className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl lg:text-3xl font-bold">Flash Sale</h2>
                <p className="text-white/80 text-sm">Limited-time deals — grab them fast</p>
              </div>
            </div>
            <div className="flex items-center gap-2 font-mono">
              {[
                { v: h, l: "HRS" },
                { v: m, l: "MIN" },
                { v: s, l: "SEC" },
              ].map((t, idx) => (
                <div key={idx} className="text-center">
                  <div className="rounded-lg bg-black/40 backdrop-blur px-3 py-1.5 text-xl font-bold tabular-nums min-w-[3rem]">
                    {String(t.v).padStart(2, "0")}
                  </div>
                  <div className="text-[10px] mt-0.5 tracking-wider">{t.l}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-background/95 p-3">
            <HScroll>
              {data.map((p) => (
                <div key={p.id} className="shrink-0 snap-start w-44 sm:w-52 md:w-60">
                  <ProductCard p={p} />
                </div>
              ))}
            </HScroll>
            <div className="text-right mt-2">
              <Link to="/products" className="text-xs font-semibold text-accent hover:underline">See all deals →</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
