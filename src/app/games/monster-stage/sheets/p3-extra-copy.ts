import type { Locale } from "@/lib/i18n/config";

import type { Expression } from "../expressions";

/** Small texts of the visual side of package P3 (faces, phone, album). The main ones are in content/p3-copy.ts. */
export type P3ExtraCopy = {
  /** Her face in one word, for whoever cannot see it. */
  mood: Record<Expression, string>;
  moodLine: Record<Expression, string>;
};

const PT: P3ExtraCopy = {
  mood: { normal: "Tranquila", happy: "Contente", excited: "Radiante", tired: "Exausta", sad: "Chateada" },
  moodLine: {
    normal: "Um dia como os outros.", happy: "Hoje ela treina com gosto.", excited: "Hoje ela quer mostrar tudo.",
    tired: "Um dia de folga cairia bem.", sad: "Um pouco de atenção cairia bem.",
  },
};

const EN: P3ExtraCopy = {
  mood: { normal: "Calm", happy: "Happy", excited: "Beaming", tired: "Worn out", sad: "Down" },
  moodLine: {
    normal: "A day like any other.", happy: "She enjoys her practice today.", excited: "She wants to show it all today.",
    tired: "A day off would do her good.", sad: "A little attention would do her good.",
  },
};

export const getP3ExtraCopy = (locale: Locale): P3ExtraCopy => (locale === "pt-BR" ? PT : EN);
