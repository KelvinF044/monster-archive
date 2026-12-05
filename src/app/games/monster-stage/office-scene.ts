import * as Phaser from "phaser";
import { characterHeight, characterWidth, paintCharacter } from "./character-art";
import type { CharacterId } from "./character-art";
import { roomBackgrounds } from "./rooms";
import type { StageRoom } from "./rooms";
import { candidates } from "./roster";
import type { TraineeId } from "./roster";

const width = 960;
const height = 540;
const roomPositions = {
  office: { manager: { x: 310, y: 400 }, waiting: [{ x: 444, y: 429 }, { x: 521, y: 468 }] },
  studio: { manager: { x: 330, y: 444 }, waiting: [{ x: 487, y: 465 }, { x: 623, y: 490 }] },
} as const;
const rehearsalPoint = { x: 626, y: 402 };
const recordingPoint = { x: 710, y: 442 };
const supportPoint = { x: 465, y: 447 };

type Actor = {
  sprite: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Image;
  destination: { x: number; y: number };
  performing: boolean;
  walking?: Phaser.Tweens.Tween;
  animation?: Phaser.Tweens.Tween;
};

export type OfficeActivity = {
  roster: readonly TraineeId[];
  rehearsal: TraineeId | null;
  support: TraineeId | null;
};

class OfficeScene extends Phaser.Scene {
  private actors = new Map<TraineeId, Actor>();
  private activity: OfficeActivity = { roster: [], rehearsal: null, support: null };
  private ready = false;
  private motion?: MediaQueryList;
  private reducedMotion = false;
  private manager?: Actor;
  private rehearsalCue?: Phaser.GameObjects.Ellipse;

  constructor(private readonly room: StageRoom) {
    super();
  }

  preload() {
    this.load.image("room", roomBackgrounds[this.room]);
  }

  create() {
    if (this.textures.exists("room")) this.add.image(0, 0, "room").setOrigin(0).setDisplaySize(width, height);
    this.makeShadow();
    if (this.room === "office") this.rehearsalCue = this.add.ellipse(0, 0, 92, 23).setVisible(false);
    this.motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.reducedMotion = this.motion.matches;
    this.manager = this.addActor("manager", roomPositions[this.room].manager);
    this.ready = true;
    this.updateActors();
  }

  setActivity(activity: OfficeActivity) {
    this.activity = activity;
    if (this.ready) this.updateActors();
  }

  update() {
    const reducedMotion = this.motion?.matches ?? false;
    if (reducedMotion !== this.reducedMotion) {
      this.reducedMotion = reducedMotion;
      if (this.manager) this.settleActor(this.manager);
      for (const actor of this.actors.values()) {
        actor.walking?.remove();
        actor.walking = undefined;
        this.settleActor(actor);
      }
    }

    const active = this.activity.rehearsal && this.actors.get(this.activity.rehearsal);
    if (active && this.rehearsalCue) {
      const { x, y, depth } = active.shadow;
      this.rehearsalCue.setPosition(x, y).setDepth(depth - 1);
    }
  }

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
    return Phaser.Math.Linear(1.66, 2.05, Phaser.Math.Clamp((y - 395) / 95, 0, 1));
  }

  private addActor(id: CharacterId, home: Actor["destination"]): Actor {
    if (!this.textures.exists(id)) {
      const texture = this.textures.createCanvas(id, characterWidth, characterHeight);
      if (!texture) throw new Error("Could not create a character texture");
      paintCharacter(texture.context, id);
      texture.refresh();
    }
    const shadow = this.add.image(home.x, home.y, "floor-shadow");
    const sprite = this.add.image(home.x, home.y, id).setOrigin(0.5, 1);
    const actor = { destination: home, performing: false, sprite, shadow };
    this.settleActor(actor);
    return actor;
  }

  private updateActors() {
    const { roster, rehearsal, support } = this.activity;
    if (this.rehearsalCue) {
      this.rehearsalCue.setVisible(rehearsal !== null);
      if (rehearsal) {
        const color = Phaser.Display.Color.HexStringToColor(candidates[rehearsal].color).color;
        this.rehearsalCue.setFillStyle(color, 0.2).setStrokeStyle(2, color, 0.9);
      }
    }
    for (const [id, actor] of this.actors) {
      if (roster.includes(id)) continue;
      actor.walking?.remove();
      actor.animation?.remove();
      actor.sprite.destroy();
      actor.shadow.destroy();
      this.actors.delete(id);
    }
    roster.forEach((id, slot) => {
      const home = roomPositions[this.room].waiting[slot];
      if (!home) return;
      const actor = this.actors.get(id) ?? this.addActor(id, home);
      this.actors.set(id, actor);
      const performing = rehearsal === id;
      const point = performing ? (this.room === "studio" ? recordingPoint : rehearsalPoint) : support === id ? supportPoint : home;
      const changedPerformance = actor.performing !== performing;
      actor.performing = performing;
      if (actor.destination !== point) {
        actor.destination = point;
        this.moveActor(actor);
      } else if (changedPerformance && !actor.walking) {
        this.settleActor(actor);
      }
    });
  }

  private positionActor(actor: Actor, x: number, y: number, lift = 0, angle = 0) {
    const scale = this.floorScale(y);
    actor.shadow.setPosition(x, y + 1).setDisplaySize(37 * scale, 12 * scale).setDepth(y - 1).setAlpha(1 - lift * 0.035);
    actor.sprite.setPosition(x, y - lift).setScale(scale).setDepth(y).setAngle(angle);
  }

  private moveActor(actor: Actor) {
    actor.walking?.remove();
    actor.walking = undefined;
    actor.animation?.remove();
    actor.animation = undefined;
    const { destination } = actor;
    const start = { x: actor.shadow.x, y: actor.shadow.y - 1 };
    const distance = Phaser.Math.Distance.Between(start.x, start.y, destination.x, destination.y);
    if (distance < 1 || this.reducedMotion) {
      this.settleActor(actor);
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
        this.settleActor(actor);
      },
    });
  }

  private settleActor(actor: Actor) {
    const point = actor.destination;
    actor.animation?.remove();
    actor.animation = undefined;
    this.positionActor(actor, point.x, point.y);
    if (this.reducedMotion) return;

    if (actor.performing) {
      const recording = this.room === "studio";
      actor.animation = this.tweens.add({
        targets: actor.sprite,
        x: point.x + (recording ? 6 : 21),
        y: point.y - (recording ? 4 : 13),
        angle: recording ? 3 : 8,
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

export function mountOffice(parent: HTMLDivElement, room: StageRoom) {
  const scene = new OfficeScene(room);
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
