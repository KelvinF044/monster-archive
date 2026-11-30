create table public.agenda_event_articles (
  event_id uuid not null references public.agenda_events(id) on delete cascade,
  article_id uuid not null references public.news_articles(id) on delete cascade,
  primary key (event_id, article_id)
);

create index agenda_event_articles_article_idx on public.agenda_event_articles (article_id, event_id);

alter table public.agenda_event_articles enable row level security;
revoke all on public.agenda_event_articles from public, anon, authenticated;
grant select on public.agenda_event_articles to anon, authenticated;
grant insert, delete on public.agenda_event_articles to authenticated;

create policy agenda_event_articles_public_read
  on public.agenda_event_articles for select to anon, authenticated
  using (
    exists (
      select 1 from public.agenda_events event
      where event.id = agenda_event_articles.event_id
        and event.status = 'published' and event.published_at <= now()
    )
    and exists (
      select 1 from public.news_articles article
      where article.id = agenda_event_articles.article_id
        and article.status = 'published' and article.published_at <= now()
    )
  );

create policy agenda_event_articles_admin_read
  on public.agenda_event_articles for select to authenticated
  using ((select public.editorial_is_active_admin()));

create policy agenda_event_articles_admin_insert
  on public.agenda_event_articles for insert to authenticated
  with check ((select public.editorial_is_active_admin()));

create policy agenda_event_articles_admin_delete
  on public.agenda_event_articles for delete to authenticated
  using ((select public.editorial_is_active_admin()));
