import { AppTopBar } from "@/components/AppTopBar";
import { ProviderLogo } from "@/components/ProviderLogo";
import { createFileRoute, Link } from "@tanstack/react-router";
import React, { useState, useEffect, useRef } from "react";
import {
  siAnthropic,
  siGoogle,
  siX,
  siMeta,
  siMistralai,
  siQwen,
  siDeepseek,
  siNvidia,
  siPerplexity,
  siHuggingface,
} from "simple-icons";
import { isChatModel } from "@/lib/aihubmix-catalog";
import { getCatalog, type CatalogModel } from "@/lib/catalog.functions";
import { API_BASE_URL } from "@/lib/origin";

const SAMPLE_MODEL = "openai/gpt-4o-mini";

const SNIPPETS = [
  {
    label: "TypeScript",
    code: `import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "${API_BASE_URL}",
  apiKey: process.env["000_LABS_API_KEY"],
});

const completion = await client.chat.completions.create({
  model: "${SAMPLE_MODEL}",
  messages: [{ role: "user", content: "Hello" }],
});

console.log(completion.choices[0].message.content);`,
  },
  {
    label: "cURL",
    code: `curl ${API_BASE_URL}/chat/completions \\
  -H "Authorization: Bearer $(printenv 000_LABS_API_KEY)" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "${SAMPLE_MODEL}",
    "messages": [{"role": "user", "content": "Hello"}]
  }'`,
  },
];

const CATEGORIES: { label: string; search: { category?: string; modality?: string } }[] = [
  { label: "Coding", search: { category: "Coding" } },
  { label: "Free", search: { category: "Free" } },
  { label: "Text", search: { modality: "Text" } },
  { label: "Image", search: { modality: "Image" } },
  { label: "Video", search: { modality: "Video" } },
  { label: "Speech", search: { modality: "Speech" } },
];

const money = (n: number) => (Number(n) === 0 ? "Free" : `$${+Number(n).toFixed(4)}`);

function spotlight(models: CatalogModel[]): CatalogModel[] {
  const seen = new Set<string>();
  const out: CatalogModel[] = [];
  const add = (m: CatalogModel | undefined) => {
    if (!m || seen.has(m.id) || out.length >= 3) return;
    seen.add(m.id);
    out.push(m);
  };
  const chat = models.filter((m) => isChatModel(m.tags));
  const free = (m: CatalogModel) =>
    Number(m.input_price_per_m) === 0 && Number(m.output_price_per_m) === 0;
  add(chat.find((m) => m.is_featured));
  add(chat.find((m) => m.tags.includes("coding")));
  add(models.find(free));
  for (const m of chat) add(m);
  return out;
}

function SpotCard({ model }: { model: CatalogModel }) {
  const body = (
    <>
      <p className="spot-name">{model.display_name}</p>
      <p className="spot-id">{model.id}</p>
      <p className="spot-price">
        {money(model.input_price_per_m)} / 1M in
        <span> · </span>
        {money(model.output_price_per_m)} / 1M out
      </p>
    </>
  );
  if (isChatModel(model.tags)) {
    return (
      <Link className="spot-card" to="/playground" search={{ model: model.id }}>
        {body}
      </Link>
    );
  }
  return (
    <Link className="spot-card" to="/models" search={{ q: model.id }}>
      {body}
    </Link>
  );
}

