/** What came back from the fans at the end of a scene (content/fan-echoes.ts): the texts, where they show up and the wall. */
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";

import { ECHO_WHO, LETTER_ECHOES, LIKED, SCENE_ECHOES, echoText, sceneEchoKey } from "../src/app/games/monster-stage/content/fan-echoes.ts";
import { wallTexts } from "../src/app/games/monster-stage/content/fan-wall.ts";
import { SCENES, getSceneText } from "../src/app/games/monster-stage/content/scenes.ts";
import { clone } from "../src/app/games/monster-stage/engine.ts";
import { wallOf } from "../src/app/games/monster-stage/fanwall.ts";
import { LETTERS } from "../src/app/games/monster-stage/meeting.ts";
import { finishScene, openScene } from "../src/app/games/monster-stage/plot.ts";
import { loadGame } from "../src/app/games/monster-stage/save.ts";
import { meetingAgency, storyAgency } from "../scripts/monster-stage-story-save.mjs";

const LOCALES = ["pt-BR", "en"], KEYS = [...Object.keys(SCENE_ECHOES), ...LETTERS.map((x) => `letter:${x}`)];

test("echoes: a real scene and choice, both languages, sizes, a picture, and nothing out of place", () => {
  assert.deepEqual(Object.keys(LETTER_ECHOES), [...LETTERS]);
  for (const key of KEYS) {
    const [id, choice] = key.split(":");
    if (id !== "letter") { assert.ok(SCENES[id], key); assert.equal(Boolean(getSceneText("en", id).choices), choice !== "-", key); assert.equal(sceneEchoKey(id, choice === "-" ? undefined : Number(choice)), key); }
    for (const locale of LOCALES) {
      const echo = echoText(locale, key, "Dahye"), said = [echo.when, ...echo.shots.map((s) => s.line), echo.post.text, ...echo.comments.map((c) => c.text)];
      assert.equal(echo.comments.length, 3);
      assert.equal(new Set([echo.post.by, ...echo.comments.map((c) => c.by)]).size, 4, `${key}: two with the same name`);
      assert.equal(new Set(echo.comments.map((c) => c.back)).size, 3, key);
      assert.ok(echo.when.length <= 60, echo.when);
      for (const line of [...echo.shots.map((s) => s.line), echo.post.text]) assert.ok(line.length <= 120, `${line.length} ${line}`);
      for (const { text } of echo.comments) assert.ok(text.length <= 90, text);
      for (const line of said) assert.doesNotMatch(line, /—|!!!|\.{3}|[{}]/, key);
      for (const { pic } of echo.shots) assert.ok(ECHO_WHO[pic] && existsSync(`public/games/monster-stage/fans/${pic}.webp`) && existsSync(`public/games/monster-stage/fans/s/${pic}.webp`), pic);
    }
    assert.doesNotMatch(JSON.stringify(echoText("pt-BR", key)), /\b(Ruka|Pharita|Asa|Ahyeon|Rami|Rora|Chiquita)\b/);
  }
  assert.ok(LIKED.every((x) => x.length === 2 && x.every((t) => t.length <= 90)));
  assert.equal(echoText("en", "nothing:0"), null);
  assert.equal(sceneEchoKey("seollal", 0), null);
});

test("echoes: after the debut the post is on the wall, with the same words and the same signature, also after a reload", () => {
  const s = clone(meetingAgency({ at: "final", team: 9 }));
  openScene(s, "tourTalk");
  const after = loadGame(JSON.stringify(finishScene(s, 0))), post = wallOf(after)[0];
  assert.deepEqual([post.topic, post.vars.echo], ["echo", "tourTalk:0"]);
  for (const locale of LOCALES) assert.equal(wallTexts(locale, wallOf(after)).get(post.n).text, echoText(locale, "tourTalk:0").post.text);
  assert.ok(wallOf(finishScene(s, 1))[0].vars.echo === "tourTalk:1");
  // Before the debut there is no wall, and the scene still ends.
  const early = storyAgency({ day: 112 });
  openScene(early, "danceCover");
  assert.equal(finishScene(early, 0).step, "hub");
});

test("echoes: the letter of the meeting comes back to the wall with the name of who wrote it", () => {
  const s = meetingAgency({ at: "done", team: 9 }), post = wallOf(s).find((p) => p.topic === "echo" && String(p.vars.echo).startsWith("letter:"));
  assert.ok(post?.who);
  assert.ok(!/\{n\}/.test(wallTexts("pt-BR", wallOf(s)).get(post.n).text));
});
