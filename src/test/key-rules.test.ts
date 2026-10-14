import { describe, expect, it } from "vitest";
import { ipAllowed, isExpired, modelAllowed } from "@/lib/key-rules";

describe("key expiration", () => {
  it("rejects a key past its expiration date", () => {
    expect(isExpired("2026-01-01T00:00:00Z", Date.parse("2026-01-02T00:00:00Z"))).toBe(true);
  });
  it("accepts a key with no expiration", () => {
    expect(isExpired(null)).toBe(false);
  });
});

describe("model access", () => {
  it("allows every model when no restriction is set", () => {
    expect(modelAllowed("openai/gpt-4o", null)).toBe(true);
  });
  it("blocks models outside the allowlist", () => {
    expect(modelAllowed("openai/gpt-4o", ["anthropic/claude-3.5-sonnet"])).toBe(false);
  });
  it("allows a model matched by a provider range", () => {
    expect(modelAllowed("openai/gpt-4o-mini", ["openai/*"])).toBe(true);
  });
});

describe("IP allowlist", () => {
  it("allows any IP when no allowlist is set", () => {
    expect(ipAllowed("1.2.3.4", [])).toBe(true);
  });
  it("allows an IP inside a CIDR range", () => {
    expect(ipAllowed("10.1.2.3", ["10.0.0.0/8"])).toBe(true);
  });
  it("blocks an IP outside the allowlist", () => {
    expect(ipAllowed("8.8.8.8", ["10.0.0.0/8", "1.2.3.4"])).toBe(false);
  });
});
