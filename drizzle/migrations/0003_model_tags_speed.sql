ALTER TABLE public.model_routes ADD COLUMN tags text[] NOT NULL DEFAULT '{}', ADD COLUMN provider_label text;

DROP FUNCTION public.list_public_models();
CREATE FUNCTION public.list_public_models()
RETURNS TABLE (id text, display_name text, description text, provider_label text, context_window integer, max_output_tokens integer, modalities text, tags text[], input_price_per_m numeric, output_price_per_m numeric, tokens_per_sec numeric, requests_7d bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT m.alias, COALESCE(m.display_name, m.alias), m.description, m.provider_label, m.context_window, m.max_output_tokens, m.modalities, m.tags,
    round(m.cost_input_per_m * (1 + m.margin_pct / 100), 4), round(m.cost_output_per_m * (1 + m.margin_pct / 100), 4),
    s.tps, COALESCE(s.n, 0)
  FROM model_routes m
  LEFT JOIN LATERAL (
    SELECT round(avg(l.completion_tokens::numeric / NULLIF(l.latency_ms, 0) * 1000) FILTER (WHERE l.completion_tokens > 0), 1) AS tps, count(*) AS n
    FROM request_logs l WHERE l.requested_model = m.alias AND l.status = 200 AND l.created_at > now() - interval '7 days'
  ) s ON true
  WHERE m.is_active AND m.is_public
  ORDER BY m.sort_order, m.alias
$$;
GRANT EXECUTE ON FUNCTION public.list_public_models() TO anon, authenticated, service_role;