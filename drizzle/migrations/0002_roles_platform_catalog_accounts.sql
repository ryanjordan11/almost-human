CREATE TYPE public.app_role AS ENUM ('admin', 'customer');
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- Customer accounts (USD balance)
CREATE TABLE public.customer_accounts (
  user_id uuid PRIMARY KEY,
  email text,
  balance_usd numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.customer_accounts TO authenticated;
GRANT ALL ON public.customer_accounts TO service_role;
ALTER TABLE public.customer_accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read own account" ON public.customer_accounts FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.account_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  amount_usd numeric NOT NULL,
  kind text NOT NULL,
  note text,
  request_log_id uuid,
  balance_after numeric NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX account_tx_user_time ON public.account_transactions(user_id, created_at DESC);
GRANT SELECT ON public.account_transactions TO authenticated;
GRANT ALL ON public.account_transactions TO service_role;
ALTER TABLE public.account_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read own account tx" ON public.account_transactions FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- Backfill existing users into accounts
INSERT INTO public.customer_accounts(user_id, email) SELECT id, email FROM auth.users ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.customer_accounts(user_id, email) VALUES (NEW.id, NEW.email) ON CONFLICT DO NOTHING;
  INSERT INTO public.user_roles(user_id, role) VALUES (NEW.id, 'customer') ON CONFLICT DO NOTHING;
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.admin_add_credits(_user_id uuid, _amount numeric, _note text DEFAULT NULL)
RETURNS numeric LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE nb numeric;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
  IF _amount = 0 THEN RAISE EXCEPTION 'amount must be non-zero'; END IF;
  UPDATE customer_accounts SET balance_usd = balance_usd + _amount WHERE user_id = _user_id RETURNING balance_usd INTO nb;
  IF nb IS NULL THEN RAISE EXCEPTION 'account not found'; END IF;
  INSERT INTO account_transactions(user_id, amount_usd, kind, note, balance_after)
  VALUES (_user_id, _amount, CASE WHEN _amount > 0 THEN 'credit' ELSE 'adjustment' END, _note, nb);
  RETURN nb;
END $$;
REVOKE ALL ON FUNCTION public.admin_add_credits(uuid, numeric, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_add_credits(uuid, numeric, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.charge_account(_user_id uuid, _amount numeric, _log_id uuid)
RETURNS numeric LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE nb numeric;
BEGIN
  UPDATE customer_accounts SET balance_usd = balance_usd - _amount WHERE user_id = _user_id RETURNING balance_usd INTO nb;
  INSERT INTO account_transactions(user_id, amount_usd, kind, request_log_id, balance_after)
  VALUES (_user_id, -_amount, 'usage', _log_id, COALESCE(nb, 0));
  RETURN nb;
END $$;
REVOKE ALL ON FUNCTION public.charge_account(uuid, numeric, uuid) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.charge_account(uuid, numeric, uuid) TO service_role;

-- Platform model catalog fields
ALTER TABLE public.model_routes
  ADD COLUMN display_name text,
  ADD COLUMN description text,
  ADD COLUMN context_window integer,
  ADD COLUMN max_output_tokens integer,
  ADD COLUMN modalities text NOT NULL DEFAULT 'text',
  ADD COLUMN is_public boolean NOT NULL DEFAULT true,
  ADD COLUMN cost_input_per_m numeric NOT NULL DEFAULT 0,
  ADD COLUMN cost_output_per_m numeric NOT NULL DEFAULT 0,
  ADD COLUMN margin_pct numeric NOT NULL DEFAULT 30,
  ADD COLUMN sort_order integer NOT NULL DEFAULT 0;
COMMENT ON COLUMN public.model_routes.input_price_per_1k IS 'DEPRECATED: replaced by cost_input_per_m + margin_pct';
COMMENT ON COLUMN public.model_routes.output_price_per_1k IS 'DEPRECATED: replaced by cost_output_per_m + margin_pct';
ALTER TABLE public.model_routes DROP CONSTRAINT model_routes_user_id_alias_key;
CREATE UNIQUE INDEX model_routes_alias_key ON public.model_routes(alias);
ALTER TABLE public.agents DROP CONSTRAINT agents_user_id_slug_key;
CREATE UNIQUE INDEX agents_slug_key ON public.agents(slug);
ALTER TABLE public.request_logs ADD COLUMN cost_usd numeric NOT NULL DEFAULT 0, ADD COLUMN upstream_cost_usd numeric NOT NULL DEFAULT 0;

-- Admin-only platform tables
DROP POLICY "own providers" ON public.upstream_providers;
CREATE POLICY "admin providers" ON public.upstream_providers FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
DROP POLICY "own routes" ON public.model_routes;
CREATE POLICY "admin routes" ON public.model_routes FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
DROP POLICY "own agents" ON public.agents;
CREATE POLICY "admin agents" ON public.agents FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admin read all logs" ON public.request_logs FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admin read all keys" ON public.client_keys FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Public catalog (safe columns only)
CREATE OR REPLACE FUNCTION public.list_public_models()
RETURNS TABLE (id text, display_name text, description text, context_window integer, max_output_tokens integer, modalities text, input_price_per_m numeric, output_price_per_m numeric, kind text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT alias, COALESCE(display_name, alias), description, context_window, max_output_tokens, modalities,
    round(cost_input_per_m * (1 + margin_pct / 100), 4), round(cost_output_per_m * (1 + margin_pct / 100), 4), 'model'
  FROM model_routes WHERE is_active AND is_public
  ORDER BY sort_order, alias
$$;
GRANT EXECUTE ON FUNCTION public.list_public_models() TO anon, authenticated, service_role;