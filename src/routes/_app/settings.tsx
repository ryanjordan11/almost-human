import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { PageHeader, meta } from "@/components/PageHeader";

export const Route = createFileRoute("/_app/settings")({
  head: () => meta("Settings", "Your profile, preferences and notifications."),
  component: Settings,
});

type S = {
  display_name: string;
  company: string;
  default_model: string;
  low_balance_alert_usd: number;
  notify_low_balance: boolean;
  notify_weekly_report: boolean;
  notify_product_updates: boolean;
};
const DEFAULTS: S = {
  display_name: "",
  company: "",
  default_model: "",
  low_balance_alert_usd: 5,
  notify_low_balance: true,
  notify_weekly_report: false,
  notify_product_updates: true,
};

function Section({
  title,
  desc,
  children,
}: {
  title: string;
  desc: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-6 border-b py-8 md:grid-cols-[240px_1fr]">
      <div>
        <h2 className="font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function Settings() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["settings", user?.id],
    queryFn: async () =>
      (await supabase.from("user_settings").select("*").eq("user_id", user!.id).maybeSingle()).data,
  });
  const { data: models = [] } = useQuery({
    queryKey: ["public-models"],
    queryFn: async () => (await supabase.rpc("list_public_models")).data ?? [],
  });
  const [s, setS] = useState<S>(DEFAULTS);
  const [pw, setPw] = useState("");
  useEffect(() => {
    if (data)
      setS({
        display_name: data.display_name ?? "",
        company: data.company ?? "",
        default_model: data.default_model ?? "",
        low_balance_alert_usd: Number(data.low_balance_alert_usd),
        notify_low_balance: data.notify_low_balance,
        notify_weekly_report: data.notify_weekly_report,
        notify_product_updates: data.notify_product_updates,
      });
  }, [data]);

  async function save() {
    const { error } = await supabase.from("user_settings").upsert({
      user_id: user!.id,
      ...s,
      display_name: s.display_name || null,
      company: s.company || null,
      default_model: s.default_model || null,
      updated_at: new Date().toISOString(),
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Settings saved");
    qc.invalidateQueries({ queryKey: ["settings"] });
  }
  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ password: pw });
    if (error) {
      toast.error(error.message);
      return;
    }
    setPw("");
    toast.success("Password updated");
  }

  return (
    <div className="max-w-4xl">
      <PageHeader
        title="Settings"
        description="Manage your account."
        action={
          <Button size="sm" onClick={save}>
            Save changes
          </Button>
        }
      />
      <Section title="Profile" desc="How you appear in 000 Labs.">
        <div className="space-y-2">
          <Label>Email</Label>
          <Input value={user?.email ?? ""} disabled />
        </div>
        <div className="space-y-2">
          <Label>Display name</Label>
          <Input
            value={s.display_name}
            onChange={(e) => setS({ ...s, display_name: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label>Company</Label>
          <Input value={s.company} onChange={(e) => setS({ ...s, company: e.target.value })} />
        </div>
      </Section>
      <Section title="Preferences" desc="Defaults for the Playground.">
        <div className="space-y-2">
          <Label>Default model</Label>
          <select
            className="h-9 w-full rounded-md border bg-background px-3 text-sm"
            value={s.default_model}
            onChange={(e) => setS({ ...s, default_model: e.target.value })}
          >
            <option value="">No default</option>
            {models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.display_name}
              </option>
            ))}
          </select>
        </div>
      </Section>
      <Section title="Notifications" desc="Choose which emails you want to receive.">
        <Toggle
          label="Low balance alert"
          hint="Email me when my balance drops below the amount below."
          checked={s.notify_low_balance}
          onChange={(v) => setS({ ...s, notify_low_balance: v })}
        />
        {s.notify_low_balance && (
          <div className="space-y-2 pl-1">
            <Label>Alert threshold (USD)</Label>
            <Input
              className="w-40"
              type="number"
              min={0}
              step="any"
              value={s.low_balance_alert_usd}
              onChange={(e) => setS({ ...s, low_balance_alert_usd: Number(e.target.value) })}
            />
          </div>
        )}
        <Toggle
          label="Weekly usage report"
          hint="A summary of tokens and spend every Monday."
          checked={s.notify_weekly_report}
          onChange={(v) => setS({ ...s, notify_weekly_report: v })}
        />
        <Toggle
          label="Product updates"
          hint="New models and features."
          checked={s.notify_product_updates}
          onChange={(v) => setS({ ...s, notify_product_updates: v })}
        />
      </Section>
      <Section title="Security" desc="Change your password.">
        <form onSubmit={changePassword} className="flex items-end gap-3">
          <div className="flex-1 space-y-2">
            <Label>New password</Label>
            <Input
              type="password"
              minLength={6}
              required
              value={pw}
              onChange={(e) => setPw(e.target.value)}
            />
          </div>
          <Button variant="outline">Update password</Button>
        </form>
      </Section>
    </div>
  );
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-start justify-between gap-4 rounded-lg border p-4">
      <span>
        <span className="block text-sm font-medium">{label}</span>
        <span className="block text-xs text-muted-foreground">{hint}</span>
      </span>
      <Switch checked={checked} onCheckedChange={onChange} />
    </label>
  );
}
