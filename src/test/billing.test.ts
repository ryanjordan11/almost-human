import { describe, expect, it } from "vitest";
import { canSpend, customerCharge, pricePerMillion, upstreamCost } from "@/lib/billing";

const p = { cost_input_per_m: 2, cost_output_per_m: 8, margin_pct: 25 };

describe("token billing", () => {
  it("adds the margin on top of upstream cost per million tokens", () => {
    expect(pricePerMillion(2, 25)).toBe(2.5);
  });
  it("charges the customer per million input and output tokens with margin", () => {
    // 1M in @ 2.5 + 0.5M out @ 10 = 7.5
    expect(customerCharge({ prompt_tokens: 1_000_000, completion_tokens: 500_000 }, p)).toBe(7.5);
  });
  it("tracks upstream cost without margin", () => {
    expect(upstreamCost({ prompt_tokens: 1_000_000, completion_tokens: 500_000 }, p)).toBe(6);
  });
  it("charges nothing when no usage is reported", () => {
    expect(customerCharge(undefined, p)).toBe(0);
  });
  it("blocks customers at zero balance", () => {
    expect(canSpend(0, false)).toBe(false);
  });
  it("never blocks the admin", () => {
    expect(canSpend(0, true)).toBe(true);
  });
});

import { withinKeyLimit } from "@/lib/billing";
import { dollarsToCents } from "@/lib/stripe.server";
describe("per-key credit limit", () => {
  it("blocks a key once spend reaches its limit", () => {
    expect(withinKeyLimit(10, 10)).toBe(false);
  });
  it("allows a key below its limit", () => {
    expect(withinKeyLimit(9.99, 10)).toBe(true);
  });
  it("never blocks a key without a limit", () => {
    expect(withinKeyLimit(1000, null)).toBe(true);
  });
});

describe("Stripe top-up amounts", () => {
  it("accepts one dollar and cents", () => {
    expect(dollarsToCents("1")).toBe(100);
    expect(dollarsToCents("1.23")).toBe(123);
  });
  it("rejects amounts below one dollar and malformed values", () => {
    expect(dollarsToCents("0.99")).toBeNull();
    expect(dollarsToCents("1.234")).toBeNull();
    expect(dollarsToCents("$10")).toBeNull();
  });
});
