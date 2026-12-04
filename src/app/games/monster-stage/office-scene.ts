import * as Phaser from "phaser";

const width = 960;
const height = 540;
const waitingPoint = { x: 555, y: 465 };
const rehearsalPoint = { x: 752, y: 449 };

function makeTrainee(scene: Phaser.Scene) {
  const texture = scene.textures.createCanvas("trainee", 39, 49);
  if (!texture) throw new Error("Could not create the trainee texture");
  const ctx = texture.context;
  const ink = "#251829";
  const skin = "#efab89";
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };

  // Draw the original sprite at its native pixel size, from boots to hair.
  rect(9, 36, 9, 10, ink);
  rect(22, 36, 9, 10, ink);
  rect(10, 35, 7, 8, "#6c629e");
  rect(23, 35, 7, 8, "#6c629e");
  rect(11, 35, 3, 7, "#9082bc");
  rect(25, 36, 3, 6, "#a396cc");
  rect(6, 44, 12, 5, ink);
  rect(22, 44, 12, 5, ink);
  rect(7, 44, 10, 3, "#f2d5e7");
  rect(23, 44, 10, 3, "#f2d5e7");
  rect(7, 47, 10, 1, "#8c709d");
  rect(23, 47, 10, 1, "#8c709d");
  rect(10, 31, 20, 8, ink);
  rect(11, 32, 18, 6, "#706797");
  rect(12, 32, 16, 2, "#4e4278");

  rect(9, 21, 22, 12, ink);
  rect(8, 22, 6, 11, "#7e3b72");
  rect(27, 22, 6, 11, "#7e3b72");
  rect(4, 25, 8, 6, ink);
  rect(29, 24, 7, 6, ink);
  rect(4, 26, 7, 4, "#c96599");
  rect(29, 25, 7, 4, "#c96599");
  rect(2, 27, 3, 3, skin);
  rect(35, 25, 3, 3, skin);
  rect(12, 22, 16, 10, "#b35084");
  rect(13, 23, 14, 3, "#e281ac");
  rect(19, 22, 2, 9, "#764397");
  rect(19, 24, 1, 2, "#ffe6a3");
  rect(13, 30, 14, 2, "#f0a1bb");
  rect(17, 19, 6, 4, "#bc735f");

  rect(11, 4, 18, 19, ink);
  rect(9, 8, 22, 11, ink);
  rect(13, 2, 14, 4, ink);
  rect(11, 8, 4, 14, "#4e2b36");
  rect(25, 7, 5, 15, "#4e2b36");
  rect(14, 8, 12, 12, skin);
  rect(16, 19, 8, 2, skin);
  rect(11, 7, 17, 4, "#57313e");
  rect(14, 4, 12, 4, "#6d3a47");
  rect(15, 4, 7, 1, "#a35d62");
  rect(11, 9, 5, 6, "#684049");
  rect(22, 8, 6, 4, "#6d3a47");
  rect(16, 13, 2, 3, ink);
  rect(23, 13, 2, 3, ink);
  rect(16, 13, 1, 1, "#fff2dc");
  rect(23, 13, 1, 1, "#fff2dc");
  rect(15, 17, 2, 1, "#df827e");
  rect(24, 17, 2, 1, "#df827e");
  rect(19, 18, 3, 1, "#aa545d");
  rect(12, 11, 4, 2, "#ffd990");
  texture.refresh();
}

class OfficeScene extends Phaser.Scene {
  private trainee?: Phaser.GameObjects.Image;
  private shadow?: Phaser.GameObjects.Ellipse;
  private walk?: Phaser.Tweens.Tween;
  private dance?: Phaser.Tweens.Tween;
  private atRehearsal = false;
  private training = false;

  preload() {
    this.load.image("office", "/monster-stage/office.webp");
  }

  create() {
    if (this.textures.exists("office")) this.add.image(0, 0, "office").setOrigin(0).setDisplaySize(width, height);
    makeTrainee(this);
    this.shadow = this.add.ellipse(waitingPoint.x, waitingPoint.y, 105, 22, 0x211624, 0.58);
    this.trainee = this.add.image(waitingPoint.x, waitingPoint.y, "trainee").setOrigin(0.5, 1).setScale(3);
    if (this.atRehearsal) this.moveTrainee();
  }

  setActivity(atRehearsal: boolean, training: boolean) {
    const locationChanged = this.atRehearsal !== atRehearsal;
    const trainingChanged = this.training !== training;
    this.atRehearsal = atRehearsal;
    this.training = training;
    if (locationChanged) this.moveTrainee();
    else if (trainingChanged && !this.walk) this.showTraining();
  }

  private moveTrainee() {
    const { trainee, shadow } = this;
    if (!trainee || !shadow) return;
    this.walk?.remove();
    this.walk = undefined;
    this.dance?.remove();
    this.dance = undefined;

    const destination = this.atRehearsal ? rehearsalPoint : waitingPoint;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const distance = Phaser.Math.Distance.Between(shadow.x, shadow.y, destination.x, destination.y);
    if (reducedMotion || distance < 1) {
      trainee.setPosition(destination.x, destination.y).setAngle(0);
      shadow.setPosition(destination.x, destination.y);
      this.showTraining();
      return;
    }

    const start = { x: shadow.x, y: shadow.y };
    const steps = Math.max(1, Math.round(distance / 40));
    const travel = { progress: 0 };
    this.walk = this.tweens.add({
      targets: travel,
      progress: 1,
      duration: distance * 3.6,
      ease: "Linear",
      onUpdate: () => {
        const x = Phaser.Math.Linear(start.x, destination.x, travel.progress);
        const y = Phaser.Math.Linear(start.y, destination.y, travel.progress);
        const step = Math.sin(travel.progress * Math.PI * steps);
        shadow.setPosition(x, y);
        trainee.setPosition(x, y - Math.abs(step) * 7).setAngle(step * 4);
      },
      onComplete: () => {
        this.walk = undefined;
        this.showTraining();
      },
    });
  }

  private showTraining() {
    const { trainee, shadow } = this;
    if (!trainee || !shadow) return;
    this.dance?.remove();
    this.dance = undefined;

    const point = this.atRehearsal ? rehearsalPoint : waitingPoint;
    trainee.setPosition(point.x, point.y).setAngle(0);
    shadow.setPosition(point.x, point.y);
    if (!this.training || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    this.dance = this.tweens.add({
      targets: trainee,
      x: point.x + 24,
      y: point.y - 14,
      angle: 8,
      ease: "Sine.InOut",
      duration: 480,
      yoyo: true,
      repeat: -1,
      onUpdate: () => shadow.setX(trainee.x),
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
    setActivity: (atRehearsal: boolean, training: boolean) => scene.setActivity(atRehearsal, training),
    destroy: () => game.destroy(true),
  };
}
