import { createFileRoute } from "@tanstack/react-router";
import { dollarsToCents, getStripe } from "@/lib/stripe.server";
import { SITE_URL } from "@/lib/origin";

export const Route = createFileRoute("/api/billing/checkout" as never)({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
        if (!token) return Response.json({ error: "Sign in to purchase credits" }, { status: 401 });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.auth.getUser(token);
        if (error || !data.user) return Response.json({ error: "Session expired" }, { status: 401 });
        const body = await request.json().catch(() => null) as { amount?: unknown } | null;
        const cents = dollarsToCents(body?.amount);
        if (cents == null) return Response.json({ error: "Amount must be between $1.00 and $5,000.00 USD" }, { status: 400 });

        const session = await getStripe().checkout.sessions.create({
          mode: "payment",
          currency: "usd",
          line_items: [{ price_data: { currency: "usd", product_data: { name: "000 Labs credits" }, unit_amount: cents }, quantity: 1 }],
          client_reference_id: data.user.id,
          metadata: { user_id: data.user.id, purpose: "wallet_topup" },
          success_url: `${SITE_URL}/credits?checkout=success`,
          cancel_url: `${SITE_URL}/credits?checkout=cancel`,
        });
        return Response.json({ url: session.url });
      },
    },
  },
});
