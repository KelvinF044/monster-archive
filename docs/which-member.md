# Which member are you? (/which-member)

Fifteen questions: eight on the four scales of the MBTI and seven about habits. Every game draws them from a list of 42 (24 of the scales and 18 of habits), and "Do it again" leaves the questions of the last game for last. The result shows the closest member, the runner-up and the opposite, never the seven in order (a ranking of the members can start fights between fans).

- `src/lib/which-member/questions.ts` has the questions. A habit has five to seven options, and the draw shows four. To add one, find a source and write it below.
- `src/lib/which-member/quiz.ts` has the draw, the portraits and the calculation. In every game each member is in exactly four of the seven habits, and `tests/which-member.test.mjs` checks that all of them come out about as often.
- The image is drawn in the browser (`src/components/fan-image`, shared with the rankings). No answer is stored or sent.
- A finished game adds one to `quiz_results` (`src/lib/which-member/count.ts` → `/api/track/quiz` → `record_quiz_result`): totals per day, country and member, with the first game of a browser apart from the repeated ones. No visitor id. Only the service role reads the table; do not publish an order of the seven.
- Below the result, `src/components/which-member/QuizNext.tsx` invites to the profile of the member and to the rest of the site (on 2026-12-28 only 14% of the visitors of the quiz opened another page). Its links use `prefetch={false}`: a busy quiz would load all those pages on the server for nothing.

## MBTI

What each member said last, checked on 2026-12-28 on [KProfiles](https://kprofiles.com/babymonster-members-profile/), which links the posts. It changes: update `MEMBER_MBTI` and the month in the note of `QuizResult.tsx`.

| Member | MBTI | When |
| --- | --- | --- |
| RUKA | ISTJ and ISFP | gave both (QQ Music, 2024) |
| PHARITA | INFP | October 2024, Weverse (INTP before) |
| ASA | ISFJ | 22 November 2026, Weverse (ENFP before) |
| AHYEON | ISTJ | April 2024, Weverse |
| RAMI | INFJ | QQ Music, 2024 (ISFJ in April 2023) |
| RORA | ENTP | June 2026; says she is the only E (INTP and ISTP before) |
| CHIQUITA | ISTP | QQ Music, 2024 |

## Habits

- [Interview on Yahoo, 2024](https://www.yahoo.com/entertainment/meet-babymonster-k-pop-rookies-110000830.html): RUKA dances against stress, filmed the others laughing, "all the charisma"; PHARITA's journal, "the elegant one"; ASA reminds the others of chores, CHIQUITA and the dishes; ASA and RORA cook; AHYEON listens to music staring at the ceiling and dislikes horror; RAMI's humor, new things and freestyle; RORA sleeps and is calm; CHIQUITA "very outgoing".
- [KProfiles](https://kprofiles.com/babymonster-members-profile/): AHYEON's "let's have fun with no regrets", ASA's laugh, PHARITA and anime, RORA and chocolate desserts.
- [Woody World](https://woodyworld.co/en/?p=12134): RORA speaks in the interviews. [Model Press](https://mdpr.jp/interview/amp/4696689): AHYEON tries first what she thinks is right.
- `src/data/members.ts`: PHARITA's walks, ASA's questions and lyrics, CHIQUITA's blind boxes, three months of training and lack of fear.
- Yahoo again: RUKA and malatang; AHYEON draws flowers and butterflies; RAMI makes melodies and is learning instruments; CHIQUITA makes digital art and talks with her mother.
- [KProfiles](https://kprofiles.com/babymonster-members-profile/) again: RUKA's Pilates; PHARITA's giraffes and birds, and the sand she dislikes; AHYEON eats spicy food although she can't handle it; RAMI is up for any challenge; RORA plays the piano, likes Harry Potter and dislikes mint chocolate; CHIQUITA's ramen and plushies.
- [ViVi, profiles](https://www.vivi.tv/post420224/): the seven mottos; RUKA likes cleaning her room and looks at clothes of select shops; PHARITA the older sister and black leather; ASA cooks and compares gummies; AHYEON buys clothes that suit her; RAMI clowns around; RORA the "dad" and her old digital camera. [ViVi, interview](https://www.vivi.tv/post421501/): ASA notices who is tired; AHYEON's mature thinking.
- [WWD Japan](https://www.wwdjapan.com/articles/1847114): how each one dresses; ASA the perfectionist (RUKA); AHYEON stays calm when something happens on stage (RAMI); CHIQUITA, Harry Potter and the theme park.
- [Sweety High](https://www.sweetyhigh.com/read/babymonster-deserve-interview): RUKA's memes; ASA's new recipes; AHYEON's curiosity; RORA draws and watches movies and shows; CHIQUITA laughs at the smallest things.
- [Chatty Chums](https://www.chattychums.com/articles/mindcrumbs/we-get-chatty-with-babymonster-before-they-bring-%EC%B6%A4-choom-to-auckland): the bungee jump (AHYEON bets CHIQUITA goes first), RUKA and heights, RUKA's café, AHYEON and local food, RORA and the sea.
- [ELLE Singapore](https://elle.com.sg/life-culture/babymonster-digital-cover-november-2024/): RUKA looks for solutions; PHARITA is shy; RAMI reads, drinks coffee and relies on herself.
- [CNN Brasil](https://www.cnnbrasil.com.br/pop/rumo-ao-grammy-grupo-de-k-pop-babymonster-quer-conquistar-o-mundo/): RUKA watches dramas; PHARITA's phone calls and coloring; CHIQUITA orders food with the others. Woody World: PHARITA talks with the members because they think differently; ASA likes buying clothes, bags and accessories.

## Photos

`src/lib/which-member/photos.ts` picks one era photo of our storage for each member, for the first screen, the stage at the sides and the image. The profile photos are too close for the image. `face` is the center of the face, so every cut keeps it in the middle.
