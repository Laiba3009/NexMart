import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Truck, ShieldCheck, RotateCcw, Heart } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About NexMart — Modern Online Marketplace" },
      { name: "description", content: "Learn more about NexMart, your trusted online shopping destination with cash on delivery and 7-day easy returns." },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-12 max-w-4xl">
        <h1 className="text-4xl font-bold mb-4">About NexMart</h1>
        <p className="text-lg text-muted-foreground mb-8">
          NexMart is your modern online marketplace bringing fashion, electronics, home, and beauty to your doorstep — with the convenience of cash on delivery across the country.
        </p>

        <section className="rounded-2xl bg-card p-8 shadow-card mb-8">
          <h2 className="text-2xl font-bold mb-3">Our Mission</h2>
          <p className="text-muted-foreground leading-relaxed">
            We believe shopping should be simple, safe, and rewarding. NexMart curates quality products at honest prices and delivers them to your door — no hidden charges, no risky online payments. Pay only when you receive your order.
          </p>
        </section>

        <div className="grid sm:grid-cols-2 gap-4 mb-8">
          {[
            { Icon: Truck, title: "Nationwide Delivery", body: "Fast shipping to every city, with real-time order tracking." },
            { Icon: ShieldCheck, title: "Cash on Delivery", body: "Pay when your order arrives. Inspect before you pay." },
            { Icon: RotateCcw, title: "7-Day Returns", body: "Not happy? Return within 7 days, hassle-free." },
            { Icon: Heart, title: "Customer First", body: "Our friendly support team is always here to help." },
          ].map(({ Icon, title, body }) => (
            <div key={title} className="rounded-xl bg-card p-5 shadow-card">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/15 text-accent mb-3">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-semibold mb-1">{title}</h3>
              <p className="text-sm text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>

        <section className="rounded-2xl bg-card p-8 shadow-card">
          <h2 className="text-2xl font-bold mb-3">Contact</h2>
          <p className="text-muted-foreground">
            Have a question? Reach out anytime — we typically respond within 24 hours.
          </p>
          <p className="mt-2 text-sm">
            <strong>Email:</strong> support@nexmart.com<br />
            <strong>Hours:</strong> 24/7 Customer Support
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
