-- MONSTER ARCHIVE
-- Marathon mode was not saving: the site saves it with an upsert, and the upsert
-- rewrites every column it sends (user_id included) when the row already exists.
-- Postgres checks that UPDATE privilege even on the first save, so without it
-- every attempt was refused with "permission denied for table community_preferences".
--
-- Letting fans "update" user_id is safe: the update policy only allows rows where
-- user_id = auth.uid(), before and after, so the value can never change hands.

grant update (user_id) on public.community_preferences to authenticated;
