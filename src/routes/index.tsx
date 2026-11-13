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

export const Route = createFileRoute("/")({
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
          {p.icon ? (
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

function Index() {
  const [chatInput, setChatInput] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isModelMenuOpen, setIsModelMenuOpen] = useState(false);
  const [isNavOpen, setIsNavOpen] = useState(false);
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
      <style>{`
        @font-face {
          font-family: 'Sora';
          src: url('https://fonts.gstatic.com/s/sora/v12/x0bV2EZ-Hu5j4vh52g.ttf') format('truetype');
          font-weight: 100 900;
          font-style: normal;
          font-display: block;
        }

        :root {
          --ink: #fff;
          --sub: #a2a9b8;
          --hair: rgba(196, 214, 232, 0.72);
          --veil: 6, 10, 18;
          --u: min(max(calc(100vw / 1536), calc(100vh / 1024)), calc(100vh / 910));
          --blur: calc(var(--u) * 26);
          --glow: calc(var(--u) * 34);
          --hairline: max(1px, calc(var(--u) * 1.6));
        }

        * { box-sizing: border-box; }

        html, body {
          height: 100%;
          margin: 0;
          background: #02060f;
          color: var(--ink);
          overflow-x: hidden;
          font-family: 'Sora', system-ui, -apple-system, sans-serif;
          -webkit-font-smoothing: antialiased;
        }

        a { color: #ffffff; text-decoration: none; }
        button { font: inherit; color: inherit; }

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

        .bar {
          position: fixed;
          z-index: 10;
          top: 0;
          left: 50%;
          width: min(100% - 44px, calc(var(--u) * 1536));
          height: calc(var(--u) * 120);
          transform: translateX(-50%);
          display: flex;
          align-items: center;
        }

        .brand {
          position: absolute;
          left: 0;
          top: 50%;
          transform: translateY(-50%);
          display: flex;
          align-items: center;
          gap: calc(var(--u) * 7);
          font-size: calc(var(--u) * 22);
          font-weight: 500;
          letter-spacing: 0.12em;
          white-space: nowrap;
          color: #ffffff;
        }

        .brand svg {
          width: calc(var(--u) * 23);
          height: calc(var(--u) * 17);
          fill: #fff;
        }

        .nav {
          margin-left: auto;
          display: flex;
          align-items: center;
          gap: calc(var(--u) * 28);
          font-size: calc(var(--u) * 13.5);
          font-weight: 506;
        }

        .nav a {
          color: #ffffff !important;
          opacity: 0.94;
          cursor: pointer;
        }

        .nav a:hover { opacity: 0.65; }

        .navarrow, .arrow {
          fill: none;
          stroke: #fff;
          stroke-linecap: round;
          stroke-linejoin: round;
        }

        .navarrow { width: calc(var(--u) * 10); }

        .hamburger {
          display: none;
          width: 40px;
          height: 40px;
          border-radius: 10px;
          border: 1px solid rgba(255, 255, 255, 0.15);
          background: rgba(255, 255, 255, 0.06);
          color: #fff;
          cursor: pointer;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          gap: 5px;
          padding: 0 8px;
        }
        .hamburger span {
          display: block;
          width: 18px;
          height: 2px;
          background: #fff;
          border-radius: 2px;
          transition: transform 0.2s, opacity 0.2s;
        }
        .hamburger.open span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
        .hamburger.open span:nth-child(2) { opacity: 0; }
        .hamburger.open span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }

        .nav.open {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 16px;
          position: absolute;
          top: calc(100% + 12px);
          left: 0;
          right: 0;
          margin-left: 0;
          padding: 20px 24px;
          background: rgba(2, 6, 15, 0.97);
          backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 14px;
          box-shadow: 0 20px 50px -12px rgba(0, 0, 0, 0.7);
        }
        .nav.open .pill { width: 100%; justify-content: center; }

        .pill {
          border: var(--hairline) solid var(--hair);
          border-radius: 6px;
          padding: calc(var(--u) * 7) calc(var(--u) * 16);
          font-weight: 581;
          color: #ffffff !important;
          white-space: nowrap;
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

        .logo-item svg {
          width: calc(var(--u) * 22);
          height: calc(var(--u) * 22);
          fill: #ffffff;
          flex-shrink: 0;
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

        @media (max-width: 1199px) {
          :root { --u: min(calc(100vw / 430), calc(100vh / 860)); }
          .bar { width: calc(100% - 44px); top: 12px; height: calc(var(--u) * 72); }
          .brand { position: static; transform: none; font-size: calc(var(--u) * 19); }
          .nav { display: none; }
          .hamburger { display: flex; margin-left: auto; }
          .tools-grid { grid-template-columns: repeat(2, 1fr); }
          .hero { padding: 0 22px; padding-top: 16vh; }
          .title { font-size: calc(var(--u) * 33); line-height: 1.12; margin-top: 0; }
          .sub { font-size: calc(var(--u) * 17); margin-top: 20px; }
          .cta-row { margin-top: 30px; }
          .cta { font-size: calc(var(--u) * 17); padding: 15px 22px; }
        }

        @media (max-width: 599px) {
          :root { --u: min(calc(100vw / 360), calc(100vh / 770), 1px); }
          .bar { top: 10px; width: calc(100% - 52px); height: calc(var(--u) * 64); }
          .tools-grid { grid-template-columns: 1fr; }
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

      {/* Header Bar */}
      <header className="bar">
        <Link className="brand" to="/">
          <svg viewBox="0 0 23 17" aria-hidden="true">
            <path d="M8.15 0.9 L4.55 0.9 L0.5 9.3 L4.1 9.3 Z" />
            <path d="M17.0 0 L13.4 0 L6.15 16.4 L9.75 16.4 Z" />
            <path d="M22.9 0 L19.3 0 L15.0 7.6 L18.6 7.6 Z" />
            <path d="M22.6 6.9 L19.0 6.9 L14.05 16.4 L17.65 16.4 Z" />
          </svg>
          <span>000labs.XYZ</span>
        </Link>

        <nav className={`nav ${isNavOpen ? "open" : ""}`}>
          <Link to="/models" onClick={() => setIsNavOpen(false)}>Models</Link>
          <Link to="/playground" onClick={() => setIsNavOpen(false)}>Playground</Link>
          <Link to="/docs" onClick={() => setIsNavOpen(false)}>Docs</Link>
          <Link className="pill" to="/dashboard" onClick={() => setIsNavOpen(false)}>
            Dashboard
          </Link>
        </nav>

        <button
          className={`hamburger ${isNavOpen ? "open" : ""}`}
          aria-label="Toggle menu"
          aria-expanded={isNavOpen}
          onClick={() => setIsNavOpen(!isNavOpen)}
        >
          <span />
          <span />
          <span />
        </button>
      </header>

      {/* Hero Section */}
      <main className="hero" id="home">
        <h1 className="title">
          <span>One AI Gateway. 1,000+ AI Models.</span>
        </h1>
        <p className="sub">
          <span>Buy Credits Once And Access Chat, Coding, Image, Video, Audio, And More Through One Platform And One API.</span>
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

      {/* Showcase / Tools Section */}
      <section className="showcase">
        <div className="tools-grid">
          <div className="tool-card">
            <div className="tool-card-content">
              <h3 className="tool-card-title">Your Own AI Like OpenAI — $59</h3>
              <div className="tool-card-list">
                <div className="tool-card-item">• White-labeled AI provider under your brand</div>
                <div className="tool-card-item">• Your own ChatGPT-like interface</div>
                <div className="tool-card-item">• $59 setup, $9/month after that</div>
                <div className="tool-card-footer">Stop paying the big companies. Get your own AI.</div>
              </div>
              <span className="tool-card-badge tool-card-badge-bottom">Platform</span>
            </div>
          </div>
          <div className="tool-card">
            <div className="tool-card-content">
              <h3 className="tool-card-title">1,000+ Models. 100+ Free.</h3>
              <div className="tool-card-list">
                <div className="tool-card-item">• Chat, coding, image, video, audio, music, voice</div>
                <div className="tool-card-item">• OpenAI, Claude, Gemini, DeepSeek, Qwen, Mistral, Meta, xAI</div>
                <div className="tool-card-item">• Hook it up to your own apps</div>
                <div className="tool-card-footer">Stop paying big bills. Get your AI for free.</div>
              </div>
              <span className="tool-card-badge tool-card-badge-bottom">Models</span>
            </div>
          </div>
          <div className="tool-card">
            <div className="tool-card-content">
              <h3 className="tool-card-title">Sell Tokens, Keep the Margin</h3>
              <div className="tool-card-list">
                <div className="tool-card-item">• Your customers buy tokens from you</div>
                <div className="tool-card-item">• You set the prices, you keep the difference</div>
                <div className="tool-card-item">• Token checkout, customer portal, usage tracking</div>
                <div className="tool-card-footer">You're the provider. You profit on every token.</div>
              </div>
              <span className="tool-card-badge tool-card-badge-bottom">Revenue</span>
            </div>
          </div>
          <div className="tool-card">
            <div className="tool-card-content">
              <h3 className="tool-card-title">Built for You in 72 Hours</h3>
              <div className="tool-card-list">
                <div className="tool-card-item">• We set up your domain, Stripe, and APIs</div>
                <div className="tool-card-item">• Your interface, your branding, your name</div>
                <div className="tool-card-item">• Ready to launch in three to four days</div>
                <div className="tool-card-footer">Form to live. That's it.</div>
              </div>
              <span className="tool-card-badge tool-card-badge-bottom">Setup</span>
            </div>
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
      <footer className="black-section" style={{ paddingTop: 120, paddingBottom: 120, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <div className="tools-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <Link className="brand" to="/" style={{ position: 'static', transform: 'none' }}>
              <svg viewBox="0 0 23 17" aria-hidden="true" style={{ width: 'calc(var(--u) * 23)', height: 'calc(var(--u) * 17)' }}>
                <path d="M8.15 0.9 L4.55 0.9 L0.5 9.3 L4.1 9.3 Z" />
                <path d="M17.0 0 L13.4 0 L6.15 16.4 L9.75 16.4 Z" />
                <path d="M22.9 0 L19.3 0 L15.0 7.6 L18.6 7.6 Z" />
                <path d="M22.6 6.9 L19.0 6.9 L14.05 16.4 L17.65 16.4 Z" />
              </svg>
              <span>000labs.XYZ</span>
            </Link>
            <p style={{ color: 'var(--sub)' }}>
              The white-label AI provider platform.
            </p>
          </div>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h4 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>Product</h4>
            <Link to="/models" style={{ color: 'var(--sub)' }}>Models</Link>
            <Link to="/playground" style={{ color: 'var(--sub)' }}>Playground</Link>
            <Link to="/docs" style={{ color: 'var(--sub)' }}>Docs</Link>
          </nav>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h4 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>Company</h4>
            <Link to="/about" style={{ color: 'var(--sub)' }}>About</Link>
            <Link to="/contact" style={{ color: 'var(--sub)' }}>Contact</Link>
            <Link to="/terms" style={{ color: 'var(--sub)' }}>Terms</Link>
          </nav>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h4 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>Account</h4>
            <Link to="/auth" style={{ color: 'var(--sub)' }}>Log in</Link>
            <Link to="/auth" style={{ color: 'var(--sub)' }}>Sign up</Link>
            <Link to="/dashboard" style={{ color: 'var(--sub)' }}>Dashboard</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
