import type { CSSProperties } from "react";

import type { SceneDone } from "../../plot";
import { BodyArt, reachOf } from "../../screens/scene/body";
import Place, { Weather } from "../../screens/scene/Place";
import { airOf } from "../../screens/scene/stage";
import { sceneBg, type presentIn } from "./pages";

/** The painted page: the place of the scene, still alive, with who was there. It fills its parent. */
export default function Picture({ done, people }: { done: SceneDone; people: ReturnType<typeof presentIn> }) {
  const bg = sceneBg(done), air = airOf(done.id, bg), list = people.slice(0, 7), n = list.length, behind = n > 4 ? Math.ceil(n / 2) : 0;
  return (
    <span aria-hidden="true" className="absolute inset-0 block overflow-hidden [container-type:size]">
      <Place id={bg} air={air} />
      <i className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(transparent,rgba(20,6,50,0.55))]" />
      <span className="absolute inset-0 block" style={{ "--h": `min(${n > 3 ? 13.5 : 16}cqh, ${[24, 24, 17, 12.5, 10][n] ?? 11}cqw)` } as CSSProperties}>
        {list.map(({ body, expression }, i) => {
          if (behind) {
            const front = i >= behind, m = front ? n - behind : behind, k = front ? i - behind : i, edge = front ? 24 : 14;
            return <span key={body.key} className="absolute block" style={{ left: `${edge + (k * (100 - 2 * edge)) / (m - 1)}cqw`, top: `max(${front ? 60 : 34}cqh, calc(100cqh - var(--h) * ${reachOf(body).toFixed(2)}))`, zIndex: front ? 2 : 1 }}><span className="ms-breathe block" style={{ animationDelay: `${-i * 0.9}s` }}><BodyArt body={body} expression={expression} /></span></span>;
          }
          const x = n === 1 ? 50 : (n === 2 ? 28 : n === 3 ? 18 : 14) + (i * (100 - 2 * (n === 2 ? 28 : n === 3 ? 18 : 14))) / (n - 1), y = 50 + (i % 2 ? -6 : 2);
          return (
            <span key={body.key} className="absolute block" style={{ left: `${x}cqw`, top: `max(${y}cqh, calc(100cqh - var(--h) * ${reachOf(body).toFixed(2)}))`, zIndex: i % 2 ? 1 : 2 }}>
              <span className="ms-breathe block" style={{ animationDelay: `${-i * 1.3}s`, filter: "drop-shadow(0 0 0.7rem rgba(20,6,50,0.5))" }}><BodyArt body={body} expression={expression} /></span>
            </span>
          );
        })}
      </span>
      <Weather id={bg} air={air} />
    </span>
  );
}
