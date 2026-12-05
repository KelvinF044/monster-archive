import type { TraineeId } from "./roster";

export const characterWidth = 39;
export const characterHeight = 49;
export type CharacterId = TraineeId | "manager";

const palettes: Record<CharacterId, Record<string, string>> = {
  nari: {},
  sena: {
    "#efab89": "#e8ad93", "#c96599": "#67b5aa", "#b35084": "#327e81",
    "#e281ac": "#91d2bd", "#7e3b72": "#285768", "#f0a1bb": "#c2efda",
    "#6c629e": "#567287", "#57313e": "#563a2e", "#6d3a47": "#855737",
    "#4e2b36": "#563a2e", "#684049": "#a3754d", "#ffd990": "#8ad4dc",
  },
  mika: {
    "#efab89": "#bf8168", "#bc735f": "#985742", "#c96599": "#c38262",
    "#b35084": "#9d5438", "#e281ac": "#f1b179", "#7e3b72": "#753745", "#f0a1bb": "#ffc588",
    "#6c629e": "#60556c", "#57313e": "#282534", "#6d3a47": "#493b55",
    "#684049": "#483751", "#ffd990": "#dfc274",
  },
  manager: {
    "#c96599": "#517398", "#b35084": "#3b546f", "#e281ac": "#718eab", "#7e3b72": "#30455e",
    "#764397": "#d5e5e5", "#f0a1bb": "#405770", "#6c629e": "#3b415b",
    "#f2d5e7": "#53465a", "#57313e": "#292531", "#6d3a47": "#423747",
    "#a35d62": "#544650", "#684049": "#38323d", "#ffd990": "#423747",
  },
};

export function paintCharacter(context: CanvasRenderingContext2D, id: CharacterId) {
  const ink = "#251829";
  const skin = "#efab89";
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    context.fillStyle = palettes[id][color] ?? color;
    context.fillRect(x, y, w, h);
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

  if (id === "sena") {
    rect(27, 11, 6, 9, ink);
    rect(29, 16, 5, 13, "#855737");
    rect(30, 16, 2, 10, "#a3754d");
  } else if (id === "mika") {
    rect(10, 3, 19, 7, "#493b55");
    rect(9, 8, 24, 3, "#c38262");
    rect(24, 7, 9, 2, "#f1b179");
  } else if (id === "manager") {
    rect(15, 23, 9, 5, "#d5e5e5");
    rect(19, 23, 2, 7, "#8c486e");
  }
}
