CREATE OR REPLACE FUNCTION public.list_catalog()
 RETURNS TABLE(id text, display_name text, description text, provider_label text, context_window integer, max_output_tokens integer, modalities text, tags text[], input_price_per_m numeric, output_price_per_m numeric, tokens_per_sec numeric, requests_7d bigint, is_featured boolean, status_tag text, discount_pct numeric, released_at date)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT m.alias, COALESCE(m.display_name, m.alias), m.description, m.provider_label, m.context_window, m.max_output_tokens, m.modalities, m.tags,
    round(m.cost_input_per_m * (1 + m.margin_pct / 100) * (1 - m.discount_pct / 100), 4),
    round(m.cost_output_per_m * (1 + m.margin_pct / 100) * (1 - m.discount_pct / 100), 4),
    COALESCE(s.tps, m.typical_tps), COALESCE(s.n, 0), m.is_featured, m.status_tag, m.discount_pct, COALESCE(m.released_at, m.created_at::date)
  FROM model_routes m
  LEFT JOIN LATERAL (
    SELECT round(avg(l.completion_tokens::numeric / NULLIF(l.latency_ms, 0) * 1000) FILTER (WHERE l.completion_tokens > 0), 1) AS tps, count(*) AS n
    FROM request_logs l WHERE l.requested_model = m.alias AND l.status = 200 AND l.created_at > now() - interval '7 days'
  ) s ON true
  WHERE m.is_active AND m.is_public
  UNION ALL
  SELECT a.slug, a.slug, a.description, 'Almost Human', r.context_window, r.max_output_tokens, COALESCE(r.modalities, 'text'), ARRAY['agent']::text[],
    COALESCE(round(r.cost_input_per_m * (1 + r.margin_pct / 100) * (1 - r.discount_pct / 100), 4), 0),
    COALESCE(round(r.cost_output_per_m * (1 + r.margin_pct / 100) * (1 - r.discount_pct / 100), 4), 0),
    r.typical_tps, 0::bigint, false, NULL::text, 0::numeric, a.created_at::date
  FROM agents a
  LEFT JOIN model_routes r ON r.alias = a.model AND r.is_active
  WHERE a.is_active
  ORDER BY 1
$function$;