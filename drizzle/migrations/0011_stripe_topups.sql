ALTER TABLE public.account_transactions ADD COLUMN stripe_payment_ref text;
CREATE UNIQUE INDEX account_transactions_stripe_payment_ref_key
  ON public.account_transactions(stripe_payment_ref)
  WHERE stripe_payment_ref IS NOT NULL;

CREATE OR REPLACE FUNCTION public.credit_account_topup(
  _user_id uuid,
  _amount_usd numeric,
  _stripe_ref text,
  _note text DEFAULT NULL
)
RETURNS numeric LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE nb numeric;
BEGIN
  IF _amount_usd <= 0 OR _stripe_ref IS NULL OR _stripe_ref = '' THEN
    RAISE EXCEPTION 'invalid top-up';
  END IF;
  IF EXISTS (SELECT 1 FROM account_transactions WHERE stripe_payment_ref = _stripe_ref) THEN
    SELECT balance_usd INTO nb FROM customer_accounts WHERE user_id = _user_id;
    RETURN nb;
  END IF;
  UPDATE customer_accounts SET balance_usd = balance_usd + _amount_usd
    WHERE user_id = _user_id RETURNING balance_usd INTO nb;
  IF nb IS NULL THEN RAISE EXCEPTION 'account not found'; END IF;
  INSERT INTO account_transactions(user_id, amount_usd, kind, note, balance_after, stripe_payment_ref)
    VALUES (_user_id, _amount_usd, 'credit', _note, nb, _stripe_ref);
  RETURN nb;
EXCEPTION WHEN unique_violation THEN
  SELECT balance_usd INTO nb FROM customer_accounts WHERE user_id = _user_id;
  RETURN nb;
END $$;
REVOKE ALL ON FUNCTION public.credit_account_topup(uuid, numeric, text, text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.credit_account_topup(uuid, numeric, text, text) TO service_role;
