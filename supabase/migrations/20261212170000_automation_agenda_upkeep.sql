-- Automatic agenda upkeep, run by the scheduled discovery (service role):
-- 1. events found on official sources are saved as drafts (never published);
-- 2. past events are marked as completed;
-- 3. published events with "time to be confirmed" get the time once the
--    official source confirms it (same dates only).
BEGIN;

CREATE OR REPLACE FUNCTION public.editorial_validate_workflow()
RETURNS trigger LANGUAGE plpgsql SET search_path = ''
AS $$
DECLARE
  allowed boolean;
  comparable_old jsonb;
  comparable_new jsonb;
  ignored_keys text[] := ARRAY['status','approved_at','published_at','updated_at','era_id','is_featured'];
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.status <> 'draft' THEN
      RAISE EXCEPTION 'Editorial content must start as a draft.';
    END IF;
    NEW.approved_at := NULL;
    NEW.published_at := NULL;
    RETURN NEW;
  END IF;

  allowed := NEW.status = OLD.status OR
    CASE OLD.status
      WHEN 'draft' THEN NEW.status = 'in_review'
      WHEN 'in_review' THEN NEW.status IN ('draft', 'approved', 'rejected')
      WHEN 'approved' THEN NEW.status IN ('draft', 'published')
      WHEN 'rejected' THEN NEW.status = 'draft'
      WHEN 'published' THEN NEW.status IN ('draft', 'archived')
      WHEN 'archived' THEN NEW.status = 'draft'
      ELSE false
    END;
  IF NOT allowed THEN
    RAISE EXCEPTION 'Invalid editorial status transition: % -> %.', OLD.status, NEW.status;
  END IF;

  -- PL/pgSQL does not short-circuit AND: news_articles rows have no
  -- event_status, so the agenda check must be nested to avoid an error on
  -- every news update.
  IF TG_TABLE_NAME = 'agenda_events' THEN
    IF OLD.event_status = 'confirmed' AND NEW.event_status = 'completed'
      AND COALESCE(NEW.ends_on, NEW.starts_on) < (pg_catalog.now() AT TIME ZONE 'UTC')::date THEN
      ignored_keys := ignored_keys || ARRAY['event_status'];
    END IF;
    -- A time confirmed later by the official source can be filled in on a
    -- published event without a new review, as long as the dates stay the
    -- same (the daily search does this automatically).
    IF OLD.time_kind = 'time_tba' AND NEW.time_kind = 'timed'
      AND NEW.starts_on IS NOT DISTINCT FROM OLD.starts_on
      AND NEW.ends_on IS NOT DISTINCT FROM OLD.ends_on
      AND (OLD.timezone IS NULL OR NEW.timezone IS NOT DISTINCT FROM OLD.timezone) THEN
      ignored_keys := ignored_keys || ARRAY['time_kind', 'starts_at', 'ends_at', 'timezone'];
    END IF;
  END IF;

  IF OLD.status IN ('approved', 'published', 'archived') AND NEW.status <> 'draft' THEN
    comparable_old := pg_catalog.to_jsonb(OLD) - ignored_keys;
    comparable_new := pg_catalog.to_jsonb(NEW) - ignored_keys;
    IF comparable_old IS DISTINCT FROM comparable_new THEN
      RAISE EXCEPTION 'Return the item to draft before editing approved or published content.';
    END IF;
  END IF;

  -- Protect review/publication timestamps even if clients submit their own values.
  NEW.approved_at := OLD.approved_at;
  NEW.published_at := OLD.published_at;
  IF NEW.status = 'draft' THEN
    NEW.approved_at := NULL;
    NEW.published_at := NULL;
  ELSIF NEW.status IS DISTINCT FROM OLD.status AND NEW.status IN ('approved', 'published') THEN
    IF NOT public.editorial_is_active_admin() THEN
      RAISE EXCEPTION 'An active authenticated admin must approve and publish editorial content.';
    END IF;
    IF COALESCE(btrim(NEW.title_pt), '') = '' OR COALESCE(btrim(NEW.title_en), '') = ''
      OR COALESCE(btrim(NEW.summary_pt), '') = '' OR COALESCE(btrim(NEW.summary_en), '') = '' THEN
      RAISE EXCEPTION 'Both Portuguese and English titles and summaries are required.';
    END IF;
    IF TG_TABLE_NAME = 'news_articles' THEN
      IF NOT EXISTS (SELECT 1 FROM public.news_article_sources s WHERE s.article_id = NEW.id) THEN
        RAISE EXCEPTION 'At least one attributed source is required.';
      END IF;
    ELSE
      IF NEW.starts_on IS NULL THEN
        RAISE EXCEPTION 'A confirmed calendar date is required.';
      END IF;
      IF NOT EXISTS (
        SELECT 1 FROM public.agenda_event_sources s
        JOIN public.editorial_sources es ON es.id = s.source_id
        WHERE s.event_id = NEW.id AND s.official_evidence
          AND es.source_kind IN ('official_group', 'official_organizer', 'official_broadcaster')
      ) THEN
        RAISE EXCEPTION 'An official source must confirm the event.';
      END IF;
    END IF;
    IF NEW.status = 'approved' THEN
      NEW.approved_at := pg_catalog.now();
    ELSE
      IF OLD.approved_at IS NULL THEN
        RAISE EXCEPTION 'An approval is required before publication.';
      END IF;
      NEW.published_at := pg_catalog.now();
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.editorial_validate_workflow() FROM PUBLIC, anon, authenticated, service_role;

