-- Activity log for the video archive. News, agenda, sources and editorial
-- candidates already write to editorial_audit_log; this covers videos,
-- their collections and members, eras and YouTube import sources so the
-- admin history shows every change in one place. Rows are written only by
-- triggers and read only by active admins.
BEGIN;

CREATE TABLE public.archive_activity_log (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  entity_type text NOT NULL CHECK (entity_type IN ('video', 'video_collection', 'video_member', 'era', 'import_source')),
  entity_id uuid NOT NULL,
  related_id uuid,
  actor_id uuid,
  action text NOT NULL CHECK (action IN ('created', 'updated', 'status_changed', 'deleted', 'linked', 'unlinked')),
  label text,
  changed_fields text[] NOT NULL DEFAULT '{}',
  previous_status text,
  new_status text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX archive_activity_log_created_idx ON public.archive_activity_log (created_at DESC);
CREATE INDEX archive_activity_log_entity_idx ON public.archive_activity_log (entity_type, entity_id, created_at DESC);

ALTER TABLE public.archive_activity_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.archive_activity_log FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON public.archive_activity_log TO authenticated;
CREATE POLICY "Active administrators can read the archive activity"
  ON public.archive_activity_log FOR SELECT TO authenticated
  USING ((SELECT public.editorial_is_active_admin()));

-- Fields that change on their own (timestamps, metadata refresh) are not
-- worth an entry by themselves.
CREATE FUNCTION public.archive_log_change()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  kind text := TG_ARGV[0];
  old_row jsonb := CASE WHEN TG_OP IN ('UPDATE', 'DELETE') THEN pg_catalog.to_jsonb(OLD) END;
  new_row jsonb := CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN pg_catalog.to_jsonb(NEW) END;
  row_data jsonb := COALESCE(new_row, old_row);
  ignored text[] := ARRAY['updated_at', 'created_at', 'youtube_metadata_refreshed_at', 'last_scanned_at', 'discovery_baseline_at'];
  fields text[] := '{}';
  action_name text;
  entity uuid;
  related uuid;
  label_text text;
BEGIN
  IF kind IN ('video_collection', 'video_member') THEN
    entity := (row_data ->> 'video_id')::uuid;
    related := (row_data ->> CASE kind WHEN 'video_collection' THEN 'collection_id' ELSE 'member_id' END)::uuid;
    IF TG_OP = 'INSERT' THEN
      action_name := 'linked';
    ELSIF TG_OP = 'DELETE' THEN
      action_name := 'unlinked';
    ELSE
      action_name := 'updated';
      SELECT pg_catalog.array_agg(key ORDER BY key) INTO fields
      FROM pg_catalog.jsonb_each(new_row) AS item(key, value)
      WHERE old_row -> key IS DISTINCT FROM value;
      IF fields IS NULL THEN RETURN NULL; END IF;
    END IF;
    SELECT v.title INTO label_text FROM public.watch_videos v WHERE v.id = entity;
  ELSE
    entity := (row_data ->> 'id')::uuid;
    label_text := COALESCE(row_data ->> 'title', row_data ->> 'name');
    IF TG_OP = 'INSERT' THEN
      action_name := 'created';
    ELSIF TG_OP = 'DELETE' THEN
      action_name := 'deleted';
    ELSE
      SELECT pg_catalog.array_agg(key ORDER BY key) INTO fields
      FROM pg_catalog.jsonb_each(new_row) AS item(key, value)
      WHERE old_row -> key IS DISTINCT FROM value AND NOT key = ANY (ignored);
      IF fields IS NULL THEN RETURN NULL; END IF;
      action_name := CASE WHEN 'status' = ANY (fields) THEN 'status_changed' ELSE 'updated' END;
    END IF;
  END IF;

  INSERT INTO public.archive_activity_log (entity_type, entity_id, related_id, actor_id, action, label, changed_fields, previous_status, new_status)
  VALUES (kind, entity, related, auth.uid(), action_name, pg_catalog.left(label_text, 300), COALESCE(fields, '{}'),
    old_row ->> 'status', new_row ->> 'status');
  RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.archive_log_change() FROM PUBLIC, anon, authenticated, service_role;

CREATE TRIGGER archive_activity AFTER INSERT OR UPDATE OR DELETE ON public.watch_videos
  FOR EACH ROW EXECUTE FUNCTION public.archive_log_change('video');
CREATE TRIGGER archive_activity AFTER INSERT OR UPDATE OR DELETE ON public.watch_video_collections
  FOR EACH ROW EXECUTE FUNCTION public.archive_log_change('video_collection');
CREATE TRIGGER archive_activity AFTER INSERT OR UPDATE OR DELETE ON public.watch_video_members
  FOR EACH ROW EXECUTE FUNCTION public.archive_log_change('video_member');
CREATE TRIGGER archive_activity AFTER INSERT OR UPDATE OR DELETE ON public.watch_eras
  FOR EACH ROW EXECUTE FUNCTION public.archive_log_change('era');
CREATE TRIGGER archive_activity AFTER INSERT OR UPDATE OR DELETE ON public.watch_import_sources
  FOR EACH ROW EXECUTE FUNCTION public.archive_log_change('import_source');

COMMIT;
