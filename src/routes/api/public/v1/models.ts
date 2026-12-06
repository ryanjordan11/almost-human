import { createFileRoute } from "@tanstack/react-router";
import { corsPreflight, handleModels } from "@/lib/gateway.server";

export const Route = createFileRoute("/api/public/v1/models")({
  server: {
    handlers: { GET: ({ request }) => handleModels(request), OPTIONS: () => corsPreflight() },
  },
});
