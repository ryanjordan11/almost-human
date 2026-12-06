/** Maps AI Hub Mix's public model directory (https://aihubmix.com/api/v1/models) into 000 Labs catalog rows. */

export const AIHUBMIX_MODELS_URL = "https://aihubmix.com/api/v1/models";
export const AIHUBMIX_DEVELOPERS_URL = "https://aihubmix.com/call/mdl_info";

const PROVIDER: Record<string, { slug: string; label: string }> = {
  openai: { slug: "openai", label: "OpenAI" },
  anthropic: { slug: "anthropic", label: "Anthropic" },
  google: { slug: "google", label: "Google" },
  grok: { slug: "x-ai", label: "xAI" },
  meta: { slug: "meta-llama", label: "Meta" },
  mistral: { slug: "mistralai", label: "Mistral" },
  qwen: { slug: "qwen", label: "Qwen" },
  deepseek: { slug: "deepseek", label: "DeepSeek" },
  cohere: { slug: "cohere", label: "Cohere" },
  nvidia: { slug: "nvidia", label: "NVIDIA" },
  microsoft: { slug: "microsoft", label: "Microsoft" },
  perplexity: { slug: "perplexity", label: "Perplexity" },
};

export function providerFor(developer: string | undefined) {
  const d = (developer ?? "Other").trim();
  const known = PROVIDER[d.toLowerCase()];
  if (known) return known;
  return {
    slug:
      d
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "other",
    label: d,
  };
}

/** AI Hub Mix model type → our output-modality tag (anything else is a text/chat model). */
const TYPE_TAG: Record<string, string> = {
  image_generation: "image-gen",
  video: "video",
  embedding: "embeddings",
  tts: "speech",
  stt: "transcription",
  rerank: "rerank",
  ocr: "ocr",
  moderation: "moderation",
};

export type AihubmixModel = {
  model_id: string;
  model_name?: string;
  developer_id?: string | number;
  desc?: string;
  pricing?: { input?: number; output?: number } | string;
  types?: string;
  features?: string;
  input_modalities?: string;
  max_output?: string | number;
  context_length?: string | number;
  release_date?: string;
  retire_stage?: string;
};

const n = (v: unknown) => {
  const x = Number(v);
  return Number.isFinite(x) && x > 0 ? x : null;
};

export function mapAihubmixModel(m: AihubmixModel, developers: Record<string, string>) {
  const id = m.model_id.trim();
  const prov = providerFor(developers[String(m.developer_id ?? "")]);
  const types = (m.types ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const features = (m.features ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const pricing = typeof m.pricing === "object" && m.pricing ? m.pricing : {};
  const ctx = n(m.context_length);
  const lower = id.toLowerCase();
  const tags = new Set<string>();
  // Primary output type first so "chat-capable" checks are simple.
  const outTag = types.map((t) => TYPE_TAG[t]).find(Boolean);
  if (outTag && !types.includes("llm")) tags.add(outTag);
  if (features.includes("thinking") || /\b(o1|o3|o4)\b|reason|thinking|-r1|qwq/.test(lower))
    tags.add("reasoning");
  if (/code|coder|codex|devstral|codestral/.test(lower)) tags.add("coding");
  if ((m.input_modalities ?? "").includes("image") && !outTag) tags.add("vision");
  if (/mini|flash|lite|haiku|nano|tiny|small|instant/.test(lower)) tags.add("fast");
  if (ctx && ctx >= 500_000) tags.add("long-context");
  if (features.includes("web") || types.includes("search")) tags.add("search");
  if (features.includes("tools") || features.includes("function_calling")) tags.add("tools");
  const desc = (m.desc ?? "").replace(/\s+/g, " ").trim();
  return {
    alias: `${prov.slug}/${lower}`,
    upstream_model: id,
    display_name: m.model_name?.trim() || id,
    description: desc ? (desc.length > 400 ? `${desc.slice(0, 397)}…` : desc) : null,
    provider_label: prov.label,
    context_window: ctx,
    max_output_tokens: n(m.max_output),
    modalities: m.input_modalities || "text",
    tags: [...tags],
    cost_input_per_m: Number(pricing.input ?? 0) || 0,
    cost_output_per_m: Number(pricing.output ?? 0) || 0,
    released_at: /^\d{4}-\d{2}-\d{2}$/.test(m.release_date ?? "") ? m.release_date! : null,
    status_tag: m.retire_stage === "deprecated" ? "deprecated" : null,
  };
}

/** True for models the chat endpoint (and Playground) can serve. */
export const isChatModel = (tags: readonly string[]) =>
  !tags.some((t) => Object.values(TYPE_TAG).includes(t));
