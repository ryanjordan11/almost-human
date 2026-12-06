/** Key restriction rules shared by the gateway and the dashboard. */

export function isExpired(expiresAt: string | null | undefined, now = Date.now()): boolean {
  return !!expiresAt && new Date(expiresAt).getTime() <= now;
}

/** null/empty = all models. Entries are exact IDs or prefix ranges like "openai/*". */
export function modelAllowed(model: string, allowed: string[] | null | undefined): boolean {
  if (!allowed || allowed.length === 0) return true;
  return allowed.some((a) => (a.endsWith("*") ? model.startsWith(a.slice(0, -1)) : a === model));
}

function ipv4ToInt(ip: string): number | null {
  const p = ip.trim().split(".");
  if (p.length !== 4) return null;
  let n = 0;
  for (const x of p) {
    const v = Number(x);
    if (!/^\d+$/.test(x) || v > 255) return null;
    n = n * 256 + v;
  }
  return n;
}

/** null/empty = any IP. Entries are exact IPs (v4 or v6) or IPv4 CIDR ranges like 10.0.0.0/8. */
export function ipAllowed(
  ip: string | null | undefined,
  allowed: string[] | null | undefined,
): boolean {
  if (!allowed || allowed.length === 0) return true;
  if (!ip) return false;
  const ipN = ipv4ToInt(ip);
  return allowed.some((entry) => {
    const e = entry.trim();
    if (!e.includes("/")) return e === ip.trim();
    const [base, bitsS] = e.split("/");
    const baseN = ipv4ToInt(base ?? "");
    const bits = Number(bitsS);
    if (ipN == null || baseN == null || !(bits >= 0 && bits <= 32)) return false;
    if (bits === 0) return true;
    const mask = (0xffffffff << (32 - bits)) >>> 0;
    return (ipN & mask) >>> 0 === (baseN & mask) >>> 0;
  });
}
