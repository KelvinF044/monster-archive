import type { Origin } from "./engine";

/**
 * Trainee name pool (Etapa R, Enredo). Same shape as NAMES in engine.ts, so it can replace it as is.
 *
 * Rules used to build it:
 * - Every trainee is fictional and female; names are common, plausible names for each country.
 * - Never the names of the BABYMONSTER members, stage or birth names (Ruka / Kawai Ruka, Pharita,
 *   Asa / Enami Asa, Ahyeon / Jung Ahyeon, Rami / Shin Haram, Rora / Lee Dain, Chiquita / Riracha),
 *   and none of their family names. The old pool could build "Lee Dain" (Rora's birth name).
 * - No stage names of well-known idols (e.g. Minji, Nayeon, Seulgi, Chaewon, Yujin, Sakura, Momo,
 *   Lisa, Minnie, Danielle, Hanni) and no pair that matches a famous person's real name.
 * - No family names of the fixed characters (Han, Baek, Choi, Lee, Oh), so nobody looks related to
 *   Han Seol, Baek Jinho or the teachers.
 * - At least 60 combinations per origin (given × family); most have well over 100.
 */
export const TRAINEE_NAMES: Record<Origin, { family: string[]; given: string[]; familyFirst: boolean }> = {
  kr: {
    family: ["Kim", "Park", "Kang", "Yoon", "Jang", "Lim", "Seo", "Kwon", "Hwang", "Song", "Moon", "Ahn", "Nam", "Yoo", "Cha", "Ko"],
    given: [
      "Dahye", "Harin", "Jiyul", "Seoyun", "Hayoon", "Gaon", "Eunsol", "Dasol", "Iseul", "Yeonhwa",
      "Juhee", "Seoeun", "Yesol", "Rahee", "Yunseul", "Chaeun", "Soah", "Dayul", "Nayul", "Yeonseo",
    ],
    familyFirst: true,
  },
  jp: {
    family: ["Sato", "Suzuki", "Takahashi", "Tanaka", "Ito", "Kobayashi", "Yamamoto", "Mori", "Ishii", "Kato", "Yoshida", "Shimizu", "Fujita", "Okada", "Murata", "Ueda"],
    given: ["Hina", "Aoi", "Mio", "Yuzuki", "Hikari", "Mana", "Honoka", "Akane", "Chihiro", "Nanami", "Ayane", "Kokoro", "Tsumugi", "Fuka", "Shiori", "Kaho"],
    familyFirst: false,
  },
  th: {
    family: ["Srisuk", "Chaiyaporn", "Wongsa", "Thongdee", "Boonmee", "Saelim", "Rattanakul", "Sombatsiri", "Kaewmanee", "Intharat"],
    given: ["Ploy", "Fah", "Praew", "Pim", "Namwan", "Kaimook", "Fern", "Kwan", "Prim", "Bua", "Arisa", "Nattaya", "Chanida", "Waranya", "Siriporn"],
    familyFirst: false,
  },
  br: {
    family: ["Silva", "Oliveira", "Costa", "Almeida", "Ribeiro", "Carvalho", "Pereira", "Ferreira", "Rodrigues", "Gomes", "Martins", "Araújo", "Barbosa"],
    given: ["Beatriz", "Larissa", "Giovanna", "Manuela", "Isadora", "Luana", "Yasmin", "Clara", "Lívia", "Mariana", "Júlia", "Letícia", "Helena", "Lorena", "Valentina"],
    familyFirst: false,
  },
  us: {
    family: ["Carter", "Brooks", "Rivera", "Nguyen", "Hayes", "Morgan", "Foster", "Sullivan", "Coleman", "Ward", "Murphy", "Bishop"],
    given: ["Chloe", "Madison", "Ava", "Leah", "Natalie", "Emily", "Grace", "Hannah", "Abigail", "Riley", "Harper", "Claire", "Lauren", "Audrey", "Kaylee", "Paige"],
    familyFirst: false,
  },
  cn: {
    family: ["Wang", "Zhang", "Liu", "Chen", "Zhou", "Huang", "Lin", "Zhao", "Wu", "Xu", "Sun", "He", "Gao", "Luo"],
    given: ["Ruoxi", "Meiling", "Jiayi", "Shuyan", "Yiran", "Yiyun", "Huiwen", "Lanxin", "Wanqing", "Chenxi", "Ruolan", "Siyu", "Anqi", "Mengyao"],
    familyFirst: true,
  },
  ph: {
    family: ["Santos", "Reyes", "Cruz", "Bautista", "Garcia", "Mendoza", "Villanueva", "Ramos", "Castillo", "Navarro", "Flores"],
    given: ["Bea", "Andrea", "Nicole", "Trixie", "Angelica", "Patricia", "Mikaela", "Isabelle", "Erika", "Janelle", "Danica", "Camille", "Hazel", "Clarisse", "Kristine"],
    familyFirst: false,
  },
  id: {
    family: ["Wijaya", "Santoso", "Pratama", "Saputra", "Hidayat", "Kusuma", "Nugroho", "Wibowo", "Purnama", "Halim", "Setiawan"],
    given: ["Putri", "Ayu", "Nadia", "Kirana", "Anisa", "Sinta", "Laras", "Rania", "Citra", "Nabila", "Salsa", "Intan", "Aulia", "Melati", "Sekar", "Alya"],
    familyFirst: false,
  },
  au: {
    family: ["Jones", "Williams", "Taylor", "Thompson", "Walker", "White", "Martin", "Mitchell", "Kelly", "Campbell", "Tran"],
    given: ["Ruby", "Isla", "Zoe", "Mia", "Sienna", "Charlotte", "Ella", "Harper", "Evie", "Lucy", "Sophie", "Imogen", "Maddison", "Tahlia", "Alyssa", "Indi"],
    familyFirst: false,
  },
};
