import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export type KeyOptions = {
  name: string;
  quota: "unlimited" | "limit";
  limitUsd: string;
  expiry: "never" | "7" | "30" | "90" | "custom" | "keep";
  customDate: string;
  keepExpiresAt: string | null;
  models: "all" | "some";
  allowedModels: string[];
  ips: string;
};

export const blankKeyOptions = (): KeyOptions => ({
  name: "",
  quota: "unlimited",
  limitUsd: "",
  expiry: "never",
  customDate: "",
  keepExpiresAt: null,
  models: "all",
  allowedModels: [],
  ips: "",
});

export function rowToOptions(k: {
  name: string;
  credit_limit_usd: number | null;
  expires_at: string | null;
  allowed_models: string[] | null;
  allowed_ips: string[] | null;
}): KeyOptions {
  return {
    name: k.name,
    quota: k.credit_limit_usd == null ? "unlimited" : "limit",
    limitUsd: k.credit_limit_usd == null ? "" : String(k.credit_limit_usd),
    expiry: k.expires_at ? "keep" : "never",
    customDate: "",
    keepExpiresAt: k.expires_at,
    models: k.allowed_models?.length ? "some" : "all",
    allowedModels: k.allowed_models ?? [],
    ips: (k.allowed_ips ?? []).join("\n"),
  };
}

export function optionsToRow(o: KeyOptions) {
  let expires_at: string | null = null;
  if (o.expiry === "keep") expires_at = o.keepExpiresAt;
  else if (o.expiry === "custom" && o.customDate)
    expires_at = new Date(`${o.customDate}T23:59:59`).toISOString();
  else if (o.expiry !== "never" && o.expiry !== "custom")
    expires_at = new Date(Date.now() + Number(o.expiry) * 864e5).toISOString();
  const ips = o.ips
    .split(/[\s,]+/)
    .map((x) => x.trim())
    .filter(Boolean);
  return {
    name: o.name.trim() || "Untitled key",
    credit_limit_usd:
      o.quota === "limit" && o.limitUsd !== "" ? Math.max(0, Number(o.limitUsd)) : null,
    expires_at,
    allowed_models: o.models === "some" && o.allowedModels.length ? o.allowedModels : null,
    allowed_ips: ips.length ? ips : null,
  };
}

function Seg<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { v: T; l: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1 rounded-md border p-0.5">
      {options.map((o) => (
        <button
          type="button"
          key={o.v}
          onClick={() => onChange(o.v)}
          className={`rounded px-3 py-1 text-xs transition-colors ${value === o.v ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground"}`}
        >
          {o.l}
        </button>
      ))}
    </div>
  );
}

export function KeyOptionsForm({
  value: o,
  onChange,
}: {
  value: KeyOptions;
  onChange: (o: KeyOptions) => void;
}) {
  const set = (p: Partial<KeyOptions>) => onChange({ ...o, ...p });
  const { data: models = [] } = useQuery({
    queryKey: ["public-models"],
    queryFn: async () => (await supabase.rpc("list_public_models")).data ?? [],
  });
  const [pick, setPick] = useState("");
  const makers = [...new Set(models.map((m) => m.id.split("/")[0]).filter(Boolean))] as string[];
  const add = (v: string) => {
    if (v && !o.allowedModels.includes(v)) set({ allowedModels: [...o.allowedModels, v] });
    setPick("");
  };

  return (
    <>
      <div className="space-y-2">
        <Label>Name</Label>
        <Input
          placeholder="e.g. Cursor, Production"
          value={o.name}
          onChange={(e) => set({ name: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label>Credit limit</Label>
        <Seg
          value={o.quota}
          onChange={(v) => set({ quota: v })}
          options={[
            { v: "unlimited", l: "Unlimited" },
            { v: "limit", l: "Set a limit" },
          ]}
        />
        {o.quota === "limit" && (
          <div className="flex flex-wrap items-center gap-2">
            {["10", "50", "100"].map((a) => (
              <button
                type="button"
                key={a}
                onClick={() => set({ limitUsd: a })}
                className={`rounded border px-3 py-1 font-mono text-xs ${o.limitUsd === a ? "border-brand text-foreground" : "text-muted-foreground"}`}
              >
                ${a}
              </button>
            ))}
            <Input
              className="h-8 w-32"
              type="number"
              min={0}
              step="any"
              placeholder="Custom $"
              value={o.limitUsd}
              onChange={(e) => set({ limitUsd: e.target.value })}
            />
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label>Expiration</Label>
        <Seg
          value={o.expiry}
          onChange={(v) => set({ expiry: v })}
          options={[
            ...(o.keepExpiresAt
              ? [
                  {
                    v: "keep" as const,
                    l: `Keep (${new Date(o.keepExpiresAt).toLocaleDateString()})`,
                  },
                ]
              : []),
            { v: "never", l: "Never" },
            { v: "7", l: "7 days" },
            { v: "30", l: "30 days" },
            { v: "90", l: "90 days" },
            { v: "custom", l: "Custom" },
          ]}
        />
        {o.expiry === "custom" && (
          <Input
            type="date"
            className="w-44"
            min={new Date().toISOString().slice(0, 10)}
            value={o.customDate}
            onChange={(e) => set({ customDate: e.target.value })}
            required
          />
        )}
      </div>

      <div className="space-y-2">
        <Label>Model access</Label>
        <Seg
          value={o.models}
          onChange={(v) => set({ models: v })}
          options={[
            { v: "all", l: "All models" },
            { v: "some", l: "Specific models" },
          ]}
        />
        {o.models === "some" && (
          <div className="space-y-2">
            <select
              className="h-9 w-full rounded-md border bg-background px-3 text-sm"
              value={pick}
              onChange={(e) => add(e.target.value)}
            >
              <option value="">Add a model or provider range…</option>
              <optgroup label="Provider ranges">
                {makers.map((m) => (
                  <option key={m} value={`${m}/*`}>
                    {m}/* (all {m} models)
                  </option>
                ))}
              </optgroup>
              <optgroup label="Models">
                {models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.display_name} — {m.id}
                  </option>
                ))}
              </optgroup>
            </select>
            <div className="flex flex-wrap gap-1.5">
              {o.allowedModels.map((m) => (
                <span
                  key={m}
                  className="flex items-center gap-1 rounded border bg-accent px-2 py-0.5 font-mono text-xs"
                >
                  {m}
                  <button
                    type="button"
                    aria-label={`Remove ${m}`}
                    onClick={() => set({ allowedModels: o.allowedModels.filter((x) => x !== m) })}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              {o.allowedModels.length === 0 && (
                <span className="text-xs text-muted-foreground">
                  No models selected — the key will allow all models until you add one.
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label>
          IP allowlist <span className="text-muted-foreground">(optional)</span>
        </Label>
        <Textarea
          rows={2}
          className="font-mono text-xs"
          placeholder={"One per line, e.g.\n203.0.113.7\n10.0.0.0/8"}
          value={o.ips}
          onChange={(e) => set({ ips: e.target.value })}
        />
        <p className="text-xs text-muted-foreground">
          Leave empty to allow requests from anywhere. Supports single IPs and IPv4 ranges.
        </p>
      </div>
    </>
  );
}
