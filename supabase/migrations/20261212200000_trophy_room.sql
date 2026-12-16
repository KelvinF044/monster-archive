-- Status > Trophy Room: music show wins, awards and certifications, curated
-- by the administrator. Every trophy needs a source link. Rows start as
-- drafts (is_published = false) until a person checks them in /admin/trophies.

CREATE TABLE public.trophies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL CHECK (kind IN ('music_show', 'award', 'certification')),
  -- Which of the site's own trophy drawings to show (see src/lib/trophies/designs.ts).
  design text NOT NULL DEFAULT 'generic' CHECK (design ~ '^[a-z0-9_]{2,40}$'),
  ceremony text NOT NULL CHECK (char_length(ceremony) BETWEEN 1 AND 160),
  -- Short name for the plaque under the trophy (falls back to the ceremony).
  plaque text CHECK (plaque IS NULL OR char_length(plaque) BETWEEN 1 AND 40),
  category text CHECK (category IS NULL OR char_length(category) BETWEEN 1 AND 200),
  category_pt text CHECK (category_pt IS NULL OR char_length(category_pt) BETWEEN 1 AND 200),
  work text CHECK (work IS NULL OR char_length(work) BETWEEN 1 AND 200),
  year integer NOT NULL CHECK (year BETWEEN 2023 AND 2100),
  award_date date,
  source_url text NOT NULL CHECK (char_length(source_url) <= 608 AND source_url ~ '^https://[^\s]{4,}$'),
  notes_pt text CHECK (notes_pt IS NULL OR char_length(notes_pt) <= 600),
  notes_en text CHECK (notes_en IS NULL OR char_length(notes_en) <= 600),
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX trophies_kind_year_idx ON public.trophies (kind, year, award_date);

ALTER TABLE public.trophies ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.trophies FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.trophies TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.trophies TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trophies TO service_role;

-- anon cannot execute editorial_is_active_admin(), so visitors get their own policy.
CREATE POLICY "Visitors read published trophies" ON public.trophies
  FOR SELECT TO anon USING (is_published);
CREATE POLICY "Signed-in users read published trophies" ON public.trophies
  FOR SELECT TO authenticated USING (is_published OR public.editorial_is_active_admin());
CREATE POLICY "Administrators add trophies" ON public.trophies
  FOR INSERT TO authenticated WITH CHECK (public.editorial_is_active_admin());
CREATE POLICY "Administrators edit trophies" ON public.trophies
  FOR UPDATE TO authenticated USING (public.editorial_is_active_admin()) WITH CHECK (public.editorial_is_active_admin());
CREATE POLICY "Administrators delete trophies" ON public.trophies
  FOR DELETE TO authenticated USING (public.editorial_is_active_admin());

