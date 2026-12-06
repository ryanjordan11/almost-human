// OpenAI-compatible gateway core. Server-only.
import { canSpend, customerCharge, upstreamCost, withinKeyLimit } from "./billing";
import { ipAllowed, isExpired, modelAllowed } from "./key-rules";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, content-type",
};

export function corsPreflight() {
  return new Response(null, { status: 204, headers: CORS });
}

function err(status: number, message: string, type = "invalid_request_error") {
  return Response.json({ error: { message, type } }, { status, headers: CORS });
}

export async function sha256Hex(input: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function getAdmin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}
type Admin = Awaited<ReturnType<typeof getAdmin>>;

export type Caller = {
  userId: string;
  keyId: string | null;
  rpm: number | null;
  limitUsd?: number | null;
  allowedModels?: string[] | null;
};

async function authenticate(
  request: Request,
  db: Admin,
): Promise<{ caller: Caller } | { error: Response }> {
  const token = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!token) return { error: err(401, "Missing API key", "authentication_error") };
  const { data: key } = await db
    .from("client_keys")
    .select(
      "id,user_id,rate_limit_rpm,is_active,credit_limit_usd,expires_at,allowed_models,allowed_ips",
    )
    .eq("key_hash", await sha256Hex(token))
    .maybeSingle();
  if (!key || !key.is_active) return { error: err(401, "Invalid API key", "authentication_error") };
  if (isExpired(key.expires_at))
    return { error: err(401, "This API key has expired", "authentication_error") };
  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    null;
  if (!ipAllowed(ip, key.allowed_ips))
    return {
      error: err(
        403,
        "Requests from this IP address are not allowed for this key",
        "permission_error",
      ),
    };
  return {
    caller: {
      userId: key.user_id,
      keyId: key.id,
      rpm: key.rate_limit_rpm,
      limitUsd: key.credit_limit_usd,
      allowedModels: key.allowed_models,
    },
  };
}

export async function handleModels(request: Request) {
  const db = await getAdmin();
  const a = await authenticate(request, db);
  if ("error" in a) return a.error;
  const [{ data: models }, { data: agents }] = await Promise.all([
    db.rpc("list_public_models"),
    db.from("agents").select("slug,created_at").eq("is_active", true),
  ]);
  const now = Math.floor(Date.now() / 1000);
  return Response.json(
    {
      object: "list",
      data: [
        ...(models ?? []).map((m) => ({
          id: m.id,
          object: "model",
          created: now,
          owned_by: m.provider_label ?? "almost-human",
          context_length: m.context_window,
          pricing: { prompt_per_m: m.input_price_per_m, completion_per_m: m.output_price_per_m },
        })),
        ...(agents ?? []).flatMap((g) => {
          const created = Math.floor(new Date(g.created_at).getTime() / 1000);
          return [
            { id: g.slug, object: "model", created, owned_by: "almost-human-agent" },
            { id: `agent:${g.slug}`, object: "model", created, owned_by: "almost-human-agent" },
          ];
        }),
      ],
    },
    { headers: CORS },
  );
}

export async function handleChat(request: Request) {
  const db = await getAdmin();
  const a = await authenticate(request, db);
  if ("error" in a) return a.error;
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return err(400, "Invalid JSON body");
  }
  return runChat(a.caller, body);
}

