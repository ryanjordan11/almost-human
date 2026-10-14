export type Pricing = { input_price_per_1k: number; output_price_per_1k: number };

// Default when a model has no route: 1 credit per 1K tokens each way.
export const DEFAULT_PRICING: Pricing = { input_price_per_1k: 1, output_price_per_1k: 1 };

export function computeCredits(
  usage: { prompt_tokens?: number; completion_tokens?: number } | undefined,
  pricing: Pricing,
): number {
  const p = usage?.prompt_tokens ?? 0;
  const c = usage?.completion_tokens ?? 0;
  const raw = (p / 1000) * Number(pricing.input_price_per_1k) + (c / 1000) * Number(pricing.output_price_per_1k);
  return Math.round(raw * 1e6) / 1e6;
}

export function canSpend(key: { billing_enabled: boolean; credit_balance: number }): boolean {
  return !key.billing_enabled || Number(key.credit_balance) > 0;
}