-- Starting list (drafts), researched on 2026-12-12. Each one has its source;
-- the administrator checks and publishes them. Wins from 2026 (CHOOM era,
-- 2026 ceremonies) still need to be added with their sources.
INSERT INTO public.trophies (kind, design, ceremony, plaque, category, category_pt, work, year, award_date, source_url) VALUES
  ('music_show', 'm_countdown', 'M Countdown', 'M Countdown', '1st place', '1º lugar', 'SHEESH', 2024, '2024-05-02',
   'https://www.soompi.com/article/1658690wpp/watch-babymonster-takes-1st-win-for-sheesh-on-m-countdown-performances-by-seventeen-ive-and-more'),
  ('music_show', 'm_countdown', 'M Countdown', 'M Countdown', '1st place', '1º lugar', 'WE GO UP', 2025, '2025-10-16',
   'https://www.soompi.com/article/1790911wpp/watch-babymonster-takes-1st-win-for-we-go-up-on-m-countdown-performances-by-nmixx-tws-and-more'),
  ('award', 'mama', 'MAMA Awards', 'MAMA', 'Fans'' Choice Top 10 – Female', 'Fans'' Choice Top 10 – Feminino', NULL, 2024, NULL,
   'https://www.soompi.com/article/1705441wpp/winners-of-2024-mama-awards-day-2'),
  ('award', 'mama', 'MAMA Awards', 'MAMA', 'Fans'' Choice Top 10 – Female', 'Fans'' Choice Top 10 – Feminino', NULL, 2025, NULL,
   'https://en.wikipedia.org/wiki/List_of_awards_and_nominations_received_by_Babymonster'),
  ('award', 'gda', 'Golden Disc Awards', 'Golden Disc', 'Rookie Artist of the Year', 'Artista Revelação do Ano', NULL, 2025, NULL,
   'https://www.soompi.com/article/1714060wpp/winners-of-2025-golden-disc-awards-day-2'),
  ('award', 'sma', 'Seoul Music Awards', 'Seoul Music', 'K-pop World Choice – Group', 'K-pop World Choice – Grupo', NULL, 2025, NULL,
   'https://www.soompi.com/article/1754184wpp/winners-of-the-34th-seoul-music-awards'),
  ('award', 'circle', 'Circle Chart Music Awards', 'Circle Chart', 'Rookie of the Year – Global Streaming', 'Revelação do Ano – Streaming Global', 'BATTER UP', 2024, NULL,
   'https://en.wikipedia.org/wiki/List_of_awards_and_nominations_received_by_Babymonster'),
  ('award', 'asian_pop', 'Asian Pop Music Awards', 'APMA', 'Best New Artist – Overseas', 'Melhor Artista Revelação – Exterior', 'DRIP', 2024, NULL,
   'https://en.wikipedia.org/wiki/List_of_awards_and_nominations_received_by_Babymonster'),
  ('award', 'asian_pop', 'Asian Pop Music Awards', 'APMA', 'Top 20 Songs of the Year', 'Top 20 Músicas do Ano', 'WE GO UP', 2025, NULL,
   'https://en.wikipedia.org/wiki/List_of_awards_and_nominations_received_by_Babymonster'),
  ('award', 'd_awards', 'D Awards', 'D Awards', 'Dreams Silver Label', 'Dreams Silver Label', NULL, 2025, NULL,
   'https://en.wikipedia.org/wiki/List_of_awards_and_nominations_received_by_Babymonster'),
  ('award', 'brand', 'Brand of the Year Awards', 'Brand of the Year', 'Best Female Rookie – Vietnam', 'Melhor Revelação Feminina – Vietnã', NULL, 2024, NULL,
   'https://en.wikipedia.org/wiki/List_of_awards_and_nominations_received_by_Babymonster'),
  ('award', 'brand', 'Korea First Brand Awards', 'First Brand', 'Female Rookie Idol – Vietnam', 'Idol Revelação Feminina – Vietnã', NULL, 2025, NULL,
   'https://en.wikipedia.org/wiki/List_of_awards_and_nominations_received_by_Babymonster'),
  ('award', 'brand', 'Korea First Brand Awards', 'First Brand', 'Female Idol – Hot Trend', 'Idol Feminina – Hot Trend', NULL, 2026, NULL,
   'https://en.wikipedia.org/wiki/List_of_awards_and_nominations_received_by_Babymonster'),
  ('certification', 'circle_platinum', 'Circle Chart', 'Platina', 'Platinum (250,000 units)', 'Platina (250 mil unidades)', 'BABYMONS7ER', 2024, '2024-10-10',
   'https://circlechart.kr/page_cert/chart.circle?serviceGbn=ALBUM'),
  ('certification', 'circle_platinum', 'Circle Chart', 'Platina', 'Platinum (250,000 units)', 'Platina (250 mil unidades)', 'DRIP', 2024, '2024-12-12',
   'https://circlechart.kr/page_cert/chart.circle?serviceGbn=ALBUM'),
  ('certification', 'circle_double_platinum', 'Circle Chart', '2x Platina', 'Double Platinum (500,000 units)', 'Platina Dupla (500 mil unidades)', 'WE GO UP', 2025, NULL,
   'https://circlechart.kr/page_cert/chart.circle?serviceGbn=ALBUM');
