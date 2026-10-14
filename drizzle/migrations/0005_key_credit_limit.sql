ALTER TABLE public.client_keys ADD COLUMN credit_limit_usd numeric;
COMMENT ON COLUMN public.client_keys.billing_enabled IS 'DEPRECATED: billing is per customer account';
COMMENT ON COLUMN public.client_keys.credit_balance IS 'DEPRECATED: billing is per customer account';