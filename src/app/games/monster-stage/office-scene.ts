import * as Phaser from "phaser";
import { characterHeight, characterWidth, paintCharacter } from "./character-art";
import type { CharacterId } from "./character-art";
import type { TraineeId } from "./roster";

const width = 960;
const height = 540;
const managerPoint = { x: 383, y: 434 };
const waitingPoints = [{ x: 520, y: 460 }, { x: 625, y: 486 }] as const;
const rehearsalPoint = { x: 764, y: 449 };

type Actor = {
  sprite: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Ellipse;
  home: { x: number; y: number };
  walking?: Phaser.Tweens.Tween;
  rehearsing?: Phaser.Tweens.Tween;
};

export type OfficeActivity = {
  roster: readonly TraineeId[];
  rehearsal: TraineeId | null;
  running: boolean;
};

class OfficeScene extends Phaser.Scene {
  private actors = new Map<TraineeId, Actor>();
  private activity: OfficeActivity = { roster: [], rehearsal: null, running: false };
  private ready = false;

  preload() {
    this.load.image("office", "/monster-stage/office.webp");
  }

  create() {
    if (this.textures.exists("office")) this.add.image(0, 0, "office").setOrigin(0).setDisplaySize(width, height);
    this.addActor("manager", managerPoint);
    this.ready = true;
    this.updateActors();
  }

  setActivity(activity: OfficeActivity) {
    const previous = this.activity;
    this.activity = activity;
    if (this.ready) this.updateActors(previous);
  }

  private addActor(id: CharacterId, home: Actor["home"]): Actor {
    if (!this.textures.exists(id)) {
      const texture = this.textures.createCanvas(id, characterWidth, characterHeight);
      if (!texture) throw new Error("Could not create a character texture");
      paintCharacter(texture.context, id);
      texture.refresh();
    }
    const shadow = this.add.ellipse(home.x, home.y, 80, 16, 0x211624, 0.58).setDepth(home.y - 1);
    const sprite = this.add.image(home.x, home.y, id).setOrigin(0.5, 1).setScale(2.25).setDepth(home.y);
    return { home, sprite, shadow };
  }

  private updateActors(previous?: OfficeActivity) {
    const { roster, rehearsal, running } = this.activity;
    for (const [id, actor] of this.actors) {
      if (roster.includes(id)) continue;
      actor.walking?.remove();
      actor.rehearsing?.remove();
      actor.sprite.destroy();
      actor.shadow.destroy();
      this.actors.delete(id);
    }
    roster.forEach((id, slot) => {
      const home = waitingPoints[slot];
      if (!home) return;
      const existing = this.actors.get(id);
      const actor = existing ?? this.addActor(id, home);
      this.actors.set(id, actor);
      const wasAtRehearsal = Boolean(existing && previous?.rehearsal === id);
      const isAtRehearsal = rehearsal === id;
      if (wasAtRehearsal !== isAtRehearsal || actor.home !== home) {
        actor.home = home;
        this.moveActor(id, actor);
      } else if (isAtRehearsal && running !== previous?.running && !actor.walking) {
        this.showTraining(id, actor);
      }
    });
  }

  private positionActor(actor: Actor, x: number, y: number, lift = 0, angle = 0) {
    actor.shadow.setPosition(x, y).setDepth(y - 1);
    actor.sprite.setPosition(x, y - lift).setDepth(y).setAngle(angle);
  }

  private moveActor(id: TraineeId, actor: Actor) {
    actor.walking?.remove();
    actor.walking = undefined;
    actor.rehearsing?.remove();
    actor.rehearsing = undefined;
    const destination = this.activity.rehearsal === id ? rehearsalPoint : actor.home;
    const start = { x: actor.shadow.x, y: actor.shadow.y };
    const distance = Phaser.Math.Distance.Between(start.x, start.y, destination.x, destination.y);
    if (distance < 1 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      this.showTraining(id, actor);
      return;
    }

    const steps = Math.max(1, Math.round(distance / 40));
    const travel = { progress: 0 };
    actor.walking = this.tweens.add({
      targets: travel,
      progress: 1,
      duration: distance * 3.6,
      ease: "Linear",
      onUpdate: () => {
        const x = Phaser.Math.Linear(start.x, destination.x, travel.progress);
        const y = Phaser.Math.Linear(start.y, destination.y, travel.progress);
        const step = Math.sin(travel.progress * Math.PI * steps);
        this.positionActor(actor, x, y, Math.abs(step) * 7, step * 4);
      },
      onComplete: () => {
        actor.walking = undefined;
        this.showTraining(id, actor);
      },
    });
  }

  private showTraining(id: TraineeId, actor: Actor) {
    const atRehearsal = this.activity.rehearsal === id;
    const point = atRehearsal ? rehearsalPoint : actor.home;
    actor.rehearsing?.remove();
    actor.rehearsing = undefined;
    this.positionActor(actor, point.x, point.y);
    if (!atRehearsal || !this.activity.running || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    actor.rehearsing = this.tweens.add({
      targets: actor.sprite,
      x: point.x + 24,
      y: point.y - 14,
      angle: 8,
      ease: "Sine.InOut",
      duration: 480,
      yoyo: true,
      repeat: -1,
      onUpdate: () => actor.shadow.setX(actor.sprite.x),
    });
  }
}

export function mountOffice(parent: HTMLDivElement) {
  const scene = new OfficeScene();
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent,
    width,
    height,
    transparent: true,
    pixelArt: true,
    banner: false,
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false },
    scale: { mode: Phaser.Scale.NONE },
    scene,
  });
  return {
    setActivity: (activity: OfficeActivity) => scene.setActivity(activity),
    destroy: () => game.destroy(true),
  };
}
