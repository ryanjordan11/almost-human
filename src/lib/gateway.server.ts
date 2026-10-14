// OpenAI-compatible gateway core. Server-only.
import { canSpend, computeCredits, DEFAULT_PRICING } from "./billing";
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

async function authenticate(request: Request, db: Admin) {
  const auth = request.headers.get("authorization") ?? "";
  const token = auth.replace(/^Bearer\s+/i, "").trim();
  if (!token) return { error: err(401, "Missing API key", "authentication_error") };
  const hash = await sha256Hex(token);
  const { data: key } = await db
    .from("client_keys")
    .select("id,user_id,rate_limit_rpm,is_active,billing_enabled,credit_balance")
    .eq("key_hash", hash)
    .maybeSingle();
  if (!key || !key.is_active) return { error: err(401, "Invalid API key", "authentication_error") };
  return { key };
}

export async function handleModels(request: Request) {
  const db = await getAdmin();
  const a = await authenticate(request, db);
  if (a.error) return a.error;
  const uid = a.key.user_id;
  const [{ data: routes }, { data: agents }] = await Promise.all([
    db.from("model_routes").select("alias,created_at").eq("user_id", uid).eq("is_active", true),
    db.from("agents").select("slug,created_at").eq("user_id", uid).eq("is_active", true),
  ]);
  const toObj = (id: string, created: string, owned_by: string) => ({
    id,
    object: "model",
    created: Math.floor(new Date(created).getTime() / 1000),
    owned_by,
  });
  return Response.json(
    {
      object: "list",
      data: [
        ...(routes ?? []).map((r) => toObj(r.alias, r.created_at, "000labs")),
        ...(agents ?? []).map((g) => toObj(`agent:${g.slug}`, g.created_at, "000labs-agent")),
      ],
    },
    { headers: CORS },
  );
}

export async function handleChat(request: Request) {
  const started = Date.now();
  const db = await getAdmin();
  const a = await authenticate(request, db);
  if (a.error) return a.error;
  const key = a.key;
  const uid = key.user_id;

  // Rate limit: requests per rolling minute per key
  const since = new Date(Date.now() - 60_000).toISOString();
  const { count } = await db
    .from("request_logs")
    .select("id", { count: "exact", head: true })
    .eq("client_key_id", key.id)
    .gte("created_at", since);
  if ((count ?? 0) >= key.rate_limit_rpm) {
    return err(429, `Rate limit exceeded (${key.rate_limit_rpm} requests/min)`, "rate_limit_error");
  }

  if (!canSpend(key)) {
    return err(402, "Insufficient credits. Top up this API key to continue.", "insufficient_quota");
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return err(400, "Invalid JSON body");
  }
  const requested = typeof body["model"] === "string" ? body["model"] : "";
  if (!requested) return err(400, "model is required");
  if (!Array.isArray(body["messages"])) return err(400, "messages must be an array");

  let messages = body["messages"] as Array<Record<string, unknown>>;
  let modelName = requested;

  // Agent resolution
  if (requested.startsWith("agent:")) {
    const { data: agent } = await db
      .from("agents")
      .select("*")
      .eq("user_id", uid)
      .eq("slug", requested.slice(6))
      .eq("is_active", true)
      .maybeSingle();
    if (!agent) return err(404, `Agent ${requested} not found`);
    if (agent.system_prompt) messages = [{ role: "system", content: agent.system_prompt }, ...messages];
    if (agent.temperature != null && body["temperature"] == null) body["temperature"] = Number(agent.temperature);
    modelName = agent.model;
  }

  // Model routing
  const { data: route } = await db
    .from("model_routes")
    .select("upstream_model,provider_id,input_price_per_1k,output_price_per_1k")
    .eq("user_id", uid)
    .eq("alias", modelName)
    .eq("is_active", true)
    .maybeSingle();
  const upstreamModel = route?.upstream_model ?? modelName;

  let providerQ = db.from("upstream_providers").select("*").eq("user_id", uid).eq("is_active", true);
  providerQ = route?.provider_id
    ? providerQ.eq("id", route.provider_id)
    : providerQ.order("is_default", { ascending: false }).order("created_at");
  const { data: providers } = await providerQ.limit(1);
  const provider = providers?.[0];
  if (!provider) return err(503, "No active upstream provider configured", "api_error");

  const stream = body["stream"] === true;
  const payload: Record<string, unknown> = { ...body, model: upstreamModel, messages };
  if (stream) payload["stream_options"] = { include_usage: true };

  const log = async (status: number, usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number }, error?: string) => {
    const credits = status === 200 ? computeCredits(usage, route ?? DEFAULT_PRICING) : 0;
    const { data: row } = await db.from("request_logs").insert({
      user_id: uid,
      client_key_id: key.id,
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
      credits_charged: key.billing_enabled ? credits : 0,
    }).select("id").single();
    if (key.billing_enabled && credits > 0) {
      await db.rpc("charge_key_credits", { _key_id: key.id, _amount: credits, _log_id: row?.id as string });
    }
    await db.from("client_keys").update({ last_used_at: new Date().toISOString() }).eq("id", key.id);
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
      headers: { ...CORS, "Content-Type": upstream.headers.get("content-type") ?? "application/json" },
    });
  }

  if (!stream || !upstream.body) {
    const json = await upstream.json();
    await log(200, json?.usage);
    if (json && typeof json === "object") json.model = requested;
    return Response.json(json, { headers: CORS });
  }

  // Stream pass-through while capturing the final usage chunk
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
          /* partial */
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
