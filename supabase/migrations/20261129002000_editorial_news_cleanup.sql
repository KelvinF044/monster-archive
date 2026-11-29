BEGIN;

-- A removed news article releases both its original URL and the discovery
-- candidate that produced it. The AI ledger remains available for budgeting.
ALTER TABLE public.editorial_candidates
  DROP CONSTRAINT editorial_candidates_draft_news_id_fkey,
  ADD CONSTRAINT editorial_candidates_draft_news_id_fkey
    FOREIGN KEY (draft_news_id) REFERENCES public.news_articles(id) ON DELETE CASCADE;

CREATE INDEX editorial_candidates_news_draft_idx
  ON public.editorial_candidates (draft_news_id) WHERE draft_news_id IS NOT NULL;

GRANT DELETE ON public.news_articles, public.editorial_candidates TO authenticated;
CREATE POLICY editorial_news_delete_protection ON public.news_articles
  AS RESTRICTIVE FOR DELETE TO authenticated
  USING (status IN ('draft', 'rejected', 'archived'));
CREATE POLICY editorial_news_candidate_delete_protection ON public.editorial_candidates
  AS RESTRICTIVE FOR DELETE TO authenticated
  USING (kind = 'news' AND draft_news_id IS NULL AND draft_event_id IS NULL);

ALTER TABLE public.editorial_audit_log
  DROP CONSTRAINT editorial_audit_log_action_check,
  ADD CONSTRAINT editorial_audit_log_action_check
    CHECK (action IN ('created', 'updated', 'status_changed', 'deleted'));

CREATE FUNCTION public.editorial_audit_delete()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.editorial_audit_log (entity_type, entity_id, actor_id, action, previous_status)
  VALUES (TG_ARGV[0], OLD.id, auth.uid(), 'deleted', OLD.status);
  RETURN OLD;
END;
$$;
REVOKE ALL ON FUNCTION public.editorial_audit_delete() FROM PUBLIC, anon, authenticated, service_role;

CREATE TRIGGER news_articles_delete_audit AFTER DELETE ON public.news_articles
  FOR EACH ROW EXECUTE FUNCTION public.editorial_audit_delete('news');
CREATE TRIGGER editorial_candidates_delete_audit AFTER DELETE ON public.editorial_candidates
  FOR EACH ROW EXECUTE FUNCTION public.editorial_audit_delete('candidate');

CREATE FUNCTION public.clear_editorial_news_queue(p_source uuid, p_status text, p_search text)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $$
DECLARE
  removed_candidates integer;
  removed_articles integer;
BEGIN
  IF auth.uid() IS NULL OR NOT public.editorial_is_active_admin() THEN
    RAISE insufficient_privilege;
  END IF;
  IF p_status IS NOT NULL AND p_status NOT IN ('pending', 'in_review', 'accepted', 'rejected', 'duplicate') THEN
    RAISE invalid_parameter_value;
  END IF;
  IF p_search IS NULL OR length(p_search) > 100 THEN
    RAISE invalid_parameter_value;
  END IF;

  DELETE FROM public.editorial_candidates candidate
  WHERE candidate.kind = 'news' AND candidate.draft_news_id IS NULL AND candidate.draft_event_id IS NULL
    AND (p_source IS NULL OR candidate.source_id = p_source)
    AND (p_status IS NULL OR candidate.status = p_status)
    AND (p_search = '' OR strpos(lower(candidate.original_title), lower(p_search)) > 0);
  GET DIAGNOSTICS removed_candidates = ROW_COUNT;

  DELETE FROM public.news_articles article
  WHERE article.status = 'archived' AND EXISTS (
    SELECT 1 FROM public.editorial_candidates candidate
    WHERE candidate.draft_news_id = article.id AND candidate.kind = 'news' AND candidate.draft_event_id IS NULL
      AND (p_source IS NULL OR candidate.source_id = p_source)
      AND (p_status IS NULL OR candidate.status = p_status)
      AND (p_search = '' OR strpos(lower(candidate.original_title), lower(p_search)) > 0)
  );
  GET DIAGNOSTICS removed_articles = ROW_COUNT;

  RETURN jsonb_build_object('removedCandidates', removed_candidates, 'removedArticles', removed_articles);
END;
$$;
REVOKE ALL ON FUNCTION public.clear_editorial_news_queue(uuid, text, text) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.clear_editorial_news_queue(uuid, text, text) TO authenticated;

NOTIFY pgrst, 'reload schema';
COMMIT;
