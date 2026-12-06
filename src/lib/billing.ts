export type ModelPricing = {
  cost_input_per_m: number;
  cost_output_per_m: number;
  margin_pct: number;
};
export type Usage = { prompt_tokens?: number; completion_tokens?: number } | undefined;

const round = (n: number) => Math.round(n * 1e8) / 1e8;

/** Customer price per 1M tokens = upstream cost × (1 + margin%). */
export function pricePerMillion(cost: number, marginPct: number): number {
  return round(Number(cost) * (1 + Number(marginPct) / 100));
}

/** Upstream cost in USD for a request. */
export function upstreamCost(usage: Usage, p: ModelPricing): number {
  const i = usage?.prompt_tokens ?? 0;
  const o = usage?.completion_tokens ?? 0;
  return round((i / 1e6) * Number(p.cost_input_per_m) + (o / 1e6) * Number(p.cost_output_per_m));
}

/** Amount charged to the customer in USD for a request. */
export function customerCharge(usage: Usage, p: ModelPricing): number {
  const i = usage?.prompt_tokens ?? 0;
  const o = usage?.completion_tokens ?? 0;
  return round(
    (i / 1e6) * pricePerMillion(p.cost_input_per_m, p.margin_pct) +
      (o / 1e6) * pricePerMillion(p.cost_output_per_m, p.margin_pct),
  );
}

/** Admins are never blocked; customers need a positive balance. */
export function canSpend(balanceUsd: number, isAdmin: boolean): boolean {
  return isAdmin || Number(balanceUsd) > 0;
}

/** A key with a credit limit stops once its lifetime spend reaches the limit. No limit = unlimited. */
export function withinKeyLimit(spentUsd: number, limitUsd: number | null | undefined): boolean {
  return limitUsd == null || Number(spentUsd) < Number(limitUsd);
}
