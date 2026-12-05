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
  shadow: Phaser.GameObjects.Image;
  home: { x: number; y: number };
  walking?: Phaser.Tweens.Tween;
  animation?: Phaser.Tweens.Tween;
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
  private motion?: MediaQueryList;
  private manager?: Actor;

  preload() {
    this.load.image("office", "/monster-stage/office.webp");
  }

  create() {
    if (this.textures.exists("office")) this.add.image(0, 0, "office").setOrigin(0).setDisplaySize(width, height);
    this.makeShadow();
    this.motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.motion.addEventListener("change", this.onMotionChange);
    const stopWatching = () => this.motion?.removeEventListener("change", this.onMotionChange);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, stopWatching);
    this.events.once(Phaser.Scenes.Events.DESTROY, stopWatching);
    this.manager = this.addActor("manager", managerPoint);
    this.ready = true;
    this.updateActors();
  }

  setActivity(activity: OfficeActivity) {
    const previous = this.activity;
    this.activity = activity;
    if (this.ready) this.updateActors(previous);
  }

  private onMotionChange = () => {
    if (this.manager) this.settleActor(this.manager, false);
    for (const [id, actor] of this.actors) {
      actor.walking?.remove();
      actor.walking = undefined;
      this.settleActor(actor, this.activity.rehearsal === id);
    }
  };

  private makeShadow() {
    const surface = this.textures.createCanvas("floor-shadow", 64, 64);
    if (!surface) throw new Error("Could not create the floor shadow");
    const context = surface.context;
    const gradient = context.createRadialGradient(32, 32, 4, 32, 32, 32);
    gradient.addColorStop(0, "rgba(18, 11, 20, 0.66)");
    gradient.addColorStop(0.58, "rgba(18, 11, 20, 0.33)");
    gradient.addColorStop(1, "rgba(18, 11, 20, 0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
    surface.refresh();
  }

  private floorScale(y: number) {
    return Phaser.Math.Linear(1.82, 2.2, Phaser.Math.Clamp((y - 408) / 82, 0, 1));
  }

  private addActor(id: CharacterId, home: Actor["home"]): Actor {
    if (!this.textures.exists(id)) {
      const texture = this.textures.createCanvas(id, characterWidth, characterHeight);
      if (!texture) throw new Error("Could not create a character texture");
      paintCharacter(texture.context, id);
      texture.refresh();
    }
    const shadow = this.add.image(home.x, home.y, "floor-shadow");
    const sprite = this.add.image(home.x, home.y, id).setOrigin(0.5, 1);
    const actor = { home, sprite, shadow };
    this.settleActor(actor, false);
    return actor;
  }

  private updateActors(previous?: OfficeActivity) {
    const { roster, rehearsal, running } = this.activity;
    for (const [id, actor] of this.actors) {
      if (roster.includes(id)) continue;
      actor.walking?.remove();
      actor.animation?.remove();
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
        this.settleActor(actor, this.activity.rehearsal === id);
      }
    });
  }

  private positionActor(actor: Actor, x: number, y: number, lift = 0, angle = 0) {
    const scale = this.floorScale(y);
    actor.shadow.setPosition(x, y + 1).setDisplaySize(37 * scale, 12 * scale).setDepth(y - 1).setAlpha(1 - lift * 0.035);
    actor.sprite.setPosition(x, y - lift).setScale(scale).setDepth(y).setAngle(angle);
  }

  private moveActor(id: TraineeId, actor: Actor) {
    actor.walking?.remove();
    actor.walking = undefined;
    actor.animation?.remove();
    actor.animation = undefined;
    const destination = this.activity.rehearsal === id ? rehearsalPoint : actor.home;
    const start = { x: actor.shadow.x, y: actor.shadow.y - 1 };
    const distance = Phaser.Math.Distance.Between(start.x, start.y, destination.x, destination.y);
    if (distance < 1 || this.motion?.matches) {
      this.settleActor(actor, this.activity.rehearsal === id);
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
        this.settleActor(actor, this.activity.rehearsal === id);
      },
    });
  }

  private settleActor(actor: Actor, atRehearsal: boolean) {
    const point = atRehearsal ? rehearsalPoint : actor.home;
    actor.animation?.remove();
    actor.animation = undefined;
    this.positionActor(actor, point.x, point.y);
    if (this.motion?.matches) return;

    if (atRehearsal && this.activity.running) {
      actor.animation = this.tweens.add({
        targets: actor.sprite,
        x: point.x + 21,
        y: point.y - 13,
        angle: 8,
        ease: "Sine.InOut",
        duration: 480,
        yoyo: true,
        repeat: -1,
        onUpdate: () => actor.shadow.setX(actor.sprite.x).setAlpha(1 - (point.y - actor.sprite.y) * 0.035),
      });
      return;
    }

    actor.animation = this.tweens.add({
      targets: actor.sprite,
      scaleY: this.floorScale(point.y) * 1.025,
      duration: 880 + point.x % 270,
      ease: "Sine.InOut",
      yoyo: true,
      repeat: -1,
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
