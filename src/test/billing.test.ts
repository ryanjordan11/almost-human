import { describe, expect, it } from "vitest";
import { canSpend, computeCredits } from "@/lib/billing";

describe("token billing", () => {
  it("charges per 1K input and output tokens at the model's prices", () => {
    expect(computeCredits({ prompt_tokens: 2000, completion_tokens: 500 }, { input_price_per_1k: 1, output_price_per_1k: 4 })).toBe(4);
  });
  it("charges nothing when no usage is reported", () => {
    expect(computeCredits(undefined, { input_price_per_1k: 1, output_price_per_1k: 1 })).toBe(0);
  });
  it("blocks billed keys at zero balance", () => {
    expect(canSpend({ billing_enabled: true, credit_balance: 0 })).toBe(false);
  });
  it("lets keys without billing run regardless of balance", () => {
    expect(canSpend({ billing_enabled: false, credit_balance: 0 })).toBe(true);
  });
});
