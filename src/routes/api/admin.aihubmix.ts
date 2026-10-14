import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const MGMT = "https://aihubmix.com/api";

async function requireAdmin(request: Request) {
  const token = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin.auth.getUser(token);
  if (!data.user) return null;
  const { data: role } = await supabaseAdmin.from("user_roles").select("id").eq("user_id", data.user.id).eq("role", "admin").maybeSingle();
  return role ? { db: supabaseAdmin, userId: data.user.id } : null;
}

function accessKey() {
  return process.env["AIHUBMIX_ACCESS_KEY"];
}

async function mgmt(path: string, init?: RequestInit) {
  const key = accessKey();
  if (!key) return { ok: false, status: 412, body: { message: "AI Hub Mix access key is not set" } };
  const res = await fetch(`${MGMT}${path}`, {
    ...init,
    headers: { Authorization: key, "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  const text = await res.text();
  let body: unknown = text;
  try { body = JSON.parse(text); } catch { /* keep text */ }
  return { ok: res.ok, status: res.status, body };
}

const num = (v: unknown) => (typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" && !isNaN(Number(v)) ? Number(v) : undefined);

type ImportedModel = { id: string; name?: string | undefined; description?: string | undefined; context?: number | undefined; maxOut?: number | undefined; inCost?: number | undefined; outCost?: number | undefined; tags: string[]; maker?: string | undefined };

function normalizeModels(body: unknown): ImportedModel[] {
  const b = body as Record<string, unknown>;
  const arr = (Array.isArray(body) ? body : Array.isArray(b?.["data"]) ? b["data"] : Array.isArray((b?.["data"] as Record<string, unknown>)?.["models"]) ? (b["data"] as Record<string, unknown>)["models"] : []) as unknown[];
  return arr.flatMap((x): ImportedModel[] => {
    if (typeof x === "string") return [{ id: x, tags: [] }];
    if (!x || typeof x !== "object") return [];
    const o = x as Record<string, unknown>;
    const id = String(o["model"] ?? o["id"] ?? o["model_id"] ?? o["name"] ?? "");
    if (!id) return [];
    const pricing = (o["pricing"] ?? {}) as Record<string, unknown>;
    const feats = [o["types"], o["features"], o["tags"], o["capabilities"]].flatMap((v) => (Array.isArray(v) ? v.map(String) : typeof v === "string" ? v.split(/[,\s]+/) : []));
    const tags = new Set<string>();
    const blob = `${id} ${feats.join(" ")}`.toLowerCase();
    if (/vision|image|vl\b|multimodal/.test(blob)) tags.add("vision");
    if (/reason|thinking|\bo1\b|\bo3\b|\bo4\b|r1/.test(blob)) tags.add("reasoning");
    if (/code|coder|codex|devstral/.test(blob)) tags.add("coding");
    if (/mini|flash|lite|haiku|nano|turbo/.test(blob)) tags.add("fast");
    const context = num(o["context_length"] ?? o["context_window"] ?? o["max_context"] ?? o["context"]);
    if (context && context >= 200_000) tags.add("long-context");
    return [{
      id,
      name: typeof o["display_name"] === "string" ? o["display_name"] : typeof o["name"] === "string" && o["name"] !== id ? (o["name"] as string) : undefined,
      description: typeof o["desc"] === "string" ? o["desc"] : typeof o["description"] === "string" ? o["description"] : undefined,
      context,
      maxOut: num(o["max_output"] ?? o["max_output_tokens"] ?? o["max_tokens"]),
      inCost: num(pricing["input"] ?? pricing["prompt"] ?? o["input_price"] ?? o["prompt_price"]),
      outCost: num(pricing["output"] ?? pricing["completion"] ?? o["output_price"] ?? o["completion_price"]),
      tags: [...tags],
      maker: typeof o["developer"] === "string" ? o["developer"] : typeof o["owned_by"] === "string" ? (o["owned_by"] as string) : undefined,
    }];
  });
}

const createTokenSchema = z.object({
  name: z.string().trim().min(1).max(60),
  remain_quota: z.number().int().min(0).max(1e12).optional(),
  unlimited_quota: z.boolean().optional(),
});

export const Route = createFileRoute("/api/admin/aihubmix")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const admin = await requireAdmin(request);
        if (!admin) return Response.json({ error: "Forbidden" }, { status: 403 });
        const action = new URL(request.url).searchParams.get("action");
        if (action === "status") return Response.json({ configured: !!accessKey() });
        const path = action === "self" ? "/user/self" : action === "models" ? "/user/available_models" : action === "tokens" ? "/token/?p=0&size=100" : null;
        if (!path) return Response.json({ error: "Unknown action" }, { status: 400 });
        const r = await mgmt(path);
        return Response.json(r.body, { status: r.ok ? 200 : r.status });
      },
      POST: async ({ request }) => {
        const admin = await requireAdmin(request);
        if (!admin) return Response.json({ error: "Forbidden" }, { status: 403 });
        const action = new URL(request.url).searchParams.get("action");

        if (action === "create-token") {
          const parsed = createTokenSchema.safeParse(await request.json().catch(() => null));
          if (!parsed.success) return Response.json({ error: "Invalid token request" }, { status: 400 });
          const r = await mgmt("/token/", {
            method: "POST",
            body: JSON.stringify({ expired_time: -1, unlimited_quota: true, remain_quota: 0, ...parsed.data }),
          });
          return Response.json(r.body, { status: r.ok ? 200 : r.status });
        }

        if (action === "sync-models") {
          const r = await mgmt("/user/available_models");
          if (!r.ok) return Response.json(r.body, { status: r.status });
          const models = normalizeModels(r.body);
          const { data: existing } = await admin.db.from("model_routes").select("alias");
          const have = new Set((existing ?? []).map((e) => e.alias));
          const fresh = models.filter((m) => !have.has(m.id));
          if (fresh.length) {
            const { error } = await admin.db.from("model_routes").insert(
              fresh.map((m, i) => ({
                user_id: admin.userId,
                alias: m.id,
                upstream_model: m.id,
                display_name: m.name ?? null,
                description: m.description ?? null,
                provider_label: m.maker ?? null,
                context_window: m.context ?? null,
                max_output_tokens: m.maxOut ?? null,
                tags: m.tags,
                cost_input_per_m: m.inCost ?? 0,
                cost_output_per_m: m.outCost ?? 0,
                // Only list publicly once pricing is known, so nothing shows as free by accident.
                is_public: m.inCost != null && m.outCost != null,
                sort_order: 1000 + i,
              })),
            );
            if (error) return Response.json({ error: error.message }, { status: 500 });
          }
          return Response.json({ found: models.length, imported: fresh.length, skipped: models.length - fresh.length });
        }

        return Response.json({ error: "Unknown action" }, { status: 400 });
      },
    },
  },
});
