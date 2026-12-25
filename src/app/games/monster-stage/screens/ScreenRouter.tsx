import type { Locale } from "@/lib/i18n/config";

import { hireCandidates, rollFirstAudition, type GameState } from "../engine";
import { EvalResult, EvalSetup } from "../evaluation";
import { runShowcase, startVantaOffer } from "../phase0";
import { evalStageOpen, runEvaluation } from "../phase1";
import { COMMENT_VERSIONS, getPhase1Copy } from "../phase1-copy";
import { promoOf } from "../promo";
import { getScene } from "../story";
import { FirstTimeHint } from "../tutorial";
import { getTutorialCopy } from "../tutorial-copy";
import type { Copy } from "../ui/shared";
import AuditionScreen from "./AuditionScreen";
import DebutNightScreen from "./debut/DebutNightScreen";
import DebutResultScreen from "./debut/DebutResultScreen";
import FinalLineupScreen from "./final/FinalLineupScreen";
import FinalResultScreen from "./final/FinalResultScreen";
import FinalSetupScreen from "./final/FinalSetupScreen";
import Phase1DoneScreen from "./final/Phase1DoneScreen";
import Phase2DoneScreen from "./final/Phase2DoneScreen";
import HubScreen from "./HubScreen";
import MeetingScreen from "./meeting/MeetingScreen";
import Phase1Scene from "./Phase1Scene";
import PhaseDoneScreen from "./PhaseDoneScreen";
import ShowResultScreen from "./promo/ShowResultScreen";
import ShowScreen from "./promo/ShowScreen";
import SigningScreen from "./promo/SigningScreen";
import SetupScreen from "./SetupScreen";
import ShowcaseResultScreen from "./ShowcaseResultScreen";
import ShowcaseSetupScreen from "./ShowcaseSetupScreen";
import SongResultScreen from "./SongResultScreen";
import SongStageScreen from "./SongStageScreen";
import StoryScene from "./StoryScene";

