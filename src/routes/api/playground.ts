import { createFileRoute } from "@tanstack/react-router";
import { runChat } from "@/lib/gateway.server";

// In-browser Playground: authenticated with the signed-in user's session token, billed to their wallet.
export const Route = createFileRoute("/api/playground")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
        if (!token)
          return Response.json(
            { error: { message: "Sign in to use the Playground" } },
            { status: 401 },
          );
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.auth.getUser(token);
        if (error || !data.user)
          return Response.json({ error: { message: "Session expired" } }, { status: 401 });
        let body: Record<string, unknown>;
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: { message: "Invalid JSON" } }, { status: 400 });
        }
        const msgs = body["messages"];
        if (!Array.isArray(msgs) || msgs.length > 100)
          return Response.json({ error: { message: "Invalid messages" } }, { status: 400 });
        return runChat({ userId: data.user.id, keyId: null, rpm: null }, body);
      },
    },
  },
});
