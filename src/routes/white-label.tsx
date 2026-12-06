import { createFileRoute, Link } from "@tanstack/react-router";
import { AppTopBar } from "@/components/AppTopBar";

export const Route = createFileRoute("/white-label")({
  head: () => ({
    meta: [
      { title: "White Label AI Provider — 000 Labs" },
      {
        name: "description",
        content:
          "Stop renting AI. Own the lab — we clone our white-label AI gateway, connect your Stripe, and hand you the keys for $59.",
      },
      { property: "og:title", content: "White Label AI Provider — 000 Labs" },
      {
        property: "og:description",
        content:
          "Stop renting AI. Own the lab — we clone our white-label AI gateway, connect your Stripe, and hand you the keys for $59.",
      },
    ],
  }),
  component: WhiteLabelPage,
});

function WhiteLabelPage() {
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
        .hero {
          position: relative;
          z-index: 1;
          height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: flex-end;
          text-align: left;
          padding: 0 6vw 14vh;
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
          margin: 0;
          font-size: calc(var(--u) * 46.8);
          font-weight: 424;
          letter-spacing: 0.01em;
          line-height: 1.07;
          color: #ffffff;
        }

        .title span { display: block; color: #ffffff; }
        .title span.dim { color: rgba(255, 255, 255, 0.5); }

        .sub {
          margin: calc(var(--u) * 25) 0 0;
          max-width: 560px;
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
          align-items: flex-start;
          justify-content: flex-start;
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

        @media (max-width: 1023px) {
          .hero { padding: 0 22px 12vh; }
          .title { font-size: calc(var(--u) * 33); line-height: 1.12; margin-top: 0; }
          .sub { font-size: calc(var(--u) * 17); margin-top: 20px; }
          .cta-row { margin-top: 30px; }
          .cta { font-size: calc(var(--u) * 17); padding: 15px 22px; }
        }

        @media (max-width: 599px) {
          .hero { padding: 0 26px 12vh; }
          .title { font-size: calc(var(--u) * 32); margin-top: 0; }
          .sub { font-size: calc(var(--u) * 16); }
          .cta-row { margin-top: 26px; }
          .cta { font-size: calc(var(--u) * 16.5); padding: 15px 22px; }
        }
      `}</style>

      <main className="hero" id="home">
        <h1 className="title">
          <span className="dim">Stop Renting AI.</span>
          <span>Own the Lab.</span>
        </h1>
        <p className="sub">
          <span>
            Why pay hundreds a month when you could be making money like the big AI providers, and
            running your own apps for pennies? We clone our white-label AI gateway, connect your
            Stripe, and hand you the keys for $59.
          </span>
        </p>
        <div className="cta-row">
          <a className="cta" href="#pricing">
            Get the keys
            <svg className="arrow" viewBox="0 0 16 11">
              <path d="M0 5.5 H14.6 M10.3 1.2 L14.9 5.5 L10.3 9.8" />
            </svg>
          </a>
          <a className="cta cta-ghost" href="/models">
            Explore Models
          </a>
        </div>
      </main>
    </div>
  );
}
