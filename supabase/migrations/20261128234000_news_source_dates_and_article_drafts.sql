BEGIN;

-- Use the first dated source in editorial order. The Archive timestamp still
-- controls public visibility and supplies a date for manually written news.
CREATE VIEW public.public_news_feed WITH (security_invoker = true) AS
SELECT article.id, article.slug, article.category,
  article.title_pt, article.title_en, article.summary_pt, article.summary_en,
  article.body_pt, article.body_en, article.cover_image_url,
  article.cover_image_alt_pt, article.cover_image_alt_en, article.cover_image_credit,
  article.cover_image_source_url, article.era_id, article.is_featured, article.published_at,
  coalesce(
    (
      SELECT (source.source_published_at AT TIME ZONE 'UTC')::date
      FROM public.news_article_sources source
      WHERE source.article_id = article.id AND source.source_published_at IS NOT NULL
      ORDER BY source.created_at, source.id
      LIMIT 1
    ),
    (article.published_at AT TIME ZONE 'UTC')::date
  ) AS display_date
FROM public.news_articles article
WHERE article.status = 'published' AND article.published_at <= pg_catalog.now();

CREATE INDEX news_article_dated_sources_idx
  ON public.news_article_sources (article_id, created_at, id)
  WHERE source_published_at IS NOT NULL;

REVOKE ALL ON public.public_news_feed FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON public.public_news_feed TO anon, authenticated;

-- Add the reviewed bilingual body in the same transaction as the draft and
-- its source/cover. The existing RPCs provide the admin and concurrency checks.
CREATE FUNCTION public.save_editorial_ai_news_draft(
  p_candidate uuid, p_expected_updated_at timestamptz, p_run uuid,
  p_fields jsonb, p_cover_url text DEFAULT NULL
) RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $$
DECLARE
  result jsonb;
  draft_body_pt text := nullif(btrim(p_fields->>'body_pt'), '');
  draft_body_en text := nullif(btrim(p_fields->>'body_en'), '');
BEGIN
  IF auth.uid() IS NULL OR NOT public.editorial_is_active_admin() THEN
    RAISE insufficient_privilege;
  END IF;
  IF (draft_body_pt IS NULL) <> (draft_body_en IS NULL)
    OR length(coalesce(draft_body_pt, '')) > 2200 OR length(coalesce(draft_body_en, '')) > 2200 THEN
    RETURN jsonb_build_object('state', 'invalid_request');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.editorial_candidates WHERE id = p_candidate AND kind = 'news') THEN
    RETURN jsonb_build_object('state', 'candidate_unavailable');
  END IF;
  IF p_cover_url IS NULL THEN
    result := public.save_editorial_ai_draft(
      p_candidate, p_expected_updated_at, p_run, p_fields->>'slug', p_fields->>'category',
      p_fields->>'title_pt', p_fields->>'title_en', p_fields->>'summary_pt', p_fields->>'summary_en'
    );
  ELSE
    result := public.save_editorial_ai_draft_with_cover(
      p_candidate, p_expected_updated_at, p_run, p_fields, p_cover_url
    );
  END IF;
  IF result->>'state' = 'draft' AND (result->>'existing')::boolean = false AND draft_body_pt IS NOT NULL THEN
    UPDATE public.news_articles SET body_pt = draft_body_pt, body_en = draft_body_en
    WHERE id = (result->>'id')::uuid AND status = 'draft';
    IF NOT FOUND THEN RAISE EXCEPTION 'Editorial body could not be saved.'; END IF;
  END IF;
  RETURN result;
END;
$$;

REVOKE ALL ON FUNCTION public.save_editorial_ai_news_draft(uuid, timestamptz, uuid, jsonb, text) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.save_editorial_ai_news_draft(uuid, timestamptz, uuid, jsonb, text) TO authenticated;

NOTIFY pgrst, 'reload schema';
COMMIT;
