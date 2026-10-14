ALTER TABLE public.client_keys
  ADD COLUMN expires_at timestamptz,
  ADD COLUMN allowed_models text[],
  ADD COLUMN allowed_ips text[];