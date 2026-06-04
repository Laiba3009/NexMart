import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/Logo";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({ component: LoginPage });

const ADMIN_EMAIL = "laibajaweed786@gmail.com";
const ADMIN_PASSWORD = "sarwari786";

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"login" | "signup">("login");

  // Bootstrap admin account on mount (idempotent)
  useEffect(() => {
    fetch("/api/public/bootstrap-admin", { method: "POST" }).catch(() => {});
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        toast.success("Account created. You can now log in.");
        setMode("login");
        return;
      }
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        // If admin credentials and account doesn't exist yet, attempt bootstrap + retry
        if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
          await fetch("/api/public/bootstrap-admin", { method: "POST" });
          const retry = await supabase.auth.signInWithPassword({ email, password });
          if (retry.error) throw retry.error;
        } else {
          throw error;
        }
      }
      // Check admin role
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const { data: role } = await supabase
          .from("user_roles").select("role").eq("user_id", session.user.id).eq("role", "admin").maybeSingle();
        toast.success("Logged in");
        // Hard navigate so admin layout reads fresh session/role from supabase
        window.location.href = role ? "/admin" : "/";
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Login failed";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-card p-8 shadow-elevated">
        <div className="flex justify-center mb-6"><Logo /></div>
        <h1 className="text-2xl font-bold text-center">{mode === "login" ? "Welcome back" : "Create account"}</h1>
        <p className="text-center text-sm text-muted-foreground mt-1">
          {mode === "login" ? "Sign in to manage your store" : "Sign up to get started"}
        </p>
        <form onSubmit={onSubmit} className="space-y-3 mt-6">
          <label className="block">
            <span className="text-xs font-medium text-muted-foreground">Email</span>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-accent" />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-muted-foreground">Password</span>
            <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-accent" />
          </label>
          <button disabled={loading} className="w-full rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60">
            {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Sign Up"}
          </button>
        </form>
        <button onClick={() => setMode(mode === "login" ? "signup" : "login")} className="mt-4 w-full text-center text-xs text-muted-foreground hover:text-accent">
          {mode === "login" ? "Need an account? Sign up" : "Already have an account? Sign in"}
        </button>
        <Link to="/" className="mt-3 block text-center text-xs text-muted-foreground hover:text-accent">← Back to store</Link>
      </div>
    </div>
  );
}
