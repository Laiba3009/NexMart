import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms & Conditions — NexMart" },
      { name: "description", content: "Read NexMart's terms and conditions, return policy, and order policies." },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-12 max-w-3xl">
        <h1 className="text-4xl font-bold mb-2">Terms & Conditions</h1>
        <p className="text-sm text-muted-foreground mb-8">Last updated: {new Date().toLocaleDateString()}</p>

        <div className="prose prose-sm max-w-none space-y-6 text-foreground/90">
          <Section title="1. Orders & Payment">
            <p>All orders on NexMart are placed on a Cash on Delivery (COD) basis. By placing an order, you confirm your intent to purchase the items and pay the listed amount when delivered.</p>
          </Section>
          <Section title="2. Delivery">
            <p>We deliver across the country. Estimated delivery time is 3–7 working days depending on your city. Free delivery is offered on orders above Rs. 2,000.</p>
          </Section>
          <Section title="3. Returns & Refunds">
            <p>Items can be returned within 7 days of delivery, provided they are unused and in their original packaging. Refunds are issued as store credit or bank transfer within 5 working days of receiving the returned item.</p>
          </Section>
          <Section title="4. Product Information">
            <p>We make every effort to display accurate product information, including images, sizes, and colors. However, actual product appearance may vary slightly due to monitor settings.</p>
          </Section>
          <Section title="5. Pricing & Availability">
            <p>All prices are listed in Pakistani Rupees (PKR). Prices and product availability are subject to change without notice.</p>
          </Section>
          <Section title="6. Order Cancellation">
            <p>You may cancel your order before it is dispatched by contacting our support team. Once an order is dispatched, it cannot be cancelled.</p>
          </Section>
          <Section title="7. Privacy">
            <p>We collect only the information needed to process your order (name, address, phone). We never share your data with third parties for marketing.</p>
          </Section>
          <Section title="8. Contact">
            <p>For any questions about these terms, email us at <strong>support@nexmart.com</strong>.</p>
          </Section>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-lg font-bold mb-2">{title}</h2>
      <div className="text-muted-foreground leading-relaxed">{children}</div>
    </section>
  );
}
