import { createFileRoute } from "@tanstack/react-router";
import { getStripe, stripeWebhookSecret } from "@/lib/stripe.server";

export const Route = createFileRoute("/api/billing/webhook" as never)({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const signature = request.headers.get("stripe-signature");
        if (!signature) return Response.json({ error: "Missing Stripe signature" }, { status: 400 });
        let event;
        try {
          event = getStripe().webhooks.constructEvent(await request.text(), signature, stripeWebhookSecret());
        } catch (error) {
          console.error("Stripe webhook verification failed", error);
          return Response.json({ error: "Invalid webhook signature" }, { status: 400 });
        }

        if (event.type !== "checkout.session.completed") return Response.json({ received: true });
        const session = event.data.object;
        if (session.payment_status !== "paid" || session.currency !== "usd" || !session.amount_total) return Response.json({ received: true });
        const userId = session.metadata?.["user_id"] ?? session.client_reference_id;
        if (!userId) return Response.json({ error: "Missing customer reference" }, { status: 400 });

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { error } = await supabaseAdmin.rpc("credit_account_topup", {
          _user_id: userId,
          _amount_usd: session.amount_total / 100,
          _stripe_ref: session.payment_intent ? String(session.payment_intent) : session.id,
          _note: `Stripe payment ${session.id}`,
        });
        if (error) {
          console.error("Stripe wallet credit failed", error);
          return Response.json({ error: "Credit processing failed" }, { status: 500 });
        }
        return Response.json({ received: true });
      },
    },
  },
});
