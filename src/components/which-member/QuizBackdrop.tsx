/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from "react";

import { pictureOf } from "@/components/fan-image/ItemPicture";
import type { RankingItem } from "@/lib/ranking/items";
import { QUIZ_PHOTOS } from "@/lib/which-member/photos";

import "./which-member.css";

function Side({ item, right }: { item: RankingItem; right?: boolean }) {
  // Hidden on phones, where `lazy` also keeps the photo from being downloaded.
  return <img key={item.slug} src={pictureOf(item, QUIZ_PHOTOS, 640) ?? undefined} alt="" loading="lazy" draggable={false} className={`quiz-side ${right ? "quiz-side-right" : ""}`} />;
}

/** Stage behind the quiz: moving lights in the colors of two members and, on wide screens, their photos at the sides. `quiet` is for the screens with wide content. */
export default function QuizBackdrop({ left, right, quiet }: { left: RankingItem; right: RankingItem; quiet: boolean }) {
  return (
    <div aria-hidden="true" className={`quiz-stage ${quiet ? "quiz-stage-quiet" : ""}`} style={{ "--left": left.accent, "--right": right.accent } as CSSProperties}>
      <span className="quiz-light" />
      <span className="quiz-light quiz-light-right" />
      <Side item={left} />
      <Side item={right} right />
    </div>
  );
}
