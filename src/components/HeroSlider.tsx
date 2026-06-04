import { useEffect, useState } from "react";

interface Slide {
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  tint: string;
}

const slides: Slide[] = [
  {
    eyebrow: "New Season • Cash on Delivery",
    title: "Shop Smart. Live Better.",
    subtitle: "Thousands of products delivered to your door.",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1920&q=80",
    tint: "linear-gradient(90deg,rgba(15,23,42,0.85) 0%,rgba(15,23,42,0.45) 55%,rgba(15,23,42,0.15) 100%)",
  },
  {
    eyebrow: "Mega Deals • Up to 60% OFF",
    title: "Big Savings. Bigger Smiles.",
    subtitle: "Top-rated electronics, fashion, and home essentials.",
    image: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1920&q=80",
    tint: "linear-gradient(90deg,rgba(26,11,46,0.85) 0%,rgba(91,33,182,0.45) 55%,rgba(244,114,182,0.15) 100%)",
  },
  {
    eyebrow: "Free Delivery • Orders over Rs. 2000",
    title: "Trending Now. Curated For You.",
    subtitle: "Hand-picked styles and gadgets you'll love.",
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1920&q=80",
    tint: "linear-gradient(90deg,rgba(5,46,22,0.85) 0%,rgba(15,118,110,0.45) 55%,rgba(94,234,212,0.15) 100%)",
  },
  {
    eyebrow: "Fashion Edit • Best Sellers",
    title: "Style Without Limits.",
    subtitle: "From streetwear to statement pieces — all in one place.",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1920&q=80",
    tint: "linear-gradient(90deg,rgba(124,45,18,0.85) 0%,rgba(234,88,12,0.45) 55%,rgba(254,215,170,0.15) 100%)",
  },
];

export function HeroSlider() {
  const [i, setI] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setI((p) => (p + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="relative overflow-hidden">
      <div className="relative h-[340px] sm:h-[420px] lg:h-[520px]">
        {slides.map((s, idx) => (
          <div
            key={idx}
            className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
              idx === i ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            <img
              src={s.image}
              alt=""
              className={`absolute inset-0 h-full w-full object-cover transition-transform duration-[8000ms] ease-out ${
                idx === i ? "scale-110" : "scale-100"
              }`}
            />
            <div className="absolute inset-0" style={{ backgroundImage: s.tint }} />
            <div className="container mx-auto h-full px-4 relative flex items-center">
              <div
                className={`max-w-xl text-white space-y-4 transition-all duration-1000 ${
                  idx === i ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
                }`}
              >
                <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur border border-white/20 text-white">
                  {s.eyebrow}
                </span>
                <h1 className={`text-3xl sm:text-4xl lg:text-6xl font-bold leading-tight tracking-tight drop-shadow-lg ${idx === 2 ? "text-[#f5e6c8]" : "text-white"}`}>
                  {s.title}
                </h1>
                <p className="text-base sm:text-lg text-white/90 max-w-md drop-shadow">{s.subtitle}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setI(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className={`h-2 rounded-full transition-all ${idx === i ? "w-8 bg-accent" : "w-2 bg-white/50 hover:bg-white/80"}`}
          />
        ))}
      </div>
    </section>
  );
}
