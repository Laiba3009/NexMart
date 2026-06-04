import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t bg-slate-900 text-white mt-16">
      <div className="container mx-auto px-4 py-12 grid gap-8 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <Logo />
          </div>
          <p className="mt-3 text-sm text-primary-foreground/70 max-w-md">
            NexMart — your modern online marketplace. Cash on delivery, all across the country.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-semibold mb-3">Shop</h4>
          <ul className="space-y-2 text-sm text-primary-foreground/70">
            <li><Link to="/products" className="hover:text-accent">All Products</Link></li>
            <li><Link to="/cart" className="hover:text-accent">Cart</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold mb-3">Company</h4>
          <ul className="space-y-2 text-sm text-primary-foreground/70">
            <li><Link to="/about" className="hover:text-accent">About Us</Link></li>
            <li><Link to="/terms" className="hover:text-accent">Terms & Conditions</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container mx-auto px-4 py-4 text-xs text-primary-foreground/60 flex flex-col sm:flex-row gap-2 justify-between">
          <span>© {new Date().getFullYear()} NexMart. All rights reserved.</span>
          <span>Cash on Delivery • Secure Checkout</span>
        </div>
      </div>
    </footer>
  );
}
