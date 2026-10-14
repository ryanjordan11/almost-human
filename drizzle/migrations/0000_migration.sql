CREATE TABLE public.upstream_providers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  name text NOT NULL,
  base_url text NOT NULL DEFAULT 'https://aihubmix.com/v1',
  api_key text NOT NULL,
  is_default boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.upstream_providers TO authenticated;
GRANT ALL ON public.upstream_providers TO service_role;
ALTER TABLE public.upstream_providers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own providers" ON public.upstream_providers FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE TABLE public.client_keys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  name text NOT NULL,
  key_prefix text NOT NULL,
  key_hash text NOT NULL UNIQUE,
  rate_limit_rpm integer NOT NULL DEFAULT 60,
  is_active boolean NOT NULL DEFAULT true,
  last_used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.client_keys TO authenticated;
GRANT ALL ON public.client_keys TO service_role;
ALTER TABLE public.client_keys ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own keys" ON public.client_keys FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE TABLE public.model_routes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  alias text NOT NULL,
  upstream_model text NOT NULL,
  provider_id uuid REFERENCES public.upstream_providers(id) ON DELETE SET NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, alias)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.model_routes TO authenticated;
GRANT ALL ON public.model_routes TO service_role;
ALTER TABLE public.model_routes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own routes" ON public.model_routes FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE TABLE public.agents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  slug text NOT NULL,
  description text,
  model text NOT NULL,
  system_prompt text NOT NULL DEFAULT '',
  temperature numeric,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, slug)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.agents TO authenticated;
GRANT ALL ON public.agents TO service_role;
ALTER TABLE public.agents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own agents" ON public.agents FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE TABLE public.request_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  client_key_id uuid REFERENCES public.client_keys(id) ON DELETE SET NULL,
  requested_model text,
  upstream_model text,
  provider_id uuid,
  status integer NOT NULL,
  latency_ms integer,
  prompt_tokens integer NOT NULL DEFAULT 0,
  completion_tokens integer NOT NULL DEFAULT 0,
  total_tokens integer NOT NULL DEFAULT 0,
  stream boolean NOT NULL DEFAULT false,
  error text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX request_logs_user_time ON public.request_logs(user_id, created_at DESC);
CREATE INDEX request_logs_key_time ON public.request_logs(client_key_id, created_at DESC);
GRANT SELECT, DELETE ON public.request_logs TO authenticated;
GRANT ALL ON public.request_logs TO service_role;
ALTER TABLE public.request_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read own logs" ON public.request_logs FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "delete own logs" ON public.request_logs FOR DELETE TO authenticated USING (user_id = auth.uid());