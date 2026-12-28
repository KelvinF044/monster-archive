# Which member are you? (/which-member)

Fifteen questions: eight on the four scales of the MBTI and seven about habits. The result shows the closest member, the runner-up and the opposite, never the seven in order (a ranking of the members can start fights between fans).

- `src/lib/which-member/quiz.ts` has the questions, the portraits and the calculation. Each member is in exactly four of the seven habits, and `tests/which-member.test.mjs` checks that all of them come out about as often.
- The image is drawn in the browser (`src/components/fan-image`, shared with the rankings). No answer is stored or sent.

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

## Photos

`src/lib/which-member/photos.ts` picks one era photo of our storage for each member, for the first screen, the stage at the sides and the image. The profile photos are too close for the image. `face` is the center of the face, so every cut keeps it in the middle.
