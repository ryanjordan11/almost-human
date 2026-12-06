import { createFileRoute } from "@tanstack/react-router";
import { corsPreflight, handleChat } from "@/lib/gateway.server";

export const Route = createFileRoute("/api/public/v1/chat/completions")({
  server: {
    handlers: { POST: ({ request }) => handleChat(request), OPTIONS: () => corsPreflight() },
  },
});
