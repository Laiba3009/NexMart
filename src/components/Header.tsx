import { Link } from "@tanstack/react-router";
import { ShoppingCart, Search, User as UserIcon, Menu, X } from "lucide-react";
import { useState } from "react";
import { Logo } from "./Logo";
import { useCart } from "@/lib/cart-store";
import { useAuth } from "@/lib/use-auth";

export function Header() {
  const items = useCart((s) => s.items);
  const count = items.reduce((n, i) => n + i.quantity, 0);
  const { user, isAdmin } = useAuth();
  const [open, setOpen] = useState(false);

  // If user is admin, account icon goes straight to /admin; otherwise to /login (or home if already logged in)
  const accountHref = isAdmin ? "/admin" : user ? "/" : "/login";

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="container mx-auto flex h-16 items-center gap-4 px-4">
        <Logo />
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium ml-6">
          <Link to="/" className="text-foreground/80 hover:text-accent transition" activeOptions={{ exact: true }} activeProps={{ className: "text-accent" }}>Home</Link>
          <Link to="/products" className="text-foreground/80 hover:text-accent transition" activeProps={{ className: "text-accent" }}>Shop</Link>
          <Link to="/about" className="text-foreground/80 hover:text-accent transition" activeProps={{ className: "text-accent" }}>About</Link>
          <Link to="/terms" className="text-foreground/80 hover:text-accent transition" activeProps={{ className: "text-accent" }}>Terms</Link>
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <Link to="/products" className="hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground/80 hover:bg-secondary" aria-label="Search">
            <Search className="h-5 w-5" />
          </Link>
          <Link to={accountHref} className="inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground/80 hover:bg-secondary" aria-label="Account">
            <UserIcon className="h-5 w-5" />
          </Link>
          <Link to="/cart" className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground/80 hover:bg-secondary" aria-label="Cart">
            <ShoppingCart className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white text-xs font-bold">
                {count}
              </span>
            )}
          </Link>
          <button className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-secondary" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="md:hidden border-t bg-background">
          <nav className="container mx-auto flex flex-col gap-1 px-4 py-3 text-sm font-medium">
            <Link to="/" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 hover:bg-secondary">Home</Link>
            <Link to="/products" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 hover:bg-secondary">Shop</Link>
            <Link to="/about" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 hover:bg-secondary">About</Link>
            <Link to="/terms" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 hover:bg-secondary">Terms</Link>
            {isAdmin && <Link to="/admin" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 hover:bg-secondary">Admin</Link>}
            {!user && <Link to="/login" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 hover:bg-secondary">Login</Link>}
          </nav>
        </div>
      )}
    </header>
  );
}