function Snippet() {
  const [i, setI] = useState(0);
  const [copied, setCopied] = useState(false);
  const cur = SNIPPETS[i] ?? SNIPPETS[0]!;
  return (
    <div className="code-shell">
      <div className="code-bar">
        <div className="code-tabs" role="tablist">
          {SNIPPETS.map((t, idx) => (
            <button
              key={t.label}
              type="button"
              role="tab"
              aria-selected={idx === i}
              className={idx === i ? "code-tab active" : "code-tab"}
              onClick={() => {
                setI(idx);
                setCopied(false);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="code-copy"
          onClick={() => {
            void navigator.clipboard.writeText(cur.code);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1500);
          }}
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="code-pre">
        <code>{cur.code}</code>
      </pre>
    </div>
  );
}

export const Route = createFileRoute("/")({
  loader: () => getCatalog(),
  head: () => ({
    meta: [
      { title: "000 Labs — One AI Gateway" },
      {
        name: "description",
        content:
          "One OpenAI-compatible API for 1,000+ models. Buy credits once and use chat, coding, image, video, and audio from a single balance.",
      },
      { property: "og:title", content: "000 Labs — One AI Gateway" },
      {
        property: "og:description",
        content:
          "One OpenAI-compatible API for 1,000+ models. One credit balance for chat, coding, image, video, and audio.",
      },
    ],
  }),
  component: Index,
});

// Brand icons from simple-icons (monochrome, rendered white).
// Providers without an icon in simple-icons fall back to a text chip.
const PROVIDERS: { name: string; icon?: { path: string } }[] = [
  { name: "OpenAI" },
  { name: "Anthropic", icon: siAnthropic },
  { name: "Google", icon: siGoogle },
  { name: "xAI", icon: siX },
  { name: "Meta", icon: siMeta },
  { name: "Mistral", icon: siMistralai },
  { name: "Qwen", icon: siQwen },
  { name: "DeepSeek", icon: siDeepseek },
  { name: "NVIDIA", icon: siNvidia },
  { name: "Perplexity", icon: siPerplexity },
  { name: "Hugging Face", icon: siHuggingface },
];

function ProviderGroup({ hidden }: { hidden?: boolean }) {
  return (
    <div className="logo-group" aria-hidden={hidden || undefined}>
      {PROVIDERS.map((p) => (
        <span className="logo-item" key={p.name}>
          {p.name === "OpenAI" ? (
            <img src="/provider-logos/logo_GPT.svg" alt="" aria-hidden="true" />
          ) : p.icon ? (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={p.icon.path} />
            </svg>
          ) : (
            <span className="logo-mono" aria-hidden="true">
              {p.name.charAt(0)}
            </span>
          )}
          <span>{p.name}</span>
        </span>
      ))}
    </div>
  );
}

function ProviderMarquee() {
  return (
    <div className="logo-marquee" aria-label="Supported AI providers">
      <div className="logo-track">
        <ProviderGroup />
        <ProviderGroup hidden />
      </div>
    </div>
  );
}

const SWITCHBOARD_LANES = [
  { id: "chat", label: "Text", icon: "T", description: "Text and chat models for everyday products." },
  { id: "image", label: "Image", icon: "▧", description: "Image generation models from one API." },
  { id: "video", label: "Video", icon: "▣", description: "Generate motion without changing providers." },
  { id: "speech", label: "Speech", icon: "◖", description: "Voice and audio models for your products." },
  { id: "free", label: "Free", icon: "∞", description: "Explore capable models at zero cost." },
] as const;

function laneModels(models: CatalogModel[], lane: (typeof SWITCHBOARD_LANES)[number]["id"]) {
  if (lane === "chat") return models.filter((m) => isChatModel(m.tags));
  if (lane === "free") return models.filter((m) => Number(m.input_price_per_m) === 0 && Number(m.output_price_per_m) === 0);
  return models.filter((m) => m.tags.includes(lane === "image" ? "image-gen" : lane));
}

function availableCount(models: CatalogModel[], lane: (typeof SWITCHBOARD_LANES)[number]["id"]) {
  return laneModels(models, lane).length;
}

function ModelSwitchboard({ models }: { models: CatalogModel[] }) {
  const [lane, setLane] = useState<(typeof SWITCHBOARD_LANES)[number]["id"]>("chat");
  const available = laneModels(models, lane);
  const picks = available.slice(0, 6);
  const money = (n: number) => (Number(n) === 0 ? "Free" : `$${Number(n).toFixed(4)}`);

  return (
    <section className="switchboard" aria-labelledby="switchboard-title">
      <div className="switchboard-head">
        <div>
          <h2 id="switchboard-title" className="gate-title">One API for every model</h2>
          <p className="gate-lead">{models.length}+ models for text, images, video, audio, and more from {new Set(models.map((m) => m.provider_label)).size}+ providers.</p>
        </div>
        <Link className="switchboard-discover" to="/models">Discover models <span>→</span></Link>
      </div>
      <div className="switchboard-lanes" role="tablist" aria-label="Model capabilities">
        {SWITCHBOARD_LANES.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={lane === item.id}
            className={`switch-lane ${lane === item.id ? "active" : ""}`}
            onClick={() => setLane(item.id)}
          >
            <span className="switch-lane-icon">{item.icon}</span>
            <span>{item.label} <small>{availableCount(models, item.id)}</small></span>
          </button>
        ))}
      </div>
      <div className="switchboard-picks">
        {picks.length > 0 ? picks.map((model) => (
          <Link
            key={model.id}
            className="switch-pick"
            to="/models"
            search={{ q: model.id }}
          >
            <ProviderLogo name={model.provider_label ?? "Other"} />
            <div className="switch-pick-main">
              <strong>{model.display_name}</strong>
              <span className="switch-pick-id">{model.id}</span>
            </div>
            <div className="switch-pick-metric">
              <span>{money(model.input_price_per_m)}</span>
              <small>/ 1M</small>
            </div>
          </Link>
        )) : <div className="switch-empty">No models in this lane yet. Browse the full catalog.</div>}
      </div>
      <Link className="switchboard-link" to="/models">View the full model catalog <span>→</span></Link>
    </section>
  );
}

function Index() {
  const models = Route.useLoaderData();
  const featured = spotlight(models);
  const [chatInput, setChatInput] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isModelMenuOpen, setIsModelMenuOpen] = useState(false);
  const [selectedModel, setSelectedModel] = useState({
    id: "pro",
    label: "Pro",
    icon: "✨",
  });

  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleInputChange = (e) => {
    setChatInput(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(Math.max(textareaRef.current.scrollHeight, 80), 250)}px`;
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (chatInput.trim() || selectedFiles.length > 0) {
        handleSend();
      }
    }
  };

  const handleSend = () => {
    if (!chatInput.trim() && selectedFiles.length === 0) return;
    setChatInput("");
    setSelectedFiles([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = "80px";
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const filesArray = Array.from(e.target.files);
      setSelectedFiles((prev) => [...prev, ...filesArray]);
      e.target.value = "";
    }
  };

  const removeFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const selectModel = (model) => {
    setSelectedModel(model);
    setIsModelMenuOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest(".model-select")) {
        setIsModelMenuOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  return (
    <div
      style={{
        position: "relative",
        minHeight: "100vh",
        backgroundColor: "#02060f",
        color: "#ffffff",
      }}
    >
      <AppTopBar />

      <style>{`
        .art {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          z-index: 0;
          background: #03060c;
        }

        .veil {
          position: fixed;
          inset: 0;
          z-index: 0;
          background: radial-gradient(140% 60% at 50% 40%, rgba(var(--veil), 0.16), rgba(var(--veil), 0.057) 50%, rgba(var(--veil), 0)),
                      linear-gradient(180deg, rgba(var(--veil), 0) 45%, rgba(var(--veil), 0.1));
          pointer-events: none;
        }

        .hero {
          position: relative;
          z-index: 1;
          height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
        }

        .hero-overlay {
          position: absolute;
          inset: 0;
          z-index: 0;
          pointer-events: none;
          background:
            radial-gradient(
              ellipse 58% 42% at 50% 47%,
              rgba(0, 0, 0, 0.7) 0%,
              rgba(0, 0, 0, 0.5) 48%,
              rgba(0, 0, 0, 0.24) 78%,
              transparent 100%
            ),
            linear-gradient(
              90deg,
              rgba(0, 0, 0, 0.34),
              rgba(0, 0, 0, 0.48) 50%,
              rgba(0, 0, 0, 0.34)
            );
        }

        .hero-overlay::after {
          content: '';
          position: absolute;
          inset: 0;
          opacity: 0.18;
          background: radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.14), transparent 58%);
          mask-image: linear-gradient(to bottom, transparent 2%, #000 18%, #000 84%, transparent 100%);
          -webkit-mask-image: linear-gradient(to bottom, transparent 2%, #000 18%, #000 84%, transparent 100%);
        }

        .hero-particles {
          position: absolute;
          inset: 0;
          z-index: 1;
          overflow: hidden;
          pointer-events: none;
          mask-image: linear-gradient(to bottom, transparent 0%, #000 15%, #000 88%, transparent 100%);
          -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 15%, #000 88%, transparent 100%);
        }

        .hero-particle {
          position: absolute;
          left: var(--left);
          top: var(--top);
          width: var(--size);
          height: var(--size);
          border-radius: 50%;
          background: rgba(255, 255, 255, var(--opacity));
          box-shadow: 0 0 var(--blur) rgba(255, 255, 255, var(--glow));
          animation: particle-drift var(--duration) ease-in-out var(--delay) infinite alternate;
          will-change: transform, opacity;
        }

        .hero-particle:nth-child(3n) {
          background: rgba(255, 226, 178, var(--opacity));
          box-shadow: 0 0 var(--blur) rgba(255, 226, 178, var(--glow));
        }

        .hero-particle:nth-child(5n) {
          background: rgba(178, 215, 255, var(--opacity));
          box-shadow: 0 0 var(--blur) rgba(178, 215, 255, var(--glow));
        }

        .hero-particle:nth-child(7n) {
          width: calc(var(--size) * 1.8);
          height: calc(var(--size) * 1.8);
        }

        .hero-particle:nth-child(11n) {
          opacity: 0.9;
          box-shadow: 0 0 18px rgba(255, 255, 255, 0.58);
        }

        .hero-particle:nth-child(13n) {
          width: 5px;
          height: 5px;
          filter: blur(0.4px);
        }

        @keyframes particle-drift {
          0% { transform: translate3d(-12px, 8px, 0) scale(0.86); opacity: 0.35; }
          50% { opacity: 0.85; }
          100% { transform: translate3d(16px, -18px, 0) scale(1.12); opacity: 0.58; }
        }

        @media (prefers-reduced-motion: reduce) {
          .hero-particle { animation: none; }
        }

        .hero > .title,
        .hero > .sub,
        .hero > .cta-row,
        .hero > .logo-marquee {
          z-index: 1;
        }

        .sub {
          color: rgba(255, 255, 255, 0.88);
          text-shadow: 0 2px 14px rgba(0, 0, 0, 0.9);
        }

        .hero:before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 32vh;
          background: linear-gradient(180deg, rgba(2, 6, 15, 0.95) 0%, rgba(2, 6, 15, 0.72) 22%, rgba(2, 6, 15, 0) 100%);
          z-index: -1;
          pointer-events: none;
        }

        .title {
          margin: calc(var(--u) * -30) 0 0;
          font-size: calc(var(--u) * 46.8);
          font-weight: 424;
          letter-spacing: 0.01em;
          line-height: 1.07;
          color: #ffffff;
        }

        .title, .sub {
          position: relative;
          top: calc(var(--u) * -72);
        }

        .title span { display: block; color: #ffffff; }

        .sub {
          margin: calc(var(--u) * 25) 0 0;
          color: var(--sub);
          font-size: calc(var(--u) * 24.6);
          font-weight: 446;
          line-height: 1.25;
        }

        .sub span { display: block; }

        .cta-row {
          margin-top: calc(var(--u) * 55);
          display: flex;
          gap: calc(var(--u) * 16);
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
        }

        .cta {
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: calc(var(--u) * 28);
          padding: calc(var(--u) * 13) calc(var(--u) * 25);
          border-radius: 999px;
          font-size: calc(var(--u) * 18);
          font-weight: 497;
          background: linear-gradient(180deg, rgba(6, 12, 22, 0), rgba(6, 12, 22, 0.28)),
                      linear-gradient(90deg, rgba(255, 226, 178, 0.17), rgba(150, 196, 244, 0.09));
          backdrop-filter: blur(var(--blur)) saturate(0.45);
          box-shadow: 0 calc(var(--u) * -2) calc(var(--u) * 20) rgba(255, 224, 176, 0.2),
                      0 0 var(--glow) rgba(168, 204, 252, 0.16),
                      inset 0 var(--hairline) 0 rgba(255, 251, 242, 0.45);
          color: #fff;
          cursor: pointer;
        }

        .cta:before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: inherit;
          padding: var(--hairline);
          background: linear-gradient(90deg, rgba(255, 228, 182, 0.95), rgba(214, 226, 240, 0.1) 45%, rgba(186, 224, 247, 0.95));
          -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          pointer-events: none;
        }

        .cta-ghost {
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.14);
          box-shadow: none;
          backdrop-filter: none;
          color: #ffffff;
        }
        .cta-ghost:before { display: none; }
        .cta-ghost:hover { background: rgba(255, 255, 255, 0.12); }

        .arrow { width: calc(var(--u) * 16); stroke-width: 1.6; }

        .showcase {
          position: relative;
          z-index: 2;
          background: #000;
          padding: 180px 24px 100px;
        }

        .switchboard {
          position: relative;
          z-index: 2;
          width: 100%;
          max-width: none;
          margin: 0;
          padding: 330px max(24px, calc((100vw - 1100px) / 2)) 120px;
          color: #fff;
          background: #000;
        }

        .switchboard:before {
          content: '';
          position: absolute;
          left: max(24px, calc((100vw - 1100px) / 2));
          right: max(24px, calc((100vw - 1100px) / 2));
          top: 0;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(199,255,36,.55), transparent);
        }

        .switchboard-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; }
        .switchboard-head .gate-title { margin-bottom: 8px; font-size: 36px; font-weight: 600; letter-spacing: -.035em; }
        .switchboard-head .gate-lead { margin-bottom: 0; font-size: 14px; }
        .switchboard-discover { color: rgba(255,255,255,.55); font-size: 12px; white-space: nowrap; }
        .switchboard-discover:hover { color: #fff; }
        .switchboard-discover span { margin-left: 8px; color: rgba(255,255,255,.7); }
        .switchboard-lanes { display: flex; align-items: stretch; gap: 0; margin-top: 26px; border-bottom: 1px solid rgba(255,255,255,.08); }
        .switch-lane { display: flex; align-items: center; justify-content: center; gap: 9px; min-height: 48px; padding: 0 18px; border: 0; background: transparent; color: #8c929b; cursor: pointer; transition: .2s ease; }
        .switch-lane:hover, .switch-lane.active { border-bottom-color: #fff; color: #fff; background: rgba(255,255,255,.035); }
        .switch-lane-icon { color: currentColor; font: 15px ui-monospace, SFMono-Regular, Menlo, monospace; }
        .switch-lane small { color: rgba(255,255,255,.45); font-size: 11px; }
        .switchboard-picks { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 22px; min-height: 178px; }
        .switch-pick { display: flex; align-items: center; gap: 12px; min-height: 76px; padding: 12px 14px; border: 1px solid rgba(255,255,255,.1); border-radius: 6px; background: radial-gradient(circle at 50% 0%, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.01) 75%); transition: transform .2s ease, border-color .2s ease, background .2s ease; }
        .switch-pick:hover { transform: translateY(-2px); border-color: rgba(255,255,255,.28); }
        .switch-pick-main { min-width: 0; flex: 1; }
        .switch-pick .provider-logo { border: 0; background: transparent; }
        .provider-mark img { width: 20px; height: 20px; object-fit: contain; }
        .switch-pick strong { display: block; overflow: hidden; color: #fff; font-size: 13px; font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
        .switch-pick-id { display: block; min-height: 24px; margin-top: 8px; color: var(--sub); font: 10px ui-monospace, SFMono-Regular, Menlo, monospace; overflow-wrap: anywhere; }
        .switch-pick-metric { text-align: right; color: #d9dde2; font: 12px ui-monospace, SFMono-Regular, Menlo, monospace; white-space: nowrap; }
        .switch-pick-metric small { display: block; margin-top: 3px; color: #777e88; font-size: 9px; }
        .switch-empty { grid-column: 1 / -1; padding: 48px 20px; border: 1px dashed rgba(255,255,255,.18); color: var(--sub); text-align: center; }
        .switchboard-link { display: inline-flex; gap: 10px; margin-top: 26px; color: #fff; font-size: 13px; text-decoration: underline; text-underline-offset: 4px; }
        .switchboard-link span { color: #c7ff24; text-decoration: none; }

        .tools-grid {
          max-width: 1400px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 32px;
        }

        .tool-card {
          position: relative;
          border-radius: 6px;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.12);
          background: radial-gradient(circle at 50% 0%, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.01) 75%);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.12);
          min-height: 420px;
          padding: 32px 28px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .tool-card-badge {
          display: inline-block;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: #ffe2b2;
          font-weight: 600;
          margin-bottom: 14px;
        }

        .tool-card-title {
          font-size: 22px;
          font-weight: 500;
          color: #fff;
          margin: 0 0 14px 0;
          line-height: 1.3;
        }

        .tool-card-desc {
          font-size: 14px;
          color: #a2a9b8;
          line-height: 1.6;
          margin: 0;
        }

        .tool-card-content {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          height: 100%;
        }

        .tool-card-badge-bottom {
          align-self: flex-end;
          margin-top: 16px;
        }

        .tool-card-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin: 0;
        }

        .tool-card-item {
          font-size: 16px;
          color: #e2ebf5;
          line-height: 1.5;
        }

        .tool-card-footer {
          margin-top: 10px;
          font-size: 13px;
          color: #a2a9b8;
          font-style: italic;
        }

        .tool-card-plain {
          min-height: 0;
          justify-content: flex-start;
          gap: 0;
        }

        .gate {
          position: relative;
          z-index: 2;
          background: #000;
          padding: 28px 24px 88px;
        }

        .gate-wrap {
          max-width: 1100px;
          margin: 0 auto;
        }

        .gate-kicker {
          margin: 0 0 12px;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: #ffe2b2;
          font-weight: 600;
        }

        .gate-title {
          margin: 0 0 12px;
          font-size: 32px;
          font-weight: 500;
          line-height: 1.2;
          color: #fff;
        }

        .gate-lead {
          margin: 0 0 28px;
          max-width: 62ch;
          color: var(--sub);
          font-size: 16px;
          line-height: 1.55;
        }

        .gate-cta { margin-top: 8px; justify-content: flex-start; }

        .code-shell {
          border-radius: 6px;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.12);
          background: radial-gradient(circle at 50% 0%, rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0.015) 70%);
        }

        .code-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          padding-right: 8px;
        }

        .code-tabs { display: flex; }

        .code-tab, .code-copy {
          background: transparent;
          border: 0;
          color: #a2a9b8;
          cursor: pointer;
          font-size: 13px;
        }

        .code-tab {
          padding: 12px 16px;
          border-bottom: 2px solid transparent;
        }

        .code-tab.active {
          color: #fff;
          border-bottom-color: #ffe2b2;
        }

        .code-copy { padding: 8px 12px; }
        .code-copy:hover, .code-tab:hover { color: #fff; }

        .code-pre {
          margin: 0;
          padding: 20px 22px 24px;
          overflow-x: auto;
          font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
          font-size: 13px;
          line-height: 1.6;
          color: #e8eef6;
        }

        .cat-row {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 22px;
        }

        .cat-link {
          border: 1px solid rgba(255, 255, 255, 0.14);
          border-radius: 999px;
          padding: 8px 16px;
          font-size: 14px;
          color: #fff;
          background: rgba(255, 255, 255, 0.04);
        }

        .cat-link:hover { background: rgba(255, 255, 255, 0.1); }

        .spot-grid, .steps, .price-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }

        .console-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }

        .spot-card, .console-card, .price-card, .step {
          border-radius: 6px;
          border: 1px solid rgba(255, 255, 255, 0.12);
          background: rgba(255, 255, 255, 0.03);
          padding: 22px;
        }

        .spot-card:hover, .console-card:hover {
          background: rgba(255, 255, 255, 0.06);
        }

        .spot-name, .console-card h3, .price-card h3, .step h3 {
          margin: 0;
          font-size: 18px;
          font-weight: 500;
          color: #fff;
        }

        .spot-id {
          margin: 8px 0 0;
          font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
          font-size: 12px;
          color: var(--sub);
          word-break: break-all;
        }

        .spot-price, .console-card p, .price-card p, .step p {
          margin: 14px 0 0;
          font-size: 14px;
          line-height: 1.55;
          color: #e2ebf5;
        }

        .console-card p, .price-card p, .step p { color: var(--sub); }

        .step-num {
          margin: 0;
          font-size: 11px;
          letter-spacing: 0.12em;
          color: #ffe2b2;
          font-weight: 600;
        }

        .step h3 { margin-top: 8px; }

        .step a { text-decoration: underline; text-underline-offset: 3px; }

        .offer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 6px;
          padding: 28px 32px;
        }

        .offer .gate-title { margin-bottom: 8px; }
        .offer .gate-lead { margin-bottom: 0; }

        .black-section {
          position: relative;
          z-index: 2;
          min-height: 100vh;
          background: #000;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          padding: 160px 24px 120px;
        }

        .chat-wrap {
          width: 100%;
          max-width: 800px;
          padding: 0 24px;
          position: relative;
        }

        .chat-container {
          position: relative;
          width: 100%;
        }

        .chat-glow {
          position: absolute;
          inset: -2px;
          border-radius: 30px;
          background: conic-gradient(from 0deg, #7c3aed, #ec4899, #3b82f6, #7c3aed);
          filter: blur(14px);
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .chat-container:hover .chat-glow { opacity: 0.85; }

        .chat-inner {
          position: relative;
          isolate: true;
          background: radial-gradient(ellipse 90% 70% at 50% -10%, #15151b 0%, #0a0a0b 72%);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: 28px;
          padding: 16px;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.4), 0 8px 24px -12px rgba(0, 0, 0, 0.6);
          overflow: hidden;
        }

        .chat-attachments {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          padding: 4px 8px 12px;
        }

        .file-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.15);
          border-radius: 999px;
          padding: 4px 10px;
          font-size: 12px;
          color: #e2ebf5;
        }

        .file-badge button {
          background: transparent;
          border: none;
          color: rgba(255, 255, 255, 0.6);
          cursor: pointer;
          padding: 0;
        }

        .chat-textarea {
          width: 100%;
          resize: none;
          background: transparent;
          border: none;
          color: #fff;
          font: inherit;
          font-size: 16px;
          line-height: 1.6;
          padding: 4px 12px;
          min-height: 80px;
          max-height: 250px;
          outline: none;
        }

        .chat-textarea::placeholder { color: rgba(255, 255, 255, 0.4); }

        .chat-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 8px 4px 0;
        }

        .chat-toolbar-left, .chat-toolbar-right {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .chat-btn {
          width: 32px;
          height: 32px;
          border-radius: 999px;
          border: none;
          background: transparent;
          color: rgba(255, 255, 255, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.15s;
        }

        .chat-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          color: #fff;
        }

        .model-select { position: relative; }

        .model-btn {
          height: 32px;
          padding: 0 10px;
          border-radius: 999px;
          border: none;
          background: transparent;
          color: rgba(255, 255, 255, 0.7);
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          cursor: pointer;
        }

        .model-btn:hover, .model-btn.active {
          background: rgba(255, 255, 255, 0.1);
          color: #fff;
        }

        .model-menu {
          position: absolute;
          bottom: calc(100% + 8px);
          right: 0;
          width: 260px;
          background: radial-gradient(ellipse 90% 70% at 50% -10%, #15151b 0%, #0a0a0b 72%);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          padding: 6px;
          display: none;
          box-shadow: 0 24px 60px -16px rgba(0, 0, 0, 0.72);
          z-index: 10;
        }

        .model-menu.active { display: block; }

        .model-option {
          width: 100%;
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 10px 12px;
          border: none;
          background: transparent;
          color: rgba(255, 255, 255, 0.85);
          text-align: left;
          border-radius: 12px;
          cursor: pointer;
        }

        .model-option:hover { background: rgba(255, 255, 255, 0.08); }
        .model-option.active { background: rgba(255, 255, 255, 0.1); }

        .model-option div { display: flex; flex-direction: column; gap: 2px; }
        .model-option small { color: rgba(255, 255, 255, 0.4); font-size: 11px; }

        .send-btn {
          width: 32px;
          height: 32px;
          border-radius: 999px;
          border: none;
          background: #dc2626;
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .send-btn:disabled {
          background: rgba(255, 255, 255, 0.1);
          color: rgba(255, 255, 255, 0.3);
          cursor: not-allowed;
        }

        .hero:after {
          content: '';
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          height: 38vh;
          background: linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, #000 72%);
          z-index: -1;
          pointer-events: none;
        }

        .logo-marquee {
          position: absolute;
          left: 0;
          right: 0;
          bottom: calc(var(--u) * 44);
          overflow: hidden;
          -webkit-mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
          mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
        }

        .logo-track {
          display: flex;
          width: max-content;
          animation: logo-scroll 40s linear infinite;
        }

        .logo-track:hover { animation-play-state: paused; }

        .logo-group {
          display: flex;
          align-items: center;
          gap: calc(var(--u) * 64);
          padding-right: calc(var(--u) * 64);
        }

        .logo-item {
          display: inline-flex;
          align-items: center;
          gap: calc(var(--u) * 10);
          color: #ffffff;
          font-size: calc(var(--u) * 17);
          font-weight: 500;
          white-space: nowrap;
        }

        .logo-item svg,
        .logo-item img {
          width: calc(var(--u) * 22);
          height: calc(var(--u) * 22);
          fill: #ffffff;
          flex-shrink: 0;
          object-fit: contain;
        }

        .logo-mono {
          width: calc(var(--u) * 22);
          height: calc(var(--u) * 22);
          border: 1px solid rgba(255, 255, 255, 0.7);
          border-radius: 6px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: calc(var(--u) * 12);
          font-weight: 700;
          flex-shrink: 0;
        }

        @keyframes logo-scroll {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }

        @media (prefers-reduced-motion: reduce) {
          .logo-track { animation: none; }
        }

        @media (max-width: 1023px) {
          .switchboard-head { align-items: flex-start; flex-direction: column; }
          .switchboard-lanes { overflow-x: auto; }
          .switch-lane { flex: 0 0 auto; }
          .switchboard-picks { grid-template-columns: 1fr 1fr; }
          .tools-grid { grid-template-columns: repeat(2, 1fr); }
          .console-grid { grid-template-columns: repeat(2, 1fr); }
          .spot-grid, .steps, .price-grid { grid-template-columns: 1fr 1fr; }
          .gate-title { font-size: 28px; }
          .hero { padding: 0 22px; padding-top: 16vh; }
          .title { font-size: calc(var(--u) * 33); line-height: 1.12; margin-top: 0; }
          .sub { font-size: calc(var(--u) * 17); margin-top: 20px; }
          .cta-row { margin-top: 30px; }
          .cta { font-size: calc(var(--u) * 17); padding: 15px 22px; }
        }

        @media (max-width: 599px) {
          .switchboard { padding: 220px 20px 88px; }
          .switchboard:before { left: 20px; right: 20px; }
          .switchboard-lanes { overflow-x: auto; margin-top: 28px; }
          .switch-lane { min-height: 50px; }
          .switchboard-picks { grid-template-columns: 1fr; }
          .switchboard-copy { align-items: flex-start; flex-direction: column; gap: 8px; }
          .switchboard-line { width: 100%; flex: none; }
          .tools-grid, .console-grid, .spot-grid, .steps, .price-grid { grid-template-columns: 1fr; }
          .offer { flex-direction: column; align-items: flex-start; padding: 22px; }
          .gate { padding: 20px 20px 64px; }
          .gate-title { font-size: 26px; }
          .hero { padding: 0 26px; padding-top: 18vh; }
          .title { font-size: calc(var(--u) * 32); margin-top: 0; }
          .sub { font-size: calc(var(--u) * 16); }
          .cta-row { margin-top: 26px; }
          .cta { font-size: calc(var(--u) * 16.5); padding: 15px 22px; }
        }
      `}</style>

      {/* Video Background */}
      <video
        className="art"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        poster="https://d2ol7oe51mr4n.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/130837c4-0244-4f37-9c61-8d801d93fd29.jpg"
        src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260912_104303_0c6d60b2-9353-408e-9449-585108a22fb5.mp4"
      />
      <div className="veil" />

      {/* Hero Section */}
      <main className="hero" id="home">
        <div className="hero-overlay" aria-hidden="true" />
        <div className="hero-particles" aria-hidden="true">
          {Array.from({ length: 72 }, (_, index) => (
            <span
              className="hero-particle"
              key={index}
              style={{
                "--left": `${(index * 37 + index * index * 3 + 7) % 100}%`,
                "--top": `${(index * 61 + index * 7 + 11) % 92 + 4}%`,
                "--size": `${1 + (index % 5)}px`,
                "--opacity": `${0.22 + (index % 6) * 0.1}`,
                "--blur": `${index % 4 === 0 ? 14 : 6}px`,
                "--glow": `${index % 4 === 0 ? 0.52 : 0.26}`,
                "--duration": `${16 + (index % 8) * 3}s`,
                "--delay": `${-(index % 13) * 1.8}s`,
              } as React.CSSProperties}
            />
          ))}
        </div>
        <h1 className="title">
          <span>The Unified Gateway for AI Models</span>
        </h1>
        <p className="sub">
          <span>
            Every model. One API. zero vendor lock-in.<br />
            Access 1,000+ AI models through one unified gateway.
          </span>
        </p>
        <div className="cta-row">
          <a className="cta" href="#pricing">
            Get Started
            <svg className="arrow" viewBox="0 0 16 11">
              <path d="M0 5.5 H14.6 M10.3 1.2 L14.9 5.5 L10.3 9.8" />
            </svg>
          </a>
          <a className="cta cta-ghost" href="/models">
            Explore Models
          </a>
        </div>
        <ProviderMarquee />
      </main>

      <ModelSwitchboard models={models} />

      {/* Showcase / Tools Section */}
      <section className="showcase">
        <div className="tools-grid">
          <div className="tool-card tool-card-plain">
            <span className="tool-card-badge">API</span>
            <h3 className="tool-card-title">One API</h3>
            <p className="tool-card-desc">
              OpenAI-compatible. Point an existing SDK at 000 Labs and keep the same code.
            </p>
          </div>
          <div className="tool-card tool-card-plain">
            <span className="tool-card-badge">Credits</span>
            <h3 className="tool-card-title">One balance</h3>
            <p className="tool-card-desc">
              Buy credits once. Chat, coding, image, video, and audio all draw from that wallet.
            </p>
          </div>
          <div className="tool-card tool-card-plain">
            <span className="tool-card-badge">Pricing</span>
            <h3 className="tool-card-title">Price on every model</h3>
            <p className="tool-card-desc">
              Prompt and completion price per million, plus the free models, before anyone calls.
            </p>
          </div>
          <div className="tool-card tool-card-plain">
            <span className="tool-card-badge">Console</span>
            <h3 className="tool-card-title">Keys, limits, and logs</h3>
            <p className="tool-card-desc">
              Name a key, cap its spend, allow specific models, and see each request.
            </p>
          </div>
        </div>
      </section>

      <section className="gate">
        <div className="gate-wrap">
          <p className="gate-kicker">API</p>
          <h2 className="gate-title">Works with the OpenAI SDK</h2>
          <p className="gate-lead">
            Change the base URL and the key. The rest of your app stays the same.
          </p>
          <Snippet />
        </div>
      </section>

      <section className="gate">
        <div className="gate-wrap">
          <p className="gate-kicker">Models</p>
          <h2 className="gate-title">Chat, code, image, video, and audio</h2>
          <p className="gate-lead">
            Every model lists its prompt price and completion price per million tokens.
          </p>
          <div className="cat-row">
            {CATEGORIES.map((c) => (
              <Link key={c.label} className="cat-link" to="/models" search={c.search}>
                {c.label}
              </Link>
            ))}
          </div>
          {featured.length > 0 && (
            <div className="spot-grid">
              {featured.map((m) => (
                <SpotCard key={m.id} model={m} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="gate">
        <div className="gate-wrap">
          <p className="gate-kicker">Start</p>
          <h2 className="gate-title">Three steps</h2>
          <div className="steps">
            <div className="step">
              <p className="step-num">01</p>
              <h3>Create a key</h3>
              <p>
                <Link to="/auth">Sign up</Link> and name a key in the dashboard.
              </p>
            </div>
            <div className="step">
              <p className="step-num">02</p>
              <h3>Add credits</h3>
              <p>
                <Link to="/credits">Buy credits once.</Link> Every model draws from that balance.
              </p>
            </div>
            <div className="step">
              <p className="step-num">03</p>
              <h3>Point your app at the endpoint</h3>
              <p>
                Set the base URL to {API_BASE_URL}. The <Link to="/docs">docs</Link> have the SDK
                snippets.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="gate">
        <div className="gate-wrap">
          <p className="gate-kicker">Console</p>
          <h2 className="gate-title">Everything in one account</h2>
          <div className="console-grid">
            <Link className="console-card" to="/models">
              <h3>Models</h3>
              <p>Browse the catalog, copy an ID, and open a model in the playground.</p>
            </Link>
            <Link className="console-card" to="/playground">
              <h3>Playground</h3>
              <p>Chat with a model, or compare two side by side.</p>
            </Link>
            <Link className="console-card" to="/keys">
              <h3>API keys</h3>
              <p>Set a spend cap, an expiration, and which models a key can call.</p>
            </Link>
            <Link className="console-card" to="/usage">
              <h3>Usage</h3>
              <p>See requests, tokens, and spend for each key.</p>
            </Link>
          </div>
        </div>
      </section>

      <section className="gate" id="pricing">
        <div className="gate-wrap">
          <p className="gate-kicker">Pricing</p>
          <h2 className="gate-title">Pay for the tokens you use</h2>
          <div className="price-grid">
            <div className="price-card">
              <h3>Pay as you go</h3>
              <p>Credits, not a subscription. Buy any amount from $1.</p>
            </div>
            <div className="price-card">
              <h3>One wallet</h3>
              <p>Chat, coding, image, video, and audio share the same balance.</p>
            </div>
            <div className="price-card">
              <h3>No seat fee</h3>
              <p>The prompt and completion price on the model is what you pay.</p>
            </div>
          </div>
          <div className="cta-row gate-cta">
            <Link className="cta" to="/credits">
              Add credits
              <svg className="arrow" viewBox="0 0 16 11">
                <path d="M0 5.5 H14.6 M10.3 1.2 L14.9 5.5 L10.3 9.8" />
              </svg>
            </Link>
            <Link className="cta cta-ghost" to="/docs">
              Read the docs
            </Link>
          </div>
        </div>
      </section>

      <section className="gate">
        <div className="gate-wrap">
          <div className="offer">
            <div>
              <p className="gate-kicker">White label</p>
              <h2 className="gate-title">Want this under your own brand?</h2>
              <p className="gate-lead">Your domain, your name, your prices.</p>
            </div>
            <Link className="cta cta-ghost" to="/white-label">
              See white label
            </Link>
          </div>
        </div>
      </section>

      {/* Interactive Chat Section */}
      <section className="black-section">
        <div className="chat-wrap">
          <div className="chat-container">
            <div className="chat-glow" />
            <div className="chat-inner">
              {selectedFiles.length > 0 && (
                <div className="chat-attachments">
                  {selectedFiles.map((file, idx) => (
                    <span className="file-badge" key={idx}>
                      📄 {file.name}
                      <button onClick={() => removeFile(idx)}>✕</button>
                    </span>
                  ))}
                </div>
              )}
              <textarea
                ref={textareaRef}
                className="chat-textarea"
                placeholder="Ask anything, or drop files…"
                rows={3}
                value={chatInput}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
              />
              <div className="chat-toolbar">
                <div className="chat-toolbar-left">
                  <button
                    className="chat-btn"
                    aria-label="Attach files"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84L9.41 17.41a2 2 0 0 1-2.83-2.83L15.07 6.1" />
                    </svg>
                  </button>
                  <button
                    className="chat-btn"
                    aria-label="Attach images"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                      <circle cx="9" cy="9" r="2" />
                      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                    </svg>
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    multiple
                    accept="image/*,application/pdf,text/*"
                    hidden
                    onChange={handleFileChange}
                  />
                </div>
                <div className="chat-toolbar-right">
                  <div className="model-select">
                    <button
                      className={`model-btn ${isModelMenuOpen ? "active" : ""}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsModelMenuOpen(!isModelMenuOpen);
                      }}
                    >
                      <span>{selectedModel.icon}</span>
                      <span>{selectedModel.label}</span>
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </button>
                    <div className={`model-menu ${isModelMenuOpen ? "active" : ""}`}>
                      <button
                        className={`model-option ${selectedModel.id === "fast" ? "active" : ""}`}
                        onClick={() => selectModel({ id: "fast", label: "Fast", icon: "🚀" })}
                      >
                        <span>🚀</span>
                        <div>
                          <div>Fast</div>
                          <small>Snappiest replies</small>
                        </div>
                      </button>
                      <button
                        className={`model-option ${selectedModel.id === "thinking" ? "active" : ""}`}
                        onClick={() =>
                          selectModel({ id: "thinking", label: "Thinking", icon: "💡" })
                        }
                      >
                        <span>💡</span>
                        <div>
                          <div>Thinking</div>
                          <small>Step by step reasoning</small>
                        </div>
                      </button>
                      <button
                        className={`model-option ${selectedModel.id === "pro" ? "active" : ""}`}
                        onClick={() => selectModel({ id: "pro", label: "Pro", icon: "✨" })}
                      >
                        <span>✨</span>
                        <div>
                          <div>Pro</div>
                          <small>Top quality with multimodal</small>
                        </div>
                      </button>
                    </div>
                  </div>
                  <button
                    className="send-btn"
                    disabled={!chatInput.trim() && selectedFiles.length === 0}
                    onClick={handleSend}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m5 12 7-7 7 7" />
                      <path d="M12 19V5" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        className="black-section"
        style={{
          paddingTop: 120,
          paddingBottom: 120,
          borderTop: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <div className="tools-grid">
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <Link className="brand" to="/" style={{ position: "static", transform: "none" }}>
              <svg
                viewBox="0 0 23 17"
                aria-hidden="true"
                style={{ width: "calc(var(--u) * 23)", height: "calc(var(--u) * 17)" }}
              >
                <path d="M8.15 0.9 L4.55 0.9 L0.5 9.3 L4.1 9.3 Z" />
                <path d="M17.0 0 L13.4 0 L6.15 16.4 L9.75 16.4 Z" />
                <path d="M22.9 0 L19.3 0 L15.0 7.6 L18.6 7.6 Z" />
                <path d="M22.6 6.9 L19.0 6.9 L14.05 16.4 L17.65 16.4 Z" />
              </svg>
              <span>000labs.XYZ</span>
            </Link>
            <p style={{ color: "var(--sub)" }}>One API, one balance, 1,000+ models.</p>
          </div>
          <nav style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <h4 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>Product</h4>
            <Link to="/models" style={{ color: "var(--sub)" }}>
              Models
            </Link>
            <Link to="/playground" style={{ color: "var(--sub)" }}>
              Playground
            </Link>
            <Link to="/docs" style={{ color: "var(--sub)" }}>
              Docs
            </Link>
            <Link to="/free-models" style={{ color: "var(--sub)" }}>
              Free
            </Link>
            <Link to="/white-label" style={{ color: "var(--sub)" }}>
              White Label
            </Link>
          </nav>
          <nav style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <h4 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>Company</h4>
            <Link to="/about" style={{ color: "var(--sub)" }}>
              About
            </Link>
            <Link to="/contact" style={{ color: "var(--sub)" }}>
              Contact
            </Link>
            <Link to="/terms" style={{ color: "var(--sub)" }}>
              Terms
            </Link>
          </nav>
          <nav style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <h4 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>Account</h4>
            <Link to="/auth" style={{ color: "var(--sub)" }}>
              Log in
            </Link>
            <Link to="/auth" style={{ color: "var(--sub)" }}>
              Sign up
            </Link>
            <Link to="/dashboard" style={{ color: "var(--sub)" }}>
              Dashboard
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
