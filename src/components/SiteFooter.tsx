import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <>
      <style>{`
        .site-footer.black-section {
          position: relative;
          z-index: 2;
          min-height: 100vh;
          background: #000;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          color: #fff;
          padding: 160px 24px 0;
          overflow: hidden;
        }

        .site-footer .tools-grid {
          max-width: 1400px;
          margin: 0 auto;
          padding-bottom: 80px;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 32px;
          width: 100%;
        }

        .site-footer .wordmark {
          width: 100%;
          text-align: center;
          font-family: "JetBrains Mono", system-ui, -apple-system, sans-serif;
          font-weight: 700;
          font-size: 22vw;
          line-height: 0.78;
          letter-spacing: -0.04em;
          user-select: none;
          margin: 0;
          padding: 0;
          transform: translateY(0.12em);
          background: linear-gradient(
            to bottom,
            #ffffff 0%,
            rgba(255, 255, 255, 0.55) 45%,
            rgba(255, 255, 255, 0.12) 80%,
            transparent 100%
          );
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          color: transparent;
        }

        .site-footer .brand {
          position: static;
          transform: none;
          display: flex;
          align-items: center;
          gap: calc(var(--u) * 5);
          font-size: calc(var(--u) * 23);
          font-family: "JetBrains Mono", system-ui, -apple-system, sans-serif;
          font-weight: 500;
          letter-spacing: 0.12em;
          white-space: nowrap;
          color: #ffffff;
        }

        .site-footer .brand svg {
          width: calc(var(--u) * 23);
          height: calc(var(--u) * 17);
          fill: #fff;
        }

        .site-footer a {
          text-decoration: none;
        }

        @media (max-width: 1023px) {
          .site-footer .tools-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .site-footer .brand {
            font-size: calc(var(--u) * 19);
          }
        }

        @media (max-width: 599px) {
          .site-footer .tools-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
      <footer
        className="site-footer black-section"
        style={{
          paddingTop: 120,
          paddingBottom: 0,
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
              <span>Almost Human</span>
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
            <Link to="/privacy" style={{ color: "var(--sub)" }}>
              Privacy Policy
            </Link>
            <Link to="/cookie-policy" style={{ color: "var(--sub)" }}>
              Cookie Policy
            </Link>
            <Link to="/data-policy" style={{ color: "var(--sub)" }}>
              Data Policy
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
        <div className="wordmark" aria-hidden="true">
          Almost Human
        </div>
      </footer>
    </>
  );
}
