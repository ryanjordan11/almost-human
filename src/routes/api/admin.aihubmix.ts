import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import {
  AIHUBMIX_DEVELOPERS_URL,
  AIHUBMIX_MODELS_URL,
  mapAihubmixModel,
  type AihubmixModel,
} from "@/lib/aihubmix-catalog";

const MGMT = "https://aihubmix.com/api";

async function requireAdmin(request: Request) {
  const token = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin.auth.getUser(token);
  if (!data.user) return null;
  const { data: role } = await supabaseAdmin
    .from("user_roles")
    .select("id")
    .eq("user_id", data.user.id)
    .eq("role", "admin")
    .maybeSingle();
  return role ? { db: supabaseAdmin, userId: data.user.id } : null;
}

function accessKey() {
  return process.env["AIHUBMIX_ACCESS_KEY"];
}

async function mgmt(path: string, init?: RequestInit) {
  const key = accessKey();
  if (!key)
    return { ok: false, status: 412, body: { message: "AI Hub Mix access key is not set" } };
  const res = await fetch(`${MGMT}${path}`, {
    ...init,
    headers: { Authorization: key, "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  const text = await res.text();
  let body: unknown = text;
  try {
    body = JSON.parse(text);
  } catch {
    /* keep text */
  }
  return { ok: res.ok, status: res.status, body };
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
        const path =
          action === "self"
            ? "/user/self"
            : action === "models"
              ? "/user/available_models"
              : action === "tokens"
                ? "/token/?p=0&size=100"
                : null;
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
          if (!parsed.success)
            return Response.json({ error: "Invalid token request" }, { status: 400 });
          const r = await mgmt("/token/", {
            method: "POST",
            body: JSON.stringify({
              expired_time: -1,
              unlimited_quota: true,
              remain_quota: 0,
              ...parsed.data,
            }),
          });
          return Response.json(r.body, { status: r.ok ? 200 : r.status });
        }

        if (action === "sync-models") {
          // Public AI Hub Mix directory: full model list with per-million pricing, context and types.
          const [mr, dr] = await Promise.all([
            fetch(AIHUBMIX_MODELS_URL),
            fetch(AIHUBMIX_DEVELOPERS_URL),
          ]);
          if (!mr.ok)
            return Response.json(
              { error: `AI Hub Mix model list failed (${mr.status})` },
              { status: 502 },
            );
          const list = ((await mr.json()) as { data?: AihubmixModel[] }).data ?? [];
          const devRows = dr.ok
            ? (((await dr.json()) as { data?: { developer_id: number; developer: string }[] })
                .data ?? [])
            : [];
          const developers: Record<string, string> = {};
          devRows.forEach((d) => {
            developers[String(d.developer_id)] = d.developer;
          });

          const { data: existing } = await admin.db
            .from("model_routes")
            .select("alias,upstream_model");
          const aliasByUpstream = new Map(
            (existing ?? []).map((e) => [e.upstream_model.toLowerCase(), e.alias]),
          );
          const have = new Set((existing ?? []).map((e) => e.alias));
          const seen = new Set<string>();
          const rows = list
            .filter((m) => m?.model_id)
            .map((m, i) => {
              const r = mapAihubmixModel(m, developers);
              // Keep curated aliases for models we already list under a different name.
              const alias = aliasByUpstream.get(r.upstream_model.toLowerCase()) ?? r.alias;
              return {
                ...r,
                alias,
                user_id: admin.userId,
                is_public: true,
                is_active: true,
                sort_order: 1000 + i,
              };
            })
            .filter((r) => (seen.has(r.alias) ? false : (seen.add(r.alias), true)));

          let imported = 0;
          for (let i = 0; i < rows.length; i += 200) {
            const chunk = rows.slice(i, i + 200);
            // Never touch margin, featured flags or curated sort order on existing rows.
            const fresh = chunk.filter((r) => !have.has(r.alias));
            const known = chunk
              .filter((r) => have.has(r.alias))
              .map(({ sort_order: _s, user_id: _u, is_public: _p, ...r }) => r);
            if (fresh.length) {
              const { error } = await admin.db.from("model_routes").insert(fresh);
              if (error) return Response.json({ error: error.message }, { status: 500 });
              imported += fresh.length;
            }
            for (const r of known) {
              const { alias, ...rest } = r;
              // Only overwrite fields AI Hub Mix actually reports; keep curated values otherwise.
              const patch = Object.fromEntries(
                Object.entries(rest).filter(
                  ([, v]) => v != null && !(Array.isArray(v) && v.length === 0),
                ),
              ) as Partial<typeof rest>;
              const { error } = await admin.db
                .from("model_routes")
                .update(patch)
                .eq("alias", alias);
              if (error) return Response.json({ error: error.message }, { status: 500 });
            }
          }
          return Response.json({ found: list.length, imported, updated: rows.length - imported });
        }

        return Response.json({ error: "Unknown action" }, { status: 400 });
      },
    },
  },
});
