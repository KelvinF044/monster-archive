-- Trophy Room: new "honor" kind (YouTube plaques, sales milestones) and more sourced entries.
-- Every new row is a DRAFT; the admin publishes after checking.
ALTER TABLE public.trophies DROP CONSTRAINT IF EXISTS trophies_kind_check;
ALTER TABLE public.trophies ADD CONSTRAINT trophies_kind_check
  CHECK (kind IN ('music_show', 'award', 'certification', 'honor'));

-- Better sources for two existing entries.
UPDATE public.trophies
SET source_url = 'https://www.soompi.com/article/1810499wpp/winners-of-2026-korea-first-brand-awards', updated_at = now()
WHERE ceremony = 'Korea First Brand Awards' AND year = 2026;
UPDATE public.trophies
SET source_url = 'https://www.soompi.com/article/1806278wpp/boynextdoor-team-cortis-cxm-le-sserafim-babymonster-nmixx-and-more-earn-circle-million-and-platinum-certifications', updated_at = now()
WHERE design = 'circle_double_platinum' AND work = 'WE GO UP' AND year = 2025;

INSERT INTO public.trophies (kind, design, ceremony, plaque, category, category_pt, work, year, award_date, source_url, notes_pt, notes_en) VALUES
  ('award', 'mama', 'MAMA Awards', 'MAMA', 'Fans'' Choice Top 10 – Female', 'Fans'' Choice Top 10 – Feminino', NULL, 2026, NULL,
   'https://kpopping.com/awards/mama/2026', NULL, NULL),
  ('award', 'd_awards', 'D Awards', 'D Awards', 'UPICK Popularity Award – Best Female Group', 'Prêmio de Popularidade UPICK – Melhor Grupo Feminino', NULL, 2026, '2026-02-11',
   'https://www.soompi.com/article/1818907wpp/winners-of-2026-d-awards', NULL, NULL),
  ('certification', 'circle_double_platinum', 'Circle Chart (Nemo album)', '2x Platina Nemo', 'Nemo album – Double Platinum', 'Álbum Nemo – Platina Dupla', 'BABYMONS7ER', 2024, NULL,
   'https://www.soompi.com/article/1695755wpp/zerobaseone-le-sserafim-babymonster-nmixx-seventeen-stray-kids-aespa-day6-and-more-earn-circle-million-and-platinum-certifications', NULL, NULL),
  ('certification', 'circle_platinum', 'Circle Chart (Nemo album)', 'Platina Nemo', 'Nemo album – Platinum', 'Álbum Nemo – Platina', 'DRIP', 2024, NULL,
   'https://www.soompi.com/article/1711084wpp/seventeen-aespa-itzy-babymonster-the-boyz-illit-triples-and-more-earn-circle-triple-million-and-platinum-certifications', NULL, NULL),
  ('certification', 'circle_double_platinum', 'Circle Chart (Nemo album)', '2x Platina Nemo', 'Nemo album – Double Platinum', 'Álbum Nemo – Platina Dupla', 'DRIP', 2025, NULL,
   'https://www.soompi.com/article/1715846wpp/ateez-txt-aespa-nct-dream-enhypen-jin-babymonster-and-more-earn-circle-million-and-platinum-certifications', NULL, NULL),
  ('certification', 'circle_double_platinum', 'Circle Chart', '2x Platina', 'Double Platinum (500,000 units)', 'Platina Dupla (500 mil unidades)', 'CHOOM', 2026, NULL,
   'https://www.soompi.com/article/1855040wpp/cortis-aespa-tws-babymonster-le-sserafim-illit-and-more-earn-circle-million-and-platinum-certifications', NULL, NULL),
  ('certification', 'circle_platinum', 'Circle Chart (Nemo album)', 'Platina Nemo', 'Nemo album – Platinum', 'Álbum Nemo – Platina', 'CHOOM', 2026, NULL,
   'https://www.soompi.com/article/1855040wpp/cortis-aespa-tws-babymonster-le-sserafim-illit-and-more-earn-circle-million-and-platinum-certifications', NULL, NULL),
  ('certification', 'riaj_gold', 'RIAJ (Japan)', 'RIAJ Ouro', 'Gold – streaming (50 million plays)', 'Ouro – streaming (50 milhões de plays)', 'DRIP', 2025, NULL,
   'https://www.soompi.com/article/1742339wpp/bigbang-i-dle-babymonster-and-ikon-earn-riaj-platinum-and-gold-certifications-for-streaming-in-japan', NULL, NULL),
  ('certification', 'riaj_platinum', 'RIAJ (Japan)', 'RIAJ Platina', 'Platinum – streaming (100 million plays)', 'Platina – streaming (100 milhões de plays)', 'DRIP', 2026, NULL,
   'https://www.soompi.com/article/1821815wpp/le-sserafim-twice-babymonster-and-huntr-x-earn-riaj-platinum-certifications-for-streaming-in-japan', NULL, NULL),
  ('certification', 'riaj_gold', 'RIAJ (Japan)', 'RIAJ Ouro', 'Gold – streaming (50 million plays)', 'Ouro – streaming (50 milhões de plays)', 'SHEESH', 2025, NULL,
   'https://www.soompi.com/article/1794418wpp/aespa-blackpink-seventeen-babymonster-newjeans-bts-and-tws-earn-riaj-platinum-and-gold-certifications-for-streaming-in-japan', NULL, NULL),
  ('certification', 'riaj_platinum', 'RIAJ (Japan)', 'RIAJ Platina', 'Platinum – streaming (100 million plays)', 'Platina – streaming (100 milhões de plays)', 'SHEESH', 2026, NULL,
   'https://www.soompi.com/article/1877072wpp/rose-illit-aespa-babymonster-and-shaun-earn-riaj-platinum-certifications-for-streaming-in-japan', NULL, NULL),
  ('certification', 'riaj_gold', 'RIAJ (Japan)', 'RIAJ Ouro', 'Gold – album (100,000 units)', 'Ouro – álbum (100 mil unidades)', 'WE GO UP', 2026, NULL,
   'https://www.soompi.com/article/1895356wpp/babymonster-seventeens-jxj-and-plave-earn-riaj-gold-certifications-in-japan', NULL, NULL),
  ('honor', 'yt_gold', 'YouTube', '1M inscritos', 'Gold Creator Award – 1 million subscribers', 'Placa de Ouro – 1 milhão de inscritos', NULL, 2023, '2023-02-18',
   'https://yg-life.com/archives/181555?lang=en', 'Data do marco de 1 milhão de inscritos no canal oficial.', 'Date the official channel reached 1 million subscribers.'),
  ('honor', 'yt_diamond', 'YouTube', '10M inscritos', 'Diamond Creator Award – 10 million subscribers', 'Placa de Diamante – 10 milhões de inscritos', NULL, 2025, '2025-09-09',
   'https://cms.yg-life.com/archives/194803?lang=en', 'Data do marco de 10 milhões de inscritos no canal oficial.', 'Date the official channel reached 10 million subscribers.'),
  ('honor', 'sales_million', 'Hanteo Chart', '1 milhão vendido', 'Million seller – cumulative sales', 'Million seller – vendas acumuladas', 'DRIP', 2025, NULL,
   'https://cms.yg-life.com/archives/193883?lang=en', 'Marco de vendas (Hanteo), não é um certificado oficial do Circle.', 'Sales milestone (Hanteo), not an official Circle certificate.');
