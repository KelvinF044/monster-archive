BEGIN;

CREATE OR REPLACE FUNCTION public.import_agenda_event_draft(p_fields jsonb, p_source_id uuid, p_canonical_url text)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $$
DECLARE
  fields public.agenda_events%ROWTYPE;
  official public.editorial_sources%ROWTYPE;
  event_id uuid;
BEGIN
  IF NOT public.editorial_is_active_admin() THEN
    RAISE insufficient_privilege;
  END IF;

  SELECT * INTO official FROM public.editorial_sources
    WHERE id = p_source_id AND is_active AND source_kind IN ('official_group', 'official_organizer', 'official_broadcaster')
    FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Invalid official source.'; END IF;

  fields := pg_catalog.jsonb_populate_record(NULL::public.agenda_events, p_fields);
  IF fields.starts_on IS NULL OR fields.official_event_url IS NULL OR p_canonical_url IS NULL THEN
    RAISE EXCEPTION 'Date and official source URL are required.';
  END IF;
  IF fields.era_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.watch_eras WHERE id = fields.era_id AND is_active
  ) THEN
    RAISE EXCEPTION 'Invalid era.';
  END IF;

  INSERT INTO public.agenda_events (
    slug, category, title_pt, title_en, summary_pt, summary_en, location, venue_name, official_event_url,
    starts_on, ends_on, time_kind, timezone, starts_at, ends_at, event_status, era_id, is_featured, status
  ) VALUES (
    fields.slug, fields.category, fields.title_pt, fields.title_en, fields.summary_pt, fields.summary_en,
    fields.location, fields.venue_name, fields.official_event_url, fields.starts_on, fields.ends_on,
    fields.time_kind, fields.timezone, fields.starts_at, fields.ends_at, fields.event_status, fields.era_id,
    fields.is_featured, 'draft'
  ) ON CONFLICT (slug) DO NOTHING RETURNING id INTO event_id;

  IF event_id IS NULL THEN
    SELECT id INTO STRICT event_id FROM public.agenda_events WHERE slug = fields.slug;
    RETURN jsonb_build_object('id', event_id, 'created', false);
  END IF;

  INSERT INTO public.agenda_event_sources (event_id, source_id, source_name, source_url, canonical_url, official_evidence)
  VALUES (event_id, official.id, official.name, fields.official_event_url, p_canonical_url,
          (p_fields->'confirm_official_evidence' = 'true'::jsonb) IS TRUE);
  RETURN jsonb_build_object('id', event_id, 'created', true);
END;
$$;

CREATE FUNCTION public.transition_agenda_batch_item(p_id uuid, p_expected_status text, p_updated_at timestamptz, p_target text)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $$
DECLARE
  current_status text;
BEGIN
  IF NOT public.editorial_is_active_admin() THEN
    RAISE insufficient_privilege;
  END IF;

  SELECT status INTO current_status FROM public.agenda_events
    WHERE id = p_id AND status = p_expected_status AND updated_at = p_updated_at FOR UPDATE;
  IF NOT FOUND THEN RETURN false; END IF;

  IF p_target = 'approved' AND current_status IN ('draft', 'in_review') THEN
    IF current_status = 'draft' THEN
      UPDATE public.agenda_events SET status = 'in_review' WHERE id = p_id;
    END IF;
  ELSIF p_target IS DISTINCT FROM 'published' OR current_status <> 'approved' THEN
    RETURN false;
  END IF;

  -- The existing workflow trigger validates bilingual content, dates and
  -- official evidence. A rejected approval rolls back both status changes.
  UPDATE public.agenda_events SET status = p_target WHERE id = p_id;
  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.import_agenda_event_draft(jsonb, uuid, text) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.transition_agenda_batch_item(uuid, text, timestamptz, text) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.import_agenda_event_draft(jsonb, uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.transition_agenda_batch_item(uuid, text, timestamptz, text) TO authenticated;

INSERT INTO public.editorial_sources (name, homepage_url, source_kind, discovery_method)
SELECT 'SBS', 'https://news.sbs.co.kr/', 'official_broadcaster', 'manual'
WHERE NOT EXISTS (
  SELECT 1 FROM public.editorial_sources
  WHERE rtrim(homepage_url, '/') = 'https://news.sbs.co.kr' AND source_kind = 'official_broadcaster' AND is_active
)
ON CONFLICT (name, homepage_url) DO NOTHING;

NOTIFY pgrst, 'reload schema';
COMMIT;
