-- Fix: since 20261211180000_agenda_mark_completed, every UPDATE on
-- news_articles failed with 'record "old" has no field "event_status"'
-- (news could not be moved between draft, review and published).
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

COMMIT;
