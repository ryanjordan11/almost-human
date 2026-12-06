import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";

export function AppTopBar() {
  const [isNavOpen, setIsNavOpen] = useState(false);
  const { session, loading } = useAuth();

  return (
    <>
      {/* Header Bar */}
      <header className="bar">
        <Link className="brand" to="/">
          <img src="/almost-human-logoi.png" alt="Almost Human" className="brand-logo" />
        </Link>

        <nav className={`nav ${isNavOpen ? "open" : ""}`}>
          <Link to="/models" onClick={() => setIsNavOpen(false)}>
            Models
          </Link>
          <Link to="/authors" onClick={() => setIsNavOpen(false)}>
            Providers
          </Link>
          <Link to="/playground" onClick={() => setIsNavOpen(false)}>
            Playground
          </Link>
          <Link to="/docs" onClick={() => setIsNavOpen(false)}>
            Docs
          </Link>
          <Link to="/free-models" onClick={() => setIsNavOpen(false)}>
            Free
          </Link>
          <Link to="/white-label" onClick={() => setIsNavOpen(false)}>
            White Label
          </Link>
          {!loading && session ? (
            <Link className="pill" to="/dashboard" onClick={() => setIsNavOpen(false)}>
              Dashboard
            </Link>
          ) : !loading ? (
            <Link className="signin-btn" to="/auth" onClick={() => setIsNavOpen(false)}>
              Sign in
            </Link>
          ) : null}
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
    </>
  );
}