/** Shared by the public API and the in-browser Playground. */
export async function runChat(caller: Caller, body: Record<string, unknown>): Promise<Response> {
  const started = Date.now();
  const db = await getAdmin();

  if (caller.keyId && caller.rpm) {
    const { count } = await db
      .from("request_logs")
      .select("id", { count: "exact", head: true })
      .eq("client_key_id", caller.keyId)
      .gte("created_at", new Date(Date.now() - 60_000).toISOString());
    if ((count ?? 0) >= caller.rpm) {
      return err(429, `Rate limit exceeded (${caller.rpm} requests/min)`, "rate_limit_error");
    }
  }

  if (caller.keyId && caller.limitUsd != null) {
    const { data: spentRows } = await db
      .from("request_logs")
      .select("cost_usd")
      .eq("client_key_id", caller.keyId)
      .gt("cost_usd", 0)
      .limit(100000);
    const spent = (spentRows ?? []).reduce((a, r) => a + Number(r.cost_usd), 0);
    if (!withinKeyLimit(spent, caller.limitUsd)) {
      return err(
        402,
        "This API key has reached its credit limit. Raise the limit in your dashboard.",
        "insufficient_quota",
      );
    }
  }

  const [{ data: account }, { data: adminRole }] = await Promise.all([
    db.from("customer_accounts").select("balance_usd").eq("user_id", caller.userId).maybeSingle(),
    db
      .from("user_roles")
      .select("id")
      .eq("user_id", caller.userId)
      .eq("role", "admin")
      .maybeSingle(),
  ]);
  const isAdmin = !!adminRole;
  if (!canSpend(Number(account?.balance_usd ?? 0), isAdmin)) {
    return err(
      402,
      "Insufficient balance. Add credits in your dashboard to continue.",
      "insufficient_quota",
    );
  }

  const requested = typeof body["model"] === "string" ? body["model"] : "";
  if (!requested) return err(400, "model is required");
  if (!Array.isArray(body["messages"])) return err(400, "messages must be an array");
  if (!modelAllowed(requested, caller.allowedModels)) {
    return err(403, `This API key is not allowed to use ${requested}`, "permission_error");
  }
  let messages = body["messages"] as Array<Record<string, unknown>>;
  let modelName = requested;

  const applyAgent = (agent: {
    system_prompt: string | null;
    temperature: number | null;
    model: string;
  }) => {
    if (agent.system_prompt)
      messages = [{ role: "system", content: agent.system_prompt }, ...messages];
    if (agent.temperature != null && body["temperature"] == null)
      body["temperature"] = Number(agent.temperature);
    modelName = agent.model;
  };

  if (requested.startsWith("agent:")) {
    const { data: agent } = await db
      .from("agents")
      .select("*")
      .eq("slug", requested.slice(6))
      .eq("is_active", true)
      .maybeSingle();
    if (!agent) return err(404, `Agent ${requested} not found`);
    applyAgent(agent);
  }

  let { data: route } = await db
    .from("model_routes")
    .select("upstream_model,provider_id,cost_input_per_m,cost_output_per_m,margin_pct")
    .eq("alias", modelName)
    .eq("is_active", true)
    .maybeSingle();

  // Bare agent slug (no "agent:" prefix): fall back to an agent when no model alias matches.
  if (!route && !requested.startsWith("agent:")) {
    const { data: agent } = await db
      .from("agents")
      .select("*")
      .eq("slug", requested)
      .eq("is_active", true)
      .maybeSingle();
    if (agent) {
      applyAgent(agent);
      const r = await db
        .from("model_routes")
        .select("upstream_model,provider_id,cost_input_per_m,cost_output_per_m,margin_pct")
        .eq("alias", modelName)
        .eq("is_active", true)
        .maybeSingle();
      route = r.data;
    }
  }
  if (!route && !isAdmin)
    return err(404, `Model ${modelName} is not available`, "invalid_request_error");
  const upstreamModel = route?.upstream_model ?? modelName;
  const pricing = route ?? { cost_input_per_m: 0, cost_output_per_m: 0, margin_pct: 0 };

  let providerQ = db.from("upstream_providers").select("*").eq("is_active", true);
  providerQ = route?.provider_id
    ? providerQ.eq("id", route.provider_id)
    : providerQ.order("is_default", { ascending: false }).order("created_at");
  const { data: providers } = await providerQ.limit(1);
  const provider = providers?.[0];
  if (!provider) return err(503, "No upstream provider available", "api_error");

  const stream = body["stream"] === true;
  const payload: Record<string, unknown> = { ...body, model: upstreamModel, messages };
  if (stream) payload["stream_options"] = { include_usage: true };

  const log = async (
    status: number,
    usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number },
    error?: string,
  ) => {
    const charge = status === 200 && !isAdmin ? customerCharge(usage, pricing) : 0;
    const { data: row } = await db
      .from("request_logs")
      .insert({
        user_id: caller.userId,
        client_key_id: caller.keyId,
        requested_model: requested,
        upstream_model: upstreamModel,
        provider_id: provider.id,
        status,
        latency_ms: Date.now() - started,
        prompt_tokens: usage?.prompt_tokens ?? 0,
        completion_tokens: usage?.completion_tokens ?? 0,
        total_tokens: usage?.total_tokens ?? 0,
        stream,
        error: error?.slice(0, 2000) ?? null,
        cost_usd: charge,
        upstream_cost_usd: status === 200 ? upstreamCost(usage, pricing) : 0,
      })
      .select("id")
      .single();
    if (charge > 0) {
      await db.rpc("charge_account", {
        _user_id: caller.userId,
        _amount: charge,
        _log_id: row?.id as string,
      });
    }
    if (caller.keyId) {
      await db
        .from("client_keys")
        .update({ last_used_at: new Date().toISOString() })
        .eq("id", caller.keyId);
    }
  };

  let upstream: Response;
  try {
    upstream = await fetch(`${provider.base_url.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${provider.api_key}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch (e) {
    await log(502, undefined, String(e));
    return err(502, "Upstream unreachable", "api_error");
  }

  if (!upstream.ok) {
    const text = await upstream.text();
    await log(upstream.status, undefined, text);
    return new Response(text, {
      status: upstream.status,
      headers: {
        ...CORS,
        "Content-Type": upstream.headers.get("content-type") ?? "application/json",
      },
    });
  }

  if (!stream || !upstream.body) {
    const json = await upstream.json();
    await log(200, json?.usage);
    if (json && typeof json === "object") json.model = requested;
    return Response.json(json, { headers: CORS });
  }

  const decoder = new TextDecoder();
  let buffer = "";
  let usage: Record<string, number> | undefined;
  const transform = new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      controller.enqueue(chunk);
      buffer += decoder.decode(chunk, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        const d = line.replace(/^data:\s*/, "").trim();
        if (!d || d === "[DONE]") continue;
        try {
          const p = JSON.parse(d);
          if (p.usage) usage = p.usage;
        } catch {
          /* partial line */
        }
      }
    },
    async flush() {
      await log(200, usage);
    },
  });
  return new Response(upstream.body.pipeThrough(transform), {
    headers: { ...CORS, "Content-Type": "text/event-stream", "Cache-Control": "no-cache" },
  });
}
