import { createFileRoute } from "@tanstack/react-router";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const ADMIN_EMAIL = "laibajaweed786@gmail.com";
const ADMIN_PASSWORD = "sarwari786";

export const Route = createFileRoute("/api/public/bootstrap-admin")({
  server: {
    handlers: {
      POST: async () => {
        try {
          // Find or create the admin user
          const { data: list } = await supabaseAdmin.auth.admin.listUsers();
          let user = list?.users.find((u) => u.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase());

          if (!user) {
            const { data: created, error: createErr } = await supabaseAdmin.auth.admin.createUser({
              email: ADMIN_EMAIL,
              password: ADMIN_PASSWORD,
              email_confirm: true,
            });
            if (createErr) throw createErr;
            user = created.user!;
          }

          // Ensure admin role
          const { data: existing } = await supabaseAdmin
            .from("user_roles")
            .select("id")
            .eq("user_id", user.id)
            .eq("role", "admin")
            .maybeSingle();

          if (!existing) {
            await supabaseAdmin.from("user_roles").insert({ user_id: user.id, role: "admin" });
          }

          return Response.json({ ok: true });
        } catch (e) {
          console.error("bootstrap-admin error:", e);
          return Response.json({ ok: false, error: e instanceof Error ? e.message : "unknown" }, { status: 500 });
        }
      },
    },
  },
});