-- 1. Same rules as import_agenda_event_draft, for the scheduled job.
CREATE OR REPLACE FUNCTION public.automation_import_agenda_draft(p_fields jsonb, p_source_id uuid, p_canonical_url text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  fields public.agenda_events%ROWTYPE;
  official public.editorial_sources%ROWTYPE;
  event_id uuid;
BEGIN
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
    fields.era_id := NULL;
  END IF;

  INSERT INTO public.agenda_events (
    slug, category, title_pt, title_en, summary_pt, summary_en, location, venue_name, official_event_url,
    starts_on, ends_on, time_kind, timezone, starts_at, ends_at, event_status, era_id, is_featured, status
  ) VALUES (
    fields.slug, fields.category, fields.title_pt, fields.title_en, fields.summary_pt, fields.summary_en,
    fields.location, fields.venue_name, fields.official_event_url, fields.starts_on, fields.ends_on,
    fields.time_kind, fields.timezone, fields.starts_at, fields.ends_at, fields.event_status, fields.era_id,
    false, 'draft'
  ) ON CONFLICT (slug) DO NOTHING RETURNING id INTO event_id;

  IF event_id IS NULL THEN
    SELECT id INTO STRICT event_id FROM public.agenda_events WHERE slug = fields.slug;
    RETURN jsonb_build_object('id', event_id, 'created', false);
  END IF;

  -- The editor still confirms the official evidence before publishing.
  INSERT INTO public.agenda_event_sources (event_id, source_id, source_name, source_url, canonical_url, official_evidence)
  VALUES (event_id, official.id, official.name, fields.official_event_url, p_canonical_url, false);
  RETURN jsonb_build_object('id', event_id, 'created', true);
END;
$$;

-- 2. Past events: confirmed -> completed (the workflow allows only this change).
CREATE OR REPLACE FUNCTION public.automation_complete_past_events()
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE changed integer;
BEGIN
  UPDATE public.agenda_events
    SET event_status = 'completed'
    WHERE event_status = 'confirmed' AND status <> 'archived'
      AND COALESCE(ends_on, starts_on) < (pg_catalog.now() AT TIME ZONE 'UTC')::date;
  GET DIAGNOSTICS changed = ROW_COUNT;
  RETURN changed;
END;
$$;

-- 3. Fill a time confirmed by the official source (same dates only).
CREATE OR REPLACE FUNCTION public.automation_confirm_event_time(p_id uuid, p_starts_at timestamptz, p_ends_at timestamptz, p_timezone text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE changed integer;
BEGIN
  UPDATE public.agenda_events
    SET time_kind = 'timed', starts_at = p_starts_at, ends_at = p_ends_at, timezone = COALESCE(timezone, p_timezone)
    WHERE id = p_id AND time_kind = 'time_tba' AND status <> 'archived' AND event_status = 'confirmed'
      AND (timezone IS NULL OR timezone = p_timezone);
  GET DIAGNOSTICS changed = ROW_COUNT;
  RETURN changed > 0;
END;
$$;

REVOKE ALL ON FUNCTION public.automation_import_agenda_draft(jsonb, uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.automation_complete_past_events() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.automation_confirm_event_time(uuid, timestamptz, timestamptz, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.automation_import_agenda_draft(jsonb, uuid, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.automation_complete_past_events() TO service_role;
GRANT EXECUTE ON FUNCTION public.automation_confirm_event_time(uuid, timestamptz, timestamptz, text) TO service_role;

-- The daily e-mail digest reads what is waiting for review.
GRANT SELECT ON public.news_articles TO service_role;
GRANT SELECT ON public.watch_import_discoveries TO service_role;

ALTER TABLE public.automation_runs DROP CONSTRAINT IF EXISTS automation_runs_job_check;
ALTER TABLE public.automation_runs ADD CONSTRAINT automation_runs_job_check
  CHECK (job IN ('discover_content', 'review_digest'));

NOTIFY pgrst, 'reload schema';
COMMIT;