/** Picks the screen for the current step of the game. */
export default function ScreenRouter({ game, setGame, copy, locale, reset, frozen = false, openSave, openFeedback }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; reset: () => void;
  /** True while a window outside the agency (save/load) is open: the clock stops. */
  frozen?: boolean;
  openSave?: () => void;
  /** The opinion card of the testers (P6). */
  openFeedback?: () => void;
}) {
  const vars = { agency: game.agencyName || "…", manager: game.managerName || "…" };
  const known = game.helpSeen ?? [];
  const evalHint = !known.includes("evaluation") ? "evaluation" : (game.evals?.length ?? 0) > 0 && evalStageOpen(game) && !known.includes("evalStage") ? "evalStage" : null;
  /** P5: the final night and the lineup explain themselves once. */
  const storyHint = game.step === "final-setup" ? "finalSetup" : game.step === "final-lineup" ? "finalLineup" : game.step === "debut-night" ? "debutNight" : game.step === "show" && !promoOf(game)?.now ? "show" : game.step === "signing" ? "signing" : game.step === "meeting" ? "meeting" : null;
  const hint = storyHint && !known.includes(storyHint) ? (
    <FirstTimeHint id={storyHint} text={getTutorialCopy(locale).hints[storyHint]} copy={copy} onClose={() => setGame({ ...game, helpSeen: [...known, storyHint] })} />
  ) : null;
  switch (game.step) {
    case "intro":
      return <StoryScene lines={getScene(locale, "intro", vars)} copy={copy} onDone={() => setGame({ ...game, step: "setup" })} />;
    case "setup":
      return <SetupScreen copy={copy} onDone={(agencyName, managerName) => setGame({ ...game, agencyName, managerName, step: "audition-intro" })} />;
    case "audition-intro":
      return <StoryScene lines={getScene(locale, "auditionIntro", vars)} copy={copy}
        onDone={() => setGame({ ...rollFirstAudition(game), step: "first-audition" })} />;
    case "first-audition":
      return <AuditionScreen game={game} copy={copy} locale={locale} pickExactly={3}
        onHire={(ids) => setGame({ ...hireCandidates(game, ids), step: "after-audition" })} />;
    case "after-audition":
      return <StoryScene lines={getScene(locale, "afterAudition", vars)} copy={copy} onDone={() => setGame({ ...game, step: "hub" })} />;
    case "scene-vanta":
      return <StoryScene key="vanta" lines={getScene(locale, "vanta", vars)} copy={copy} onDone={() => setGame(startVantaOffer(game))} />;
    case "scene-invite":
      return <StoryScene key="invite" lines={getScene(locale, "invite", vars)} copy={copy} onDone={() => setGame({ ...game, step: "hub", seen: [...game.seen, "invite"] })} />;
    case "showcase-setup":
      return <ShowcaseSetupScreen game={game} copy={copy} onStart={(lineup, song, performance, killing) => setGame(runShowcase(game, lineup, song, performance, killing))} />;
    case "showcase-result":
      return <ShowcaseResultScreen game={game} copy={copy} locale={locale} onDone={() => setGame({ ...game, step: "hub" })} />;
    case "news":
      return <StoryScene lines={getScene(locale, "news", vars)} copy={copy} onDone={() => setGame({ ...game, step: "phase-done", phaseDone: true })} />;
    case "phase1-intro":
      return <StoryScene key="p1" lines={getPhase1Copy(locale).intro(vars.agency)} copy={copy} onDone={() => setGame({ ...game, step: "hub", seen: [...game.seen, "phase1"] })} />;
    case "song-stage":
      return <SongStageScreen game={game} setGame={setGame} copy={copy} locale={locale} />;
    case "song-result":
      return <SongResultScreen game={game} copy={copy} locale={locale} onDone={() => setGame({ ...game, step: "hub" })} />;
    case "eval-setup":
      return (
        <>
          <EvalSetup game={game} locale={locale} onStart={(types) => setGame(runEvaluation(game, types, COMMENT_VERSIONS))} />
          {/* One-time hints: the first monthly evaluation, and the song for the judges from the second one on. */}
          {evalHint ? (
            <FirstTimeHint id={evalHint} text={getTutorialCopy(locale).hints[evalHint]} copy={copy}
              onClose={() => setGame({ ...game, helpSeen: [...(game.helpSeen ?? []), evalHint] })} />
          ) : null}
        </>
      );
    case "eval-result":
      return <EvalResult game={game} locale={locale} onDone={() => setGame({ ...game, step: "hub" })} />;
    case "scene":
      return <Phase1Scene key={`${game.plot?.now?.id}-${game.day}`} game={game} setGame={setGame} locale={locale} />;
    case "final-setup":
      return <><FinalSetupScreen game={game} setGame={setGame} locale={locale} />{hint}</>;
    case "final-result":
      return <FinalResultScreen game={game} setGame={setGame} locale={locale} />;
    case "final-lineup":
      return <><FinalLineupScreen game={game} setGame={setGame} locale={locale} />{hint}</>;
    case "phase1-done":
      return <Phase1DoneScreen game={game} setGame={setGame} locale={locale} reset={reset} openFeedback={openFeedback} />;
    case "debut-night":
      return <><DebutNightScreen game={game} setGame={setGame} locale={locale} />{hint}</>;
    case "debut-result":
      return <DebutResultScreen game={game} setGame={setGame} locale={locale} />;
    case "show":
      return <><ShowScreen key={game.day} game={game} setGame={setGame} locale={locale} />{hint}</>;
    case "show-result":
      return <ShowResultScreen game={game} setGame={setGame} locale={locale} />;
    case "signing":
    case "signing-result":
      return <><SigningScreen key={game.day} game={game} setGame={setGame} locale={locale} />{hint}</>;
    case "meeting":
    case "meeting-result":
      return <><MeetingScreen key={game.day} game={game} setGame={setGame} locale={locale} />{hint}</>;
    case "phase2-done":
      return <Phase2DoneScreen game={game} setGame={setGame} locale={locale} openFeedback={openFeedback} />;
    case "phase-done":
      return <PhaseDoneScreen game={game} setGame={setGame} copy={copy} locale={locale} reset={reset} openFeedback={openFeedback} />;
    default:
      // First time the agency holds 8 trainees: Han Seol explains the 10-trainee limit and the reserves.
      if (game.step === "hub" && game.trainees.length >= 8 && !game.seen.includes("rosterEight")) {
        return <StoryScene key="rosterEight" lines={getScene(locale, "rosterEight", vars)} copy={copy} onDone={() => setGame({ ...game, seen: [...game.seen, "rosterEight"] })} />;
      }
      return <HubScreen game={game} setGame={setGame} copy={copy} locale={locale} reset={reset} frozen={frozen} openSave={openSave} openFeedback={openFeedback} />;
  }
}
