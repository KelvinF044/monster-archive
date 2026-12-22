-- Show guides: one page per show (or pair of shows) with times, address, rules, what to bring and,
-- after each night, the setlist. Also "Where to watch" links for any event of the agenda.
-- Facts come from official pages, listed in each section. A guide stays hidden until it is published.

create table if not exists public.show_guides (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  title_pt text not null check (char_length(title_pt) between 1 and 120),
  title_en text not null check (char_length(title_en) between 1 and 120),
  intro_pt text check (intro_pt is null or char_length(intro_pt) <= 600),
  intro_en text check (intro_en is null or char_length(intro_en) <= 600),
  venue_name text not null check (char_length(venue_name) between 1 and 160),
  address text not null check (char_length(address) between 1 and 300),
  -- Local time at the venue, "HH:MM".
  doors_time text check (doors_time is null or doors_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  show_time text check (show_time is null or show_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  timezone text not null default 'America/Sao_Paulo' check (char_length(timezone) between 1 and 60),
  -- [{ icon, tone: "info" | "yes" | "no", title_pt, title_en, items: [{ pt, en }], sources: [{ name, url }] }]
  sections jsonb not null default '[]' check (jsonb_typeof(sections) = 'array' and octet_length(sections::text) <= 40000),
  -- [{ pt, en }]
  checklist jsonb not null default '[]' check (jsonb_typeof(checklist) = 'array' and octet_length(checklist::text) <= 12000),
  -- Songs of an earlier show of the same tour, one per line ("Havana | RORA" = solo, "# Encore" = block title, "# Depois | After" = title in PT and EN).
  tour_songs text[] not null default '{}' check (cardinality(tour_songs) <= 60),
  tour_songs_note_pt text check (tour_songs_note_pt is null or char_length(tour_songs_note_pt) <= 400),
  tour_songs_note_en text check (tour_songs_note_en is null or char_length(tour_songs_note_en) <= 400),
  tour_songs_source_url text check (tour_songs_source_url is null or (char_length(tour_songs_source_url) <= 608 and tour_songs_source_url ~ '^https://[^\s]{4,}$')),
  -- Last day a person compared the guide with the official pages.
  checked_on date not null default current_date,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.show_guide_dates (
  event_id uuid primary key references public.agenda_events (id) on delete cascade,
  guide_id uuid not null references public.show_guides (id) on delete cascade,
  -- What was really played that night, same line format as tour_songs.
  setlist text[] not null default '{}' check (cardinality(setlist) <= 60),
  setlist_source_url text check (setlist_source_url is null or (char_length(setlist_source_url) <= 608 and setlist_source_url ~ '^https://[^\s]{4,}$'))
);
create index if not exists show_guide_dates_guide_idx on public.show_guide_dates (guide_id);

create table if not exists public.event_watch_links (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.agenda_events (id) on delete cascade,
  label text not null check (char_length(label) between 1 and 80),
  url text not null check (char_length(url) <= 608 and url ~ '^https://[^\s]{4,}$'),
  note_pt text check (note_pt is null or char_length(note_pt) <= 200),
  note_en text check (note_en is null or char_length(note_en) <= 200),
  sort_order smallint not null default 0,
  created_at timestamptz not null default now(),
  unique (event_id, url)
);

alter table public.show_guides enable row level security;
alter table public.show_guide_dates enable row level security;
alter table public.event_watch_links enable row level security;

revoke all on public.show_guides, public.show_guide_dates, public.event_watch_links from public, anon, authenticated;
grant select on public.show_guides, public.show_guide_dates, public.event_watch_links to anon, authenticated;
grant insert, update, delete on public.show_guides, public.show_guide_dates, public.event_watch_links to authenticated;
grant select, insert, update, delete on public.show_guides, public.show_guide_dates, public.event_watch_links to service_role;

-- anon cannot execute editorial_is_active_admin(), so visitors and administrators get separate policies.
drop policy if exists "Everyone reads published show guides" on public.show_guides;
create policy "Everyone reads published show guides" on public.show_guides
  for select to anon, authenticated using (is_published);
drop policy if exists "Administrators manage show guides" on public.show_guides;
create policy "Administrators manage show guides" on public.show_guides
  for all to authenticated using ((select public.editorial_is_active_admin())) with check ((select public.editorial_is_active_admin()));

drop policy if exists "Everyone reads dates of published show guides" on public.show_guide_dates;
create policy "Everyone reads dates of published show guides" on public.show_guide_dates
  for select to anon, authenticated using (exists (select 1 from public.show_guides g where g.id = guide_id and g.is_published));
drop policy if exists "Administrators manage show guide dates" on public.show_guide_dates;
create policy "Administrators manage show guide dates" on public.show_guide_dates
  for all to authenticated using ((select public.editorial_is_active_admin())) with check ((select public.editorial_is_active_admin()));

drop policy if exists "Everyone reads watch links of published events" on public.event_watch_links;
create policy "Everyone reads watch links of published events" on public.event_watch_links
  for select to anon, authenticated using (exists (
    select 1 from public.agenda_events e where e.id = event_id and e.status = 'published' and e.published_at <= now()
  ));
drop policy if exists "Administrators manage watch links" on public.event_watch_links;
create policy "Administrators manage watch links" on public.event_watch_links
  for all to authenticated using ((select public.editorial_is_active_admin())) with check ((select public.editorial_is_active_admin()));

-- First guide (draft): São Paulo, 18 and 19 March 2027. Checked on 2026-12-22 against Live Nation,
-- Ticketmaster and Suhai Music Hall.
insert into public.show_guides (
  slug, title_pt, title_en, intro_pt, intro_en, venue_name, address, doors_time, show_time, timezone,
  sections, checklist, tour_songs, tour_songs_note_pt, tour_songs_note_en, tour_songs_source_url, checked_on
) values (
  'sao-paulo-2027',
  'BABYMONSTER em São Paulo',
  'BABYMONSTER in São Paulo',
  'Horários, como chegar, o que pode entrar e o que levar. Tudo conferido com a Live Nation, a Ticketmaster e a casa de shows.',
  'Times, how to get there, what is allowed in and what to bring. All checked with Live Nation, Ticketmaster and the venue.',
  'Suhai Music Hall',
  'Av. das Nações Unidas, 22540, Jurubatuba, São Paulo, SP (Shopping SP Market)',
  '17:30', '19:30', 'America/Sao_Paulo',
  $json$[
    {
      "icon": "🎟️", "tone": "info", "title_pt": "Ingresso e documento", "title_en": "Ticket and ID",
      "items": [
        {"pt": "O ingresso comprado pela internet é só digital e fica no app Quentro. Abra o app e confira o ingresso em casa, antes de sair.", "en": "Tickets bought online are digital only and live in the Quentro app. Open the app and check your ticket at home, before you leave."},
        {"pt": "Leve um documento oficial com foto.", "en": "Bring an official photo ID."},
        {"pt": "Comprou meia-entrada? Leve o comprovante: ele é pedido na compra e de novo na entrada.", "en": "Bought a half-price ticket (meia-entrada)? Bring the proof: it is checked at purchase and again at the door."},
        {"pt": "A transferência de ingresso, quando liberada, abre entre 30 e 7 dias antes do show. Não deixe para a última semana.", "en": "Ticket transfers, when allowed, are open from 30 to 7 days before the show. Do not leave it for the last week."},
        {"pt": "No dia do show, a bilheteria do local abre às 12h e vende só se houver ingresso disponível. Também é lá que se completa o valor da meia-entrada.", "en": "On show day the venue box office opens at noon and sells only if there are tickets left. It is also where a half-price ticket is topped up to full price."},
        {"pt": "Quem sai da casa não pode entrar de novo.", "en": "If you leave the venue, you cannot come back in."}
      ],
      "sources": [
        {"name": "Ticketmaster", "url": "https://help.ticketmaster.com.br/hc/pt-br/articles/53655013201809-BabyMonster-Informa%C3%A7%C3%B5es-Gerais"},
        {"name": "Live Nation", "url": "https://www.livenation.com.br/event/2026-27-babymonster-world-tour-%EC%B6%A4-choom-in-s%C3%A3o-paulo-sao-paulo-tickets-edp1719131"}
      ]
    },
    {
      "icon": "🚆", "tone": "info", "title_pt": "Como chegar", "title_en": "Getting there",
      "items": [
        {"pt": "Trem: a estação Jurubatuba, da Linha 9-Esmeralda, fica a cerca de 150 passos da entrada.", "en": "Train: Jurubatuba station, on Line 9-Esmeralda, is about 150 steps from the entrance."},
        {"pt": "Carro: o estacionamento é do Shopping SP Market, com cerca de 3 mil vagas e acesso direto à casa. Pode lotar.", "en": "Car: parking belongs to Shopping SP Market, with about 3,000 spaces and direct access to the venue. It can fill up."},
        {"pt": "Não é permitido ficar na área do shopping, nem no estacionamento, fora do horário de funcionamento dele. A casa recomenda chegar depois que o shopping abrir.", "en": "Staying in the mall area, including the parking lot, outside mall hours is not allowed. The venue recommends arriving after the mall opens."},
        {"pt": "Vai voltar de trem? Confira no dia até que horas a Linha 9 funciona.", "en": "Going back by train? Check on the day how late Line 9 runs."},
        {"pt": "A casa é toda coberta.", "en": "The venue is fully covered."}
      ],
      "sources": [{"name": "Suhai Music Hall", "url": "https://suhaimusichall.com.br/faq/"}]
    },
    {
      "icon": "🪪", "tone": "info", "title_pt": "Idade e menores", "title_en": "Age limit and minors",
      "items": [
        {"pt": "Classificação: 16 anos.", "en": "Age rating: 16."},
        {"pt": "De 5 a 15 anos, só entra com o pai, a mãe ou o responsável legal.", "en": "Ages 5 to 15 can only enter with a parent or legal guardian."},
        {"pt": "A casa pede uma autorização impressa e assinada, e só aceita o modelo que está no site dela.", "en": "The venue asks for a printed, signed authorization, and only accepts the form available on its website."},
        {"pt": "Essas regras podem mudar por decisão judicial.", "en": "These rules may change by court decision."}
      ],
      "sources": [
        {"name": "Live Nation", "url": "https://www.livenation.com.br/event/2026-27-babymonster-world-tour-%EC%B6%A4-choom-in-s%C3%A3o-paulo-sao-paulo-tickets-edp1719131"},
        {"name": "Suhai Music Hall", "url": "https://suhaimusichall.com.br/faq/"}
      ]
    },
    {
      "icon": "✅", "tone": "yes", "title_pt": "Pode entrar", "title_en": "Allowed in",
      "items": [
        {"pt": "Água em garrafa de material flexível, lacrada, de até 500 ml", "en": "Water in a flexible, sealed bottle of up to 500 ml"},
        {"pt": "Bolsa ou mochila de até 30 x 15 x 20 cm", "en": "Bag or backpack up to 30 x 15 x 20 cm"},
        {"pt": "Celular, com fotos e vídeos para uso pessoal", "en": "Phone, with photos and videos for personal use"},
        {"pt": "Cão-guia", "en": "Guide dog"}
      ],
      "sources": [{"name": "Suhai Music Hall", "url": "https://suhaimusichall.com.br/faq/"}]
    },
    {
      "icon": "🚫", "tone": "no", "title_pt": "Não pode entrar", "title_en": "Not allowed in",
      "items": [
        {"pt": "Cartaz, faixa ou bandeira com haste", "en": "Posters, banners or flags with a pole"},
        {"pt": "Comida, bebida e garrafa térmica", "en": "Food, drinks and thermal bottles"},
        {"pt": "Guarda-chuva", "en": "Umbrellas"},
        {"pt": "Câmera profissional, filmadora, GoPro e tablet", "en": "Professional cameras, camcorders, GoPros and tablets"},
        {"pt": "Tripé, pau de selfie, drone e caneta laser", "en": "Tripods, selfie sticks, drones and laser pens"},
        {"pt": "Vidro, lata, aerossol e perfume acima de 90 ml", "en": "Glass, cans, aerosols and perfume over 90 ml"},
        {"pt": "Cigarro eletrônico", "en": "Vapes"}
      ],
      "sources": [{"name": "Suhai Music Hall", "url": "https://suhaimusichall.com.br/faq/"}]
    },
    {
      "icon": "❓", "tone": "info", "title_pt": "O que a casa não informa", "title_en": "What the venue does not say",
      "items": [
        {"pt": "As regras publicadas não falam de lightstick, power bank nem cartaz sem haste.", "en": "The published rules do not mention light sticks, power banks or posters without a pole."},
        {"pt": "Para ter certeza, pergunte antes no @suhaimusichall ou em contato@suhaimusichall.com.br.", "en": "To be sure, ask beforehand at @suhaimusichall or contato@suhaimusichall.com.br."},
        {"pt": "Existe chapelaria paga para guardar o que não puder entrar, mas malas não são aceitas.", "en": "There is a paid cloakroom for things that cannot go in, but suitcases are not accepted."}
      ],
      "sources": [{"name": "Suhai Music Hall", "url": "https://suhaimusichall.com.br/faq/"}]
    },
    {
      "icon": "🔦", "tone": "info", "title_pt": "Lightstick oficial", "title_en": "Official light stick",
      "items": [
        {"pt": "Usa 2 pilhas AAA alcalinas, que não vêm na caixa. O fabricante não recomenda pilha recarregável.", "en": "It uses 2 AAA alkaline batteries, not included. The maker does not recommend rechargeable ones."},
        {"pt": "Instale antes o app BABYMONSTER LIGHT STICK e conecte por Bluetooth em casa, para testar.", "en": "Install the BABYMONSTER LIGHT STICK app beforehand and pair it over Bluetooth at home, to test it."},
        {"pt": "Nos shows com luz sincronizada, o assento é registrado no app a partir da véspera, no Concert Mode. Vai nos dois dias? Registre de novo no segundo.", "en": "At shows with synchronized lights, your seat is registered in the app from the day before, in Concert Mode. Going on both days? Register again for the second."},
        {"pt": "Ainda não há confirmação de luz sincronizada em São Paulo.", "en": "Synchronized lights have not been confirmed for São Paulo yet."}
      ],
      "sources": [{"name": "FANLIGHT", "url": "https://appnotice.fanlightapp.com/babymonster-red-howtouse-en/"}]
    },
    {
      "icon": "💜", "tone": "info", "title_pt": "Pacotes VIP", "title_en": "VIP packages",
      "items": [
        {"pt": "O horário e o local do check-in chegam por e-mail da VIP Nation, de 3 a 5 dias antes do show.", "en": "The check-in time and place arrive by e-mail from VIP Nation, 3 to 5 days before the show."},
        {"pt": "Não chegou até 3 dias antes? Escreva para info@vipnation.com.", "en": "Nothing 3 days before? Write to info@vipnation.com."},
        {"pt": "É obrigatório mostrar documento com foto no nome de quem comprou.", "en": "You must show a photo ID in the name of the buyer."},
        {"pt": "Os pacotes não podem ser transferidos nem revendidos.", "en": "Packages cannot be transferred or resold."}
      ],
      "sources": [{"name": "Ticketmaster", "url": "https://help.ticketmaster.com.br/hc/pt-br/articles/53655013201809-BabyMonster-Informa%C3%A7%C3%B5es-Gerais"}]
    },
    {
      "icon": "♿", "tone": "info", "title_pt": "Acessibilidade", "title_en": "Accessibility",
      "items": [
        {"pt": "A casa tem rampas, elevadores, banheiros adaptados e espaço reservado.", "en": "The venue has ramps, elevators, accessible restrooms and reserved areas."},
        {"pt": "A Ticketmaster recomenda comprar o ingresso PcD e o do acompanhante no mesmo pedido.", "en": "Ticketmaster recommends buying the accessible ticket and the companion ticket in the same order."}
      ],
      "sources": [
        {"name": "Suhai Music Hall", "url": "https://suhaimusichall.com.br/faq/"},
        {"name": "Ticketmaster", "url": "https://help.ticketmaster.com.br/hc/pt-br/articles/53655013201809-BabyMonster-Informa%C3%A7%C3%B5es-Gerais"}
      ]
    }
  ]$json$::jsonb,
  $json$[
    {"pt": "Ingresso aberto e conferido no app Quentro", "en": "Ticket opened and checked in the Quentro app"},
    {"pt": "Documento oficial com foto", "en": "Official photo ID"},
    {"pt": "Comprovante da meia-entrada, se for o caso", "en": "Half-price proof, if it applies"},
    {"pt": "Autorização do menor impressa e assinada, se for o caso", "en": "Printed and signed authorization for minors, if it applies"},
    {"pt": "Celular carregado", "en": "Phone fully charged"},
    {"pt": "Lightstick testado, com 2 pilhas AAA novas", "en": "Light stick tested, with 2 new AAA batteries"},
    {"pt": "Água lacrada de até 500 ml, em garrafa flexível", "en": "Sealed water up to 500 ml, in a flexible bottle"},
    {"pt": "Bolsa de até 30 x 15 x 20 cm", "en": "Bag up to 30 x 15 x 20 cm"},
    {"pt": "Volta para casa combinada", "en": "Trip back home planned"}
  ]$json$::jsonb,
  array[
    'WE GO UP', 'CHOOM', 'BATTER UP', 'DRIP', 'MOON', 'CLIK CLAK', 'SHEESH', 'PSYCHO',
    '# Solos',
    'Havana | RORA', 'Temple | ASA', 'Super Bass | PHARITA', 'Worth It | CHIQUITA', 'RATATA | RUKA', 'Problem | AHYEON',
    '# Depois dos solos | After the solos',
    'DESERVE', 'LOCKED IN', 'Really Like You', 'BILLIONAIRE', 'FOREVER', 'WILD', 'I LIKE IT', 'HOT SAUCE', 'SUGAR HONEY ICE TEA',
    '# Encore',
    'SUPA DUPA LUV', 'Love In My Heart', 'BATTER UP (Remix)', 'SHEESH (Remix)', 'SUGAR HONEY ICE TEA (Remix)'
  ],
  'Repertório do show de Singapura, em 29/11/2026. Em São Paulo as músicas e a ordem podem mudar.',
  'Songs played in Singapore on 29 November 2026. Songs and order may change in São Paulo.',
  'https://happymag.tv/babymonster-2026-choom-world-tour-setlist/',
  date '2026-12-22'
) on conflict (slug) do nothing;

insert into public.show_guide_dates (event_id, guide_id)
select e.id, g.id
from public.show_guides g
join public.agenda_events e on e.slug in ('babymonster-choom-sao-paulo-2027-03-18', 'babymonster-choom-sao-paulo-2027-03-19')
where g.slug = 'sao-paulo-2027'
on conflict (event_id) do nothing;
