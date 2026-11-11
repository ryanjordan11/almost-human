import React, { useState, useEffect, useRef } from "react";

export default function App() {
  const [activePage, setActivePage] = useState(null);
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

  // Auto-resize textarea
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

  // Close dropdown on outside click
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
          --nav: #fbfdff;
          --foot: #f4f8fd;
          --hair: rgba(196, 214, 232, 0.72);
          --chev: rgba(214, 232, 250, 0.9);
          --veil: 6, 10, 18;
          --gold: #ffe2b2;
          --blue: #96c4f4;
          --u: min(max(calc(100vw / 1536), calc(100vh / 1024)), calc(100vh / 910));
          --blur: calc(var(--u) * 26);
          --glow: calc(var(--u) * 34);
          --hairline: max(1px, calc(var(--u) * 1.6));
        }

        * {
          box-sizing: border-box;
        }

        html, body {
          height: 100%;
          margin: 0;
          background: #02060f;
          color: var(--ink);
          overflow-x: hidden;
        }

        body {
          font-family: 'Sora', system-ui, -apple-system, 'Segoe UI', sans-serif;
          -webkit-font-smoothing: antialiased;
          text-rendering: geometricPrecision;
        }

        a {
          color: #ffffff;
          text-decoration: none;
        }

        button {
          font: inherit;
          color: inherit;
        }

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
          left: calc(var(--u) * 0);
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

        .nav a:hover {
          opacity: 0.65;
        }

        .login {
          margin-left: calc(var(--u) * 22);
          display: flex;
          gap: calc(var(--u) * 10);
          align-items: center;
          color: #ffffff !important;
        }

        .navarrow, .arrow {
          fill: none;
          stroke: #fff;
          stroke-linecap: round;
          stroke-linejoin: round;
        }

        .navarrow {
          width: calc(var(--u) * 10);
        }

        .pill {
          border: var(--hairline) solid var(--hair);
          border-radius: 999px;
          padding: calc(var(--u) * 13) calc(var(--u) * 20);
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

        .title {
          margin: calc(var(--u) * -30) 0 0;
          font-size: calc(var(--u) * 46.8);
          font-weight: 424;
          letter-spacing: 0.01em;
          line-height: 1.07;
          color: #ffffff;
        }

        .title span {
          display: block;
          color: #ffffff;
        }

        .sub {
          margin: calc(var(--u) * 25) 0 0;
          color: var(--sub);
          font-size: calc(var(--u) * 24.6);
          font-weight: 446;
          line-height: 1.25;
        }

        .sub span {
          display: block;
        }

        .cta {
          position: relative;
          margin-top: calc(var(--u) * 55);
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

        .arrow {
          width: calc(var(--u) * 16);
          stroke-width: 1.6;
        }

        .feats {
          display: flex;
          gap: calc(var(--u) * 55);
          padding: 0;
          margin: calc(var(--u) * 125) 0 0;
          list-style: none;
        }

        .feats li {
          display: flex;
          align-items: center;
          gap: calc(var(--u) * 12);
          color: #e2ebf5;
          font-size: calc(var(--u) * 14.6);
          font-weight: 534;
        }

        .chev {
          width: calc(var(--u) * 9);
          height: calc(var(--u) * 17);
          fill: none;
          stroke: var(--chev);
          stroke-width: 1.75;
        }

        .rule {
          position: absolute;
          bottom: calc(var(--u) * 175);
          width: 1px;
          height: calc(var(--u) * 57);
          background: #cad8e4;
        }

        .foot {
          position: fixed;
          z-index: 2;
          bottom: calc(var(--u) * 75);
          left: 50%;
          transform: translateX(-50%);
          font-size: calc(var(--u) * 15);
          color: #f4f8fd;
          white-space: nowrap;
        }

        /* Showcase / Tools Section */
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
          padding: 0;
        }

        /* Animated Tool Cards */
        .tool-card {
          position: relative;
          border-radius: 8px;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.12);
          background: radial-gradient(circle at 50% 0%, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.01) 75%);
          backdrop-filter: blur(16px) saturate(180%);
          -webkit-backdrop-filter: blur(16px) saturate(180%);
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.15);
          min-height: 420px;
          padding: 32px 28px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          opacity: 0;
          transform: translateY(40px);
          transition: transform 0.8s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.3s ease, box-shadow 0.3s ease;
        }

        /* Scroll Reveal State */
        .tool-card.visible {
          opacity: 1;
          transform: translateY(0);
        }

        /* Sequential glowing border animation */
        .tool-card::after {
          content: '';
          position: absolute;
          inset: -1px;
          border-radius: 8px;
          padding: 1px;
          background: linear-gradient(90deg, transparent 0%, rgba(150, 196, 244, 0.9) 50%, transparent 100%);
          -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.5s ease;
        }

        .tool-card.border-pulse::after {
          animation: borderTrace 2.5s ease-in-out infinite;
          opacity: 1;
        }

        @keyframes borderTrace {
          0% {
            background: linear-gradient(0deg, transparent 0%, rgba(150, 196, 244, 0.9) 50%, transparent 100%);
          }
          25% {
            background: linear-gradient(90deg, transparent 0%, rgba(150, 196, 244, 0.9) 50%, transparent 100%);
          }
          50% {
            background: linear-gradient(180deg, transparent 0%, rgba(150, 196, 244, 0.9) 50%, transparent 100%);
          }
          75% {
            background: linear-gradient(270deg, transparent 0%, rgba(150, 196, 244, 0.9) 50%, transparent 100%);
          }
          100% {
            background: linear-gradient(360deg, transparent 0%, rgba(150, 196, 244, 0.9) 50%, transparent 100%);
          }
        }

        /* Hover Interactive Effects */
        .tool-card:hover {
          border-color: rgba(150, 196, 244, 0.5);
          transform: translateY(-8px) scale(1.02) !important;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.7), 0 0 30px rgba(150, 196, 244, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.3);
        }

        .tool-card-badge {
          display: inline-block;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: var(--gold);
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

        /* Black Section (Chat) */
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
          background: conic-gradient(from 0deg, #3b82f6, #a855f7, #eab308, #3b82f6);
          filter: blur(12px);
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .chat-container:hover .chat-glow {
          opacity: 0.75;
        }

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
          position: relative;
          z-index: 2;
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
          font-size: 14px;
          line-height: 1;
          padding: 0;
        }

        .file-badge button:hover {
          color: #fff;
        }

        .chat-textarea {
          position: relative;
          z-index: 2;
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

        .chat-textarea::placeholder {
          color: rgba(255, 255, 255, 0.4);
        }

        .chat-toolbar {
          position: relative;
          z-index: 2;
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

        .model-select {
          position: relative;
        }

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
          font: inherit;
          font-size: 13px;
          cursor: pointer;
          transition: all 0.15s;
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

        .model-menu.active {
          display: block;
        }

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
          font: inherit;
        }

        .model-option:hover {
          background: rgba(255, 255, 255, 0.08);
        }

        .model-option.active {
          background: rgba(255, 255, 255, 0.1);
        }

        .model-option div {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .model-option small {
          color: rgba(255, 255, 255, 0.4);
          font-size: 11px;
        }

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
          transition: all 0.15s;
        }

        .send-btn:disabled {
          background: rgba(255, 255, 255, 0.1);
          color: rgba(255, 255, 255, 0.3);
          cursor: not-allowed;
        }

        .send-btn:not(:disabled):hover {
          background: #b91c1c;
        }

        /* Overlay Modal Pages */
        .page {
          position: fixed;
          inset: 0;
          z-index: 20;
          display: none;
          overflow: auto;
          background: linear-gradient(180deg, rgba(2, 6, 15, 0.96), rgba(5, 12, 25, 0.98));
          padding: calc(var(--u) * 150) max(6vw, calc(var(--u) * 220)) calc(var(--u) * 80);
          backdrop-filter: blur(20px);
        }

        .page.active {
          display: block;
        }

        .page h1 {
          max-width: 900px;
          margin: 0 0 22px;
          font-size: clamp(36px, 5vw, 78px);
          line-height: 1.05;
          font-weight: 424;
        }

        .page h2 {
          font-size: clamp(25px, 3vw, 44px);
          line-height: 1.1;
          font-weight: 500;
          margin: 0 0 18px;
        }

        .page p, .page li {
          color: #b8c1d0;
          font-size: clamp(16px, 1.3vw, 21px);
          line-height: 1.65;
        }

        .page p {
          max-width: 850px;
        }

        .eyebrow {
          color: var(--gold);
          font-size: 13px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          font-weight: 600;
        }

        .grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 18px;
          margin-top: 45px;
        }

        .card {
          padding: 26px;
          border: 1px solid rgba(196, 214, 232, 0.22);
          border-radius: 20px;
          background: linear-gradient(135deg, rgba(255, 226, 178, 0.06), rgba(150, 196, 244, 0.05));
          backdrop-filter: blur(18px);
        }

        .card h3 {
          margin: 0 0 10px;
          font-size: 19px;
          font-weight: 500;
        }

        .card p {
          font-size: 15px;
          margin: 0;
          line-height: 1.55;
        }

        .list {
          columns: 3;
          padding: 0;
          margin: 25px 0;
          list-style: none;
        }

        .list li {
          break-inside: avoid;
          font-size: 15px;
          padding: 8px 0;
        }

        .price {
          font-size: clamp(42px, 6vw, 82px);
          font-weight: 500;
          color: #fff;
        }

        .price small {
          font-size: 18px;
          color: #a2a9b8;
        }

        .page .cta {
          margin-top: 28px;
        }

        .close {
          position: fixed;
          right: 32px;
          top: 28px;
          z-index: 22;
          border: 1px solid var(--hair);
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.06);
          color: #ffffff;
          padding: 10px 17px;
          cursor: pointer;
        }

        .burger {
          display: none;
        }

        @media (max-width: 1199px) {
          :root {
            --u: min(calc(100vw / 430), calc(100vh / 860));
          }
          .bar {
            width: calc(100% - 44px);
            height: auto;
            top: 24px;
          }
          .brand {
            position: static;
            transform: none;
            font-size: calc(var(--u) * 19);
          }
          .nav {
            display: none;
          }
          .burger {
            display: flex;
            margin-left: auto;
            width: 44px;
            height: 32px;
            border: 1px solid var(--hair);
            border-radius: 999px;
            align-items: center;
            justify-content: center;
            background: rgba(255, 255, 255, 0.05);
            cursor: pointer;
          }
          .burger svg {
            width: 20px;
            fill: none;
            stroke: #fff;
            stroke-width: 1.4;
          }
          .tools-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .hero {
            padding: 0 22px;
          }
          .title {
            font-size: calc(var(--u) * 33);
            line-height: 1.12;
            max-width: 15ch;
          }
          .sub {
            font-size: calc(var(--u) * 17);
            line-height: 1.35;
            margin-top: 20px;
          }
          .cta {
            margin-top: 30px;
            font-size: calc(var(--u) * 17);
            padding: 15px 22px;
          }
          .feats {
            display: grid;
            grid-template-columns: repeat(2, max-content);
            gap: 16px 22px;
            margin-top: 65px;
          }
          .feats li {
            font-size: calc(var(--u) * 13);
          }
          .rule {
            bottom: 105px;
            height: 33px;
          }
          .foot {
            bottom: 28px;
            font-size: 13px;
          }
          .page {
            padding: 110px 7vw 50px;
          }
          .grid {
            grid-template-columns: 1fr 1fr;
          }
          .list {
            columns: 2;
          }
          .close {
            top: 18px;
            right: 18px;
          }
        }

        @media (max-width: 599px) {
          :root {
            --u: min(calc(100vw / 360), calc(100vh / 770), 1px);
          }
          body {
            overflow-x: hidden;
          }
          .bar {
            top: 28px;
            width: calc(100% - 52px);
          }
          .tools-grid {
            grid-template-columns: 1fr;
          }
          .hero {
            padding: 0 26px;
          }
          .title {
            font-size: calc(var(--u) * 32);
            max-width: none;
          }
          .sub {
            font-size: calc(var(--u) * 16);
          }
          .cta {
            font-size: calc(var(--u) * 16.5);
            padding: 15px 22px;
          }
          .feats {
            gap: 16px;
            margin-top: 50px;
          }
          .feats li {
            font-size: 13px;
            gap: 8px;
          }
          .foot {
            white-space: normal;
            text-align: center;
            width: 80%;
          }
          .page {
            padding: 95px 24px 45px;
          }
          .page h1 {
            font-size: 42px;
          }
          .grid, .list {
            grid-template-columns: 1fr;
            columns: 1;
          }
          .list li {
            font-size: 14px;
          }
          .page p, .page li {
            font-size: 16px;
          }
        }
      `}</style>

      {/* Video Background Art */}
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
        <a
          className="brand"
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            setActivePage(null);
          }}
        >
          <svg viewBox="0 0 23 17" aria-hidden="true">
            <path d="M8.15 0.9 L4.55 0.9 L0.5 9.3 L4.1 9.3 Z" />
            <path d="M17.0 0 L13.4 0 L6.15 16.4 L9.75 16.4 Z" />
            <path d="M22.9 0 L19.3 0 L15.0 7.6 L18.6 7.6 Z" />
            <path d="M22.6 6.9 L19.0 6.9 L14.05 16.4 L17.65 16.4 Z" />
          </svg>
          <span>000labs.XYZ</span>
        </a>

        <nav className="nav">
          <a onClick={() => setActivePage("about")}>About</a>
          <a onClick={() => setActivePage("models")}>Models</a>
          <a onClick={() => setActivePage("docs")}>Playground</a>
          <a onClick={() => setActivePage("docs")}>Docs</a>
          <a className="login" onClick={() => setActivePage("access")}>
            Log in / Request access{" "}
            <svg className="navarrow" viewBox="0 0 10 9">
              <path d="M0 4.5 H9.1 M5.4 .9 L9.2 4.5 L5.4 8.1" />
            </svg>
          </a>
          <a className="pill" onClick={() => setActivePage("dashboard")}>
            Dashboard
          </a>
        </nav>

        <label className="burger">
          <svg viewBox="0 0 22 14">
            <path d="M1 1 H21" />
            <path d="M1 7 H21" />
            <path d="M1 13 H21" />
          </svg>
        </label>
      </header>

      {/* Hero Section */}
      <main className="hero" id="home">
        <h1 className="title">
          <span>Launch Your Own AI Empire!</span>
          <span>1000+ Models. 100+ Free AI Models.</span>
          <span>We Build The System in 72 Hours!</span>
        </h1>
        <p className="sub">
          <span>Connect your apps, Sell Tokens & Start Profiting!</span>
          <span>AI Chat, Complete Dashboard, Every Top Provider!</span>
          <span>Discounted Tokens on Many Frontier Models</span>
        </p>
        <a className="cta" onClick={() => setActivePage("pricing")}>
          Get Your AI Provider for $59{" "}
          <svg className="arrow" viewBox="0 0 16 11">
            <path d="M0 5.5 H14.6 M10.3 1.2 L14.9 5.5 L10.3 9.8" />
          </svg>
        </a>
        <ul className="feats">
          <li>
            <svg className="chev" viewBox="0 0 11 20">
              <path d="M1.15 1.15 L9.6 10 L1.15 18.85" />
            </svg>
            Complete setup
          </li>
          <li>
            <svg className="chev" viewBox="0 0 11 20">
              <path d="M1.15 1.15 L9.6 10 L1.15 18.85" />
            </svg>
            Hundreds of models
          </li>
          <li>
            <svg className="chev" viewBox="0 0 11 20">
              <path d="M1.15 1.15 L9.6 10 L1.15 18.85" />
            </svg>
            Your own brand
          </li>
          <li>
            <svg className="chev" viewBox="0 0 11 20">
              <path d="M1.15 1.15 L9.6 10 L1.15 18.85" />
            </svg>
            API + dashboard
          </li>
        </ul>
        <span className="rule" />
      </main>

      {/* Showcase / Tools Section */}
      <section className="showcase">
        <div className="tools-grid">
          <ToolCard
            index={0}
            delay={0}
            badge="Infrastructure"
            title="1000+ AI Models"
            desc="Access text, code, vision, audio, and multimodal frontier models from one unified system."
          />
          <ToolCard
            index={1}
            delay={0.15}
            badge="Speed"
            title="72-Hour Turnaround"
            desc="We configure your domain, API, customer platform, and dashboard in 3 days flat."
          />
          <ToolCard
            index={2}
            delay={0.3}
            badge="White Label"
            title="Your Own Brand"
            desc="Operate with your domain, logo, pricing rules, and branded user experience."
          />
          <ToolCard
            index={3}
            delay={0.45}
            badge="Integration"
            title="OpenAI API Compatible"
            desc="Plug directly into Cursor, VS Code, JetBrains, and any application out of the box."
          />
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

      {/* Modal Page Wrappers */}
      <section className={`page ${activePage === "about" ? "active" : ""}`}>
        <button className="close" onClick={() => setActivePage(null)}>
          Back to home
        </button>
        <div className="eyebrow">The solution</div>
        <h1>We build the AI provider for you.</h1>
        <p>
          You do not receive a confusing developer toolkit. We configure the system, connect the
          model providers, apply your branding, set up your domain, prepare the customer platform,
          and hand you a finished AI-provider business.
        </p>
        <div className="grid">
          <article className="card">
            <h3>Finished, not DIY</h3>
            <p>We handle the technical setup so you can operate under your own brand.</p>
          </article>
          <article className="card">
            <h3>Built for real customers</h3>
            <p>
              Sign-up, login, chat, credits, payments, documentation, and support pages included.
            </p>
          </article>
          <article className="card">
            <h3>Room to grow</h3>
            <p>
              Launch with the core system, then add tools and capabilities as your business expands.
            </p>
          </article>
        </div>
      </section>

      <section className={`page ${activePage === "models" ? "active" : ""}`}>
        <button className="close" onClick={() => setActivePage(null)}>
          Back to home
        </button>
        <div className="eyebrow">What you get</div>
        <h1>Everything you need to operate your own AI provider.</h1>
        <div className="grid">
          <article className="card">
            <h3>Customer platform</h3>
            <p>
              Branded website, domain, sign-up, login, AI chat, agents, credits, and customer
              management.
            </p>
          </article>
          <article className="card">
            <h3>Developer platform</h3>
            <p>
              OpenAI-compatible API, API keys, documentation, quickstarts, playground, model
              directory, and pricing.
            </p>
          </article>
          <article className="card">
            <h3>Provider dashboard</h3>
            <p>
              Requests, token usage, spend, logs, customers, credits, models, analytics, and
              provider settings.
            </p>
          </article>
          <article className="card">
            <h3>100+ free options</h3>
            <p>
              Access available free models across text, coding, reasoning, image, audio, speech,
              embeddings, and developer tools.
            </p>
          </article>
          <article className="card">
            <h3>Model categories</h3>
            <p>
              Text, coding, image, video, audio, speech, reasoning, OCR, reranking, and embedding
              models.
            </p>
          </article>
          <article className="card">
            <h3>Documentation assistant</h3>
            <p>
              Let customers ask how to create keys, connect apps, use models, and manage credits.
            </p>
          </article>
        </div>
      </section>

      <section className={`page ${activePage === "docs" ? "active" : ""}`}>
        <button className="close" onClick={() => setActivePage(null)}>
          Back to home
        </button>
        <div className="eyebrow">Operate your own AI business</div>
        <h1>One provider. Every kind of AI.</h1>
        <p>
          Sell API access, credits, AI chat, agents, or specialized AI services. Choose which models
          to make available and create the customer experience your brand deserves.
        </p>
        <ul className="list">
          <li>✓ Text and chat</li>
          <li>✓ Coding and reasoning</li>
          <li>✓ Image generation</li>
          <li>✓ Video generation</li>
          <li>✓ Audio and speech</li>
          <li>✓ OpenAI-compatible API</li>
          <li>✓ Agents and workflows</li>
          <li>✓ Recommended integrations</li>
          <li>✓ Usage analytics</li>
        </ul>
        <div className="grid">
          <article className="card">
            <h3>Models from providers you know</h3>
            <p>
              Connect catalogs across OpenAI, Anthropic, Google, Qwen, DeepSeek, Meta, Mistral, xAI,
              Z.AI, and more.
            </p>
          </article>
          <article className="card">
            <h3>Use your models anywhere</h3>
            <p>
              Give customers setup instructions for Kilo, JetBrains, IntelliJ IDEA, WebStorm,
              PyCharm, VS Code, OneHub, and compatible apps.
            </p>
          </article>
          <article className="card">
            <h3>Start small</h3>
            <p>
              Customers can begin with as little as $1 in credits and test the platform before
              committing to larger usage.
            </p>
          </article>
        </div>
      </section>

      <section className={`page ${activePage === "pricing" ? "active" : ""}`}>
        <button className="close" onClick={() => setActivePage(null)}>
          Back to home
        </button>
        <div className="eyebrow">Founding launch offer</div>
        <h1>Launch your AI provider for $59.</h1>
        <div className="price">
          $59 <small>one time</small>
        </div>
        <p>
          Complete provider setup, branded website, domain and base URL configuration, connected
          model providers, AI chat, API, documentation, playground, agents, dashboard, payments,
          credits, first month of access, and basic setup support.
        </p>
        <h2>Then $9/month after the first month.</h2>
        <p>
          The monthly fee covers continued access, basic support, ongoing platform connection, and
          minor adjustments where appropriate.
        </p>
        <a className="cta" href="mailto:hello@000labs.xyz">
          Launch My AI Provider{" "}
          <svg className="arrow" viewBox="0 0 16 11">
            <path d="M0 5.5 H14.6 M10.3 1.2 L14.9 5.5 L10.3 9.8" />
          </svg>
        </a>
      </section>

      <section className={`page ${activePage === "dashboard" ? "active" : ""}`}>
        <button className="close" onClick={() => setActivePage(null)}>
          Back to home
        </button>
        <div className="eyebrow">Get started</div>
        <h1>Stop using AI platforms. Start owning one.</h1>
        <p>
          We handle the technical setup. You receive the finished platform with the model catalog,
          API, chat, agents, playground, docs, dashboard, and customer platform already prepared.
        </p>
        <a className="cta" href="mailto:hello@000labs.xyz">
          Request access{" "}
          <svg className="arrow" viewBox="0 0 16 11">
            <path d="M0 5.5 H14.6 M10.3 1.2 L14.9 5.5 L10.3 9.8" />
          </svg>
        </a>
      </section>

      <section className={`page ${activePage === "access" ? "active" : ""}`}>
        <button className="close" onClick={() => setActivePage(null)}>
          Back to home
        </button>
        <div className="eyebrow">Access</div>
        <h1>Log in or request access.</h1>
        <p>
          The customer platform, API, model catalog, agents, documentation, payments, and dashboard
          are prepared under your own brand.
        </p>
        <a className="cta" href="mailto:hello@000labs.xyz">
          Request access{" "}
          <svg className="arrow" viewBox="0 0 16 11">
            <path d="M0 5.5 H14.6 M10.3 1.2 L14.9 5.5 L10.3 9.8" />
          </svg>
        </a>
      </section>
    </div>
  );
}

// Sub-component for scroll-revealed Tool Card with Sequential Border Glow
function ToolCard({ index, delay, badge, title, desc }) {
  const [isVisible, setIsVisible] = useState(false);
  const [isPulsing, setIsPulsing] = useState(false);
  const cardRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.2 },
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Sequential border pulse loop across cards
  useEffect(() => {
    const totalDuration = 6000; // 6 sec cycle across 4 cards
    const cardStep = totalDuration / 4;

    const interval = setInterval(() => {
      const now = Date.now() % totalDuration;
      const activeIdx = Math.floor(now / cardStep);
      setIsPulsing(activeIdx === index);
    }, 200);

    return () => clearInterval(interval);
  }, [index]);

  return (
    <div
      ref={cardRef}
      className={`tool-card ${isVisible ? "visible" : ""} ${isPulsing ? "border-pulse" : ""}`}
      style={{ transitionDelay: `${delay}s` }}
    >
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span className="tool-card-badge">{badge}</span>
        </div>
        <h3 className="tool-card-title">{title}</h3>
        <p className="tool-card-desc">{desc}</p>
      </div>
      <div
        style={{
          paddingTop: "20px",
          borderTop: "1px solid rgba(255,255,255,0.06)",
          fontSize: "13px",
          color: "rgba(255,255,255,0.4)",
          display: "flex",
          alignItems: "center",
          gap: "6px",
        }}
      >
        <span>Explore feature</span>
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="m9 18 6-6-6-6" />
        </svg>
      </div>
    </div>
  );
}
