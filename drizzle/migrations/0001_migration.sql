ALTER TABLE public.client_keys
  ADD COLUMN billing_enabled boolean NOT NULL DEFAULT false,
  ADD COLUMN credit_balance numeric NOT NULL DEFAULT 0;
ALTER TABLE public.model_routes
  ADD COLUMN input_price_per_1k numeric NOT NULL DEFAULT 1,
  ADD COLUMN output_price_per_1k numeric NOT NULL DEFAULT 1;
ALTER TABLE public.request_logs ADD COLUMN credits_charged numeric NOT NULL DEFAULT 0;

CREATE TABLE public.credit_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  client_key_id uuid NOT NULL REFERENCES public.client_keys(id) ON DELETE CASCADE,
  amount numeric NOT NULL,
  kind text NOT NULL,
  note text,
  request_log_id uuid,
  balance_after numeric NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX credit_tx_key_time ON public.credit_transactions(client_key_id, created_at DESC);
GRANT SELECT ON public.credit_transactions TO authenticated;
GRANT ALL ON public.credit_transactions TO service_role;
ALTER TABLE public.credit_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read own tx" ON public.credit_transactions FOR SELECT TO authenticated USING (user_id = auth.uid());

-- Owner top-up (manual grant) of a client key's credits
CREATE OR REPLACE FUNCTION public.add_key_credits(_key_id uuid, _amount numeric, _note text DEFAULT NULL)
RETURNS numeric LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE nb numeric; owner uuid;
BEGIN
  SELECT user_id INTO owner FROM client_keys WHERE id = _key_id;
  IF owner IS NULL OR (auth.uid() IS NOT NULL AND owner <> auth.uid()) THEN RAISE EXCEPTION 'not found'; END IF;
  IF _amount = 0 THEN RAISE EXCEPTION 'amount must be non-zero'; END IF;
  UPDATE client_keys SET credit_balance = credit_balance + _amount WHERE id = _key_id RETURNING credit_balance INTO nb;
  INSERT INTO credit_transactions(user_id, client_key_id, amount, kind, note, balance_after)
  VALUES (owner, _key_id, _amount, CASE WHEN _amount > 0 THEN 'topup' ELSE 'adjustment' END, _note, nb);
  RETURN nb;
END $$;
REVOKE ALL ON FUNCTION public.add_key_credits(uuid, numeric, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.add_key_credits(uuid, numeric, text) TO authenticated, service_role;

-- Gateway deduction (service role only)
CREATE OR REPLACE FUNCTION public.charge_key_credits(_key_id uuid, _amount numeric, _log_id uuid)
RETURNS numeric LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE nb numeric; owner uuid;
BEGIN
  UPDATE client_keys SET credit_balance = credit_balance - _amount WHERE id = _key_id
  RETURNING credit_balance, user_id INTO nb, owner;
  INSERT INTO credit_transactions(user_id, client_key_id, amount, kind, request_log_id, balance_after)
  VALUES (owner, _key_id, -_amount, 'usage', _log_id, nb);
  RETURN nb;
END $$;
REVOKE ALL ON FUNCTION public.charge_key_credits(uuid, numeric, uuid) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.charge_key_credits(uuid, numeric, uuid) TO service_role;