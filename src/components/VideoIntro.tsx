import { useEffect, useRef, useState, type CSSProperties } from "react";

const STORAGE_KEY = "almost-human.intro.seen";

export function VideoIntro({ onComplete }: { onComplete: () => void }) {
  const [mounted, setMounted] = useState(false);
  const [titleReady, setTitleReady] = useState(false);
  const [showEnter, setShowEnter] = useState(false);
  const [exiting, setExiting] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const t = window.setTimeout(() => setTitleReady(true), 500);
    const t2 = window.setTimeout(() => setShowEnter(true), 2200);
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(t2);
    };
  }, [mounted]);

  const playTransitionSound = () => {
    const AudioContextClass =
      window.AudioContext ||
      (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;

    const audioContext = new AudioContextClass();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(180, now);
    oscillator.frequency.exponentialRampToValueAtTime(860, now + 0.11);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.16, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.35);
    window.setTimeout(() => void audioContext.close(), 500);
  };

  const handleEnter = () => {
    if (exiting) return;
    playTransitionSound();
    setExiting(true);
    window.setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, "true");
      onComplete();
    }, 520);
  };

  const handleSkip = () => {
    localStorage.setItem(STORAGE_KEY, "true");
    onComplete();
  };

  return (
    <div
      className={`zero-labs-stage fixed inset-0 z-[9999] h-screen w-full overflow-hidden bg-black ${
        exiting ? "zero-labs-exiting" : ""
      } ${titleReady ? "zero-labs-title-ready" : ""} zero-labs-intro-started`}
    >
      <video
        ref={videoRef}
        className="zero-labs-video zero-labs-video-primary"
        src="/almost-human-hero.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-label="Almost Human hero video"
      />
      <div
        className={`zero-labs-title ${titleReady ? "zero-labs-title-visible" : ""}`}
        aria-hidden={showEnter}
      >
        <div className="zero-labs-title-inner">
          <div className="zero-labs-kicker">
            <span className="zero-labs-kicker-line" />
            INDEPENDENT INTELLIGENCE INFRASTRUCTURE
          </div>
          <h1 aria-label="000 labs.xyz">
            {["0", "0", "0", " ", "l", "a", "b", "s", ".", "x", "y", "z"].map(
              (character, index) => (
                <span
                  className={`zero-labs-letter ${character === "." ? "zero-labs-accent" : ""}`}
                  style={{ "--letter-index": index } as CSSProperties}
                  key={`${character}-${index}`}
                >
                  {character}
                </span>
              ),
            )}
          </h1>
          <p className="zero-labs-subtitle">Deterministic Architecture</p>
          <div className="zero-labs-status">
            <span className="zero-labs-status-dot" />
            SYSTEMS ONLINE
          </div>
        </div>
      </div>
      <button
        className={`zero-labs-skip ${showEnter ? "zero-labs-skip-visible" : ""}`}
        type="button"
        onClick={handleSkip}
        aria-label="Skip video intro"
      >
        Skip
      </button>
      <button
        className={`zero-labs-continue ${showEnter ? "zero-labs-continue-visible" : ""}`}
        type="button"
        onClick={handleEnter}
        aria-hidden={!showEnter || exiting}
        tabIndex={showEnter && !exiting ? 0 : -1}
      >
        <span className="zero-labs-continue-ring" aria-hidden="true" />
        <span className="zero-labs-continue-copy">
          <span className="zero-labs-continue-label">ENTER THE LAB</span>
        </span>
        <span className="zero-labs-continue-arrow" aria-hidden="true">
          +
        </span>
      </button>
      <div className="zero-labs-scanlines" aria-hidden="true" />
      <style>{`
        .zero-labs-stage {
          position: relative;
          isolation: isolate;
        }

        .zero-labs-video {
          position: absolute;
          inset: 0;
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: opacity 700ms cubic-bezier(0.16, 1, 0.3, 1), filter 700ms ease;
        }

        .zero-labs-video-primary {
          z-index: 1;
          opacity: 1;
        }

        .zero-labs-title {
          position: absolute;
          z-index: 4;
          inset: auto 7vw 14vh;
          pointer-events: none;
          color: white;
          mix-blend-mode: screen;
          opacity: 0;
        }

        .zero-labs-title-visible { opacity: 1; }

        .zero-labs-title-inner { width: min(1050px, 86vw); }
        .zero-labs-intro-started .zero-labs-title-inner { animation: zero-labs-title-in 1.2s cubic-bezier(0.16, 1, 0.3, 1) both; }
        .zero-labs-kicker, .zero-labs-status { display: flex; align-items: center; gap: 1rem; color: #c7ff24; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: clamp(0.62rem, 1vw, 0.85rem); letter-spacing: 0.18em; line-height: 1; }
        .zero-labs-kicker-line { width: clamp(3rem, 7vw, 6rem); height: 2px; background: #c7ff24; box-shadow: 0 0 12px rgba(199, 255, 36, 0.7); }
        .zero-labs-title h1 {
          margin: 1.5rem 0 1.25rem;
          font-family: Arial, Helvetica, sans-serif;
          font-size: clamp(4.2rem, 14vw, 13rem);
          font-weight: 700;
          letter-spacing: -0.09em;
          line-height: 1;
          text-shadow: 0 0 34px rgba(255, 255, 255, 0.22);
        }

        .zero-labs-subtitle {
          margin: 0;
          color: rgba(255, 255, 255, 0.82);
          font-family: Arial, Helvetica, sans-serif;
          font-size: clamp(1rem, 2.2vw, 1.65rem);
          letter-spacing: 0.02em;
          opacity: 0;
        }

        .zero-labs-title-visible .zero-labs-subtitle { animation: zero-labs-letter-in 900ms 900ms cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .zero-labs-letter { display: inline-block; opacity: 0; animation: none; }
        .zero-labs-title-visible .zero-labs-letter { animation: zero-labs-letter-in 900ms cubic-bezier(0.16, 1, 0.3, 1) calc(180ms + var(--letter-index) * 75ms) forwards; }
        .zero-labs-accent { color: #c7ff24; text-shadow: 0 0 30px rgba(199, 255, 36, 0.9); }
        .zero-labs-status { justify-content: flex-end; color: rgba(255, 255, 255, 0.75); font-size: clamp(0.58rem, 0.9vw, 0.75rem); }
        .zero-labs-status-dot { width: 0.5rem; height: 0.5rem; border-radius: 50%; background: #c7ff24; box-shadow: 0 0 14px #c7ff24; animation: zero-labs-pulse 1.1s ease-in-out infinite; }

        .zero-labs-skip {
          position: absolute;
          z-index: 5;
          top: 7vh;
          right: 7vw;
          padding: 0.4rem 0.8rem;
          border: 1px solid rgba(199, 255, 36, 0.4);
          border-radius: 6px;
          background: rgba(5, 8, 0, 0.55);
          color: #c7ff24;
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          font-size: 0.7rem;
          letter-spacing: 0.12em;
          opacity: 0;
          cursor: pointer;
          transition: opacity 450ms ease, border-color 200ms ease;
        }

        .zero-labs-skip-visible { opacity: 1; cursor: pointer; }
        .zero-labs-skip:hover { border-color: #c7ff24; background: rgba(199, 255, 36, 0.13); }

        .zero-labs-continue {
          position: absolute;
          z-index: 5;
          right: 50%;
          bottom: 8vh;
          display: flex;
          align-items: center;
          gap: 1rem;
          min-width: 13rem;
          padding: 0.8rem 1rem 0.8rem 0.8rem;
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: 999px;
          background: rgba(5, 8, 0, 0.55);
          backdrop-filter: blur(12px);
          color: #c7ff24;
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          letter-spacing: 0.12em;
          opacity: 0;
          pointer-events: none;
          transform: translate(50%, 0.75rem);
          transition: opacity 450ms ease, transform 450ms ease, background 200ms ease;
        }

        .zero-labs-continue-visible { opacity: 1; pointer-events: auto; transform: translate(50%, 0); animation: zero-labs-control-pulse 2.4s ease-in-out infinite; }
        .zero-labs-continue:hover { border-color: #c7ff24; background: rgba(199, 255, 36, 0.13); }
        .zero-labs-continue-ring { position: relative; width: 2.2rem; height: 2.2rem; border: 1px solid rgba(199, 255, 36, 0.55); border-radius: 50%; }
        .zero-labs-continue-ring::before { content: ""; position: absolute; inset: 0.35rem; border: 1px solid #c7ff24; border-radius: 50%; animation: zero-labs-ring-spin 3s linear infinite; }
        .zero-labs-continue-ring::after { content: ""; position: absolute; inset: 0.85rem; background: #c7ff24; border-radius: 50%; box-shadow: 0 0 12px #c7ff24; }
        .zero-labs-continue-copy { display: grid; gap: 0.3rem; text-align: left; }
        .zero-labs-continue-label { font-size: 0.7rem; }
        .zero-labs-continue-arrow { margin-left: auto; color: white; font-size: 1.5rem; font-weight: 200; line-height: 0.7; }

        .zero-labs-scanlines {
          position: absolute;
          z-index: 3;
          inset: 0;
          pointer-events: none;
          opacity: 0;
          background: repeating-linear-gradient(
            to bottom,
            transparent 0,
            transparent 3px,
            rgba(255, 255, 255, 0.12) 4px,
            transparent 5px
          );
          mix-blend-mode: screen;
        }

        .zero-labs-exiting .zero-labs-video { opacity: 0; filter: brightness(2) saturate(0) contrast(1.5); }
        .zero-labs-exiting .zero-labs-title,
        .zero-labs-exiting .zero-labs-continue,
        .zero-labs-exiting .zero-labs-skip,
        .zero-labs-exiting .zero-labs-scanlines { opacity: 0; }

        @keyframes zero-labs-title-in {
          from { opacity: 0; filter: blur(18px); transform: scale(1.08); }
          to { opacity: 1; filter: blur(0); transform: scale(1); }
        }

        @keyframes zero-labs-letter-in { from { opacity: 0; filter: blur(16px); transform: translateY(0.35em) skewX(-8deg); } to { opacity: 1; filter: blur(0); transform: translateY(0) skewX(0); } }
        @keyframes zero-labs-pulse { 50% { opacity: 0.35; transform: scale(0.65); } }
        @keyframes zero-labs-ring-spin { to { transform: rotate(360deg); } }
        @keyframes zero-labs-control-pulse { 50% { box-shadow: 0 0 26px rgba(199, 255, 36, 0.16); } }

        @media (prefers-reduced-motion: reduce) {
          .zero-labs-video { transition-duration: 0ms; }
          .zero-labs-title, .zero-labs-title-inner, .zero-labs-letter, .zero-labs-subtitle, .zero-labs-status-dot, .zero-labs-continue, .zero-labs-skip { animation: none; opacity: 1; transform: none; filter: none; }
          .zero-labs-exiting .zero-labs-video { opacity: 0; }
        }
      `}</style>
    </div>
  );
}
