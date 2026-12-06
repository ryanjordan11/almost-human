const PROVIDER_LOGOS: Record<string, string> = {
  openai: "/provider-logos/logo_GPT.svg",
  anthropic: "/provider-logos/dev-anthropic-1cf3be38.svg",
  google: "/provider-logos/logo_gemini.svg",
  grok: "/provider-logos/logo_Grok.svg",
  xai: "/provider-logos/logo_Grok.svg",
  qwen: "/provider-logos/dev-qwen-2ac3a25f.svg",
  deepseek: "/provider-logos/logo_deepseek.svg",
  zai: "/provider-logos/dev-z-ai-edbd8ffc.webp",
  "z.ai": "/provider-logos/dev-z-ai-edbd8ffc.webp",
  "z ai": "/provider-logos/dev-z-ai-edbd8ffc.webp",
  bytedance: "/provider-logos/logo_doubao.svg",
  doubao: "/provider-logos/logo_doubao.svg",
  llama: "/provider-logos/dev-llama-f999eaa8.svg",
  ai21: "/provider-logos/dev-ai21-25de0b1b.svg",
  microsoft: "/provider-logos/logo_microsoft.svg",
  cohere: "/provider-logos/logo_cohere.svg",
  mistral: "/provider-logos/logo_mistral2.svg",
  moonshot: "/provider-logos/logo_kimi.svg",
  "moonshot ai": "/provider-logos/logo_kimi.svg",
  kimi: "/provider-logos/logo_kimi.svg",
  stepfun: "/provider-logos/dev-stepfun-ab0055c7.svg",
  nvidia: "/provider-logos/logo_nvidia.svg",
  minimax: "/provider-logos/logo_minimax.svg",
  ideogram: "/provider-logos/dev-ideogram-6cf70f6e.svg",
  jina: "/provider-logos/jina.svg",
  "jina ai": "/provider-logos/jina.svg",
  "stable diffusion": "/provider-logos/stability-color.svg",
  stability: "/provider-logos/stability-color.svg",
  hunyuan: "/provider-logos/hunyuan-color.svg",
  baidu: "/provider-logos/logo_wenxin.svg",
  wenxin: "/provider-logos/logo_wenxin.svg",
  flux: "/provider-logos/dev-flux-8ba0da55.svg",
  meituan: "/provider-logos/longcat.jpg",
  longcat: "/provider-logos/longcat.jpg",
  inclusionai: "/provider-logos/original.png",
  baai: "/provider-logos/baai.png",
  xiaomi: "/provider-logos/xioami.jpg",
  kling: "/provider-logos/dev-kling-a0b78e78.svg",
  meta: "/provider-logos/meta-color.svg",
  poolside: "/provider-logos/dev-poolside-8e60815f.svg",
  agnes: "/provider-logos/dev-agnes-703d3b6f.webp",
  liquid: "/provider-logos/dev-liquid-22f87d26.webp",
  "dots studio": "/provider-logos/dev-dots-studio-df86e672.png",
  stealth: "/provider-logos/dev-stealth-454eb949.svg",
  thinkingmachines: "/provider-logos/dev-thinkingmachines-3613c73f.svg",
  inception: "/provider-logos/dev-inception-3cbf277c.svg",
  upstage: "/provider-logos/dev-upstage-06725e04.png",
  "intern ai": "/provider-logos/dev-intern-ai-66bbcf5e.webp",
  typesafe: "/provider-logos/dev-typesafe-43f83bb3.png",
  sao10k: "/provider-logos/dev-sao10k-3613c73f.svg",
  "xingchen agi": "/provider-logos/dev-xingchen-agi-15827c4e.png",
  recursive: "/provider-logos/dev-recursive-dc1a4626.png",
  baseten: "/provider-logos/dev-baseten-dd496f12.svg",
  respan: "/provider-logos/dev-respan-41842c6e.png",
  elevenlabs: "/provider-logos/dev-elevenlabs-0ff6b146.svg",
  "almost-human": "/almost-human-logoi.png",
  "almost human": "/almost-human-logoi.png",
};

/** Black / dark marks that disappear on black UI — force white. */
const INVERT_LOGOS = new Set([
  "zai",
  "z.ai",
  "z ai",
  "agnes",
  "baidu",
  "wenxin",
  "jina",
  "jina ai",
  "xiaomi",
  "baai",
  "inception",
  "kling",
  "liquid",
  "respan",
  "meituan",
  "longcat",
  "particle",
  "particle ai",
]);

export const providerKey = (name: string) =>
  name
    .trim()
    .toLowerCase()
    .replace(/[._-]+/g, " ")
    .replace(/\s+/g, " ");

export function needsLogoInvert(name: string) {
  return INVERT_LOGOS.has(providerKey(name));
}

export function ProviderLogo({ name, size = "md" }: { name: string; size?: "xs" | "md" }) {
  const key = providerKey(name);
  const src = PROVIDER_LOGOS[key];
  if (!src) return null;

  const invert = INVERT_LOGOS.has(key) ? " provider-logo-invert" : "";

  return (
    <span
      className={`provider-logo provider-logo-${size}${invert}`}
      title={name}
      aria-label={`${name} logo`}
    >
      <img src={src} alt={`${name} logo`} loading="lazy" />
    </span>
  );
}
