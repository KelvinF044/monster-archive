-- "Which member are you?": totals of the results per day (Brasília), country and member. Nothing about who played.
-- `first_time` tells the first result counted in a browser from the games played again.
create table if not exists public.quiz_results (
  day date not null default (now() at time zone 'America/Sao_Paulo')::date,
  country text not null default '??' check (country ~ '^([A-Z]{2}|\?\?)$'),
  member text not null check (member in ('ruka', 'pharita', 'asa', 'ahyeon', 'rami', 'rora', 'chiquita')),
  first_time boolean not null,
  total integer not null default 1 check (total > 0),
  primary key (day, country, member, first_time)
);

alter table public.quiz_results enable row level security;
revoke all on public.quiz_results from anon, authenticated;
grant all on public.quiz_results to service_role;

-- Called by /api/track/quiz at the end of a game. It only adds one to a total: nobody can read or change the table with it.
create or replace function public.record_quiz_result(p_member text, p_country text, p_first boolean)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if p_member is null or p_member not in ('ruka', 'pharita', 'asa', 'ahyeon', 'rami', 'rora', 'chiquita') then
    return;
  end if;
  insert into quiz_results as r (country, member, first_time)
  values (case when p_country ~ '^[A-Z]{2}$' then p_country else '??' end, p_member, coalesce(p_first, false))
  on conflict (day, country, member, first_time) do update set total = r.total + 1;
end;
$$;

revoke all on function public.record_quiz_result(text, text, boolean) from public;
grant execute on function public.record_quiz_result(text, text, boolean) to anon, authenticated, service_role;
