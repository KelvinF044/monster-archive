/**
 * Where the head is in each trainee illustration (448x608): centre x, centre y and chin. Same numbers as
 * scripts/monster-stage-cutouts.py and stage/scene/performers.ts. The illustrations do not frame everybody the
 * same way, so whoever puts two people side by side evens them out with this.
 */
export const FACE_BOX: readonly (readonly [x: number, y: number, chin: number])[] = [
  [222, 215, 322], [232, 210, 320], [224, 185, 270], [221, 200, 292], [225, 182, 255], [222, 292, 430], [199, 227, 340], [216, 372, 475], [225, 215, 332],
  [212, 215, 308], [224, 215, 312], [216, 240, 370], [225, 282, 397], [224, 257, 338], [229, 202, 285], [221, 212, 315], [215, 190, 282], [227, 235, 325],
  [234, 195, 298], [236, 225, 365], [220, 242, 385], [220, 222, 340], [209, 242, 380], [221, 232, 305], [205, 220, 325], [224, 190, 268], [214, 250, 385],
  [216, 190, 305], [232, 237, 335], [217, 212, 300], [229, 262, 352], [221, 262, 380], [196, 213, 300],
];
