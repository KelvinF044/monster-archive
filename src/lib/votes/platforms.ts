import type { Translate } from "../i18n/translate.ts";

/** Voting apps. Keep in sync with the check on vote_campaigns.platforms. */
export const VOTE_PLATFORMS = ["whosfan", "mnet_plus", "coogoong", "choeaedol", "idolchamp", "upick", "fancast", "podoal", "starplay", "mubeat", "other"] as const;
export type VotePlatform = (typeof VOTE_PLATFORMS)[number];

export const PLATFORM_NAMES: Record<VotePlatform, string> = {
  whosfan: "Whosfan",
  mnet_plus: "Mnet Plus",
  coogoong: "coogoong",
  choeaedol: "CHOEAEDOL",
  idolchamp: "IDOLCHAMP",
  upick: "UPICK",
  fancast: "FANCAST",
  podoal: "PODOAL",
  starplay: "STARPLAY",
  mubeat: "Mubeat",
  other: "Outro app",
};

export function isVotePlatform(value: unknown): value is VotePlatform {
  return typeof value === "string" && (VOTE_PLATFORMS as readonly string[]).includes(value);
}

/**
 * The same short, general guide for every app: each app has its own currency and limits, which change
 * from one award to the next, so the page points to the app and the official rules instead of guessing.
 */
export function platformGuide(name: string, t: Translate) {
  return t.pt
    ? [
        `Baixe o ${name} na App Store ou no Google Play e crie sua conta.`,
        "Procure a premiação e a categoria indicadas nesta página.",
        "Escolha BABYMONSTER e confirme o voto. Alguns apps pedem para assistir a um anúncio ou cumprir uma missão para ganhar votos.",
        "Volte todos os dias: na maioria dos apps os votos renovam à meia-noite da Coreia (12h em Brasília). Confira as regras no próprio app.",
      ]
    : [
        `Download ${name} from the App Store or Google Play and create an account.`,
        "Find the award and the category shown on this page.",
        "Pick BABYMONSTER and confirm. Some apps ask you to watch an ad or complete a mission to earn votes.",
        "Come back every day: in most apps votes renew at midnight in Korea. Check the rules in the app itself.",
      ];
}
