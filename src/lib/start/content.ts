import type { IconName } from "@/components/Icon";

type Text = { pt: string; en: string };

/** The ten videos for a new fan, in order. Chosen by hand; a video that is not published in the archive is skipped. */
export const ESSENTIALS: { youtubeId: string; name: string; kind: Text; why: Text }[] = [
  {
    youtubeId: "2wA_b6YHjqQ", name: "SHEESH", kind: { pt: "MV", en: "M/V" },
    why: { pt: "A música da estreia oficial com as sete integrantes, em abril de 2024.", en: "The song of the official debut with all seven members, in April 2024." },
  },
  {
    youtubeId: "olDWm2veCrM", name: "BATTER UP", kind: { pt: "MV", en: "M/V" },
    why: { pt: "O primeiro single, de novembro de 2023, ainda com seis integrantes.", en: "The first single, from November 2023, still with six members." },
  },
  {
    youtubeId: "Zp-Jhuhq0bQ", name: "DRIP", kind: { pt: "MV", en: "M/V" },
    why: { pt: "Dá nome ao primeiro álbum completo do grupo, de novembro de 2024.", en: "Gives its name to the group's first full album, from November 2024." },
  },
  {
    youtubeId: "yd_uG3TtREs", name: "PSYCHO", kind: { pt: "MV", en: "M/V" },
    why: { pt: "Faixa do segundo mini álbum, WE GO UP. O MV saiu em novembro de 2025.", en: "A track from the second mini album, WE GO UP. The M/V came out in November 2025." },
  },
  {
    youtubeId: "x3eqqoZPV_E", name: "춤 (CHOOM)", kind: { pt: "MV", en: "M/V" },
    why: { pt: "“Choom” quer dizer “dança” em coreano. É também o nome da turnê mundial de 2026 e 2027.", en: "“Choom” means “dance” in Korean. It is also the name of the 2026-27 world tour." },
  },
  {
    youtubeId: "M8r3x4Re8-I", name: "LIKE THAT", kind: { pt: "Coreografia", en: "Choreography" },
    why: { pt: "Um vídeo só de dança, bom para reparar em cada integrante.", en: "A dance-only video, great for noticing each member." },
  },
  {
    youtubeId: "o9V8HrgJgIg", name: "WE GO UP", kind: { pt: "Coreografia", en: "Choreography" },
    why: { pt: "A coreografia inteira da faixa-título do segundo mini álbum.", en: "The full choreography of the title track of the second mini album." },
  },
  {
    youtubeId: "06mCrMgv0zY", name: "DRIP / THE FIRST TAKE", kind: { pt: "Ao vivo", en: "Live" },
    why: { pt: "THE FIRST TAKE é um canal japonês em que o artista canta tudo em uma única gravação.", en: "THE FIRST TAKE is a Japanese channel where artists sing the whole song in one take." },
  },
  {
    youtubeId: "hCgZqFscMp0", name: "Last Evaluation EP.1", kind: { pt: "Bastidores", en: "Behind the scenes" },
    why: { pt: "A série de 2023 que mostrou as sete ainda como trainees, antes da estreia.", en: "The 2023 series that showed the seven as trainees, before the debut." },
  },
];

/** One line per member; each fact is in her profile on the site, with its sources. */
export const MEMBER_LINES: Record<string, Text> = {
  ruka: { pt: "A mais velha do grupo. Rapper que dança hip-hop desde criança.", en: "The eldest. A rapper who has danced hip-hop since childhood." },
  pharita: { pt: "Vocalista. Foi modelo e participou de concursos na Tailândia antes da YG.", en: "Vocalist. She modeled and joined competitions in Thailand before YG." },
  asa: { pt: "Rapper, dançarina e compositora.", en: "Rapper, dancer and songwriter." },
  ahyeon: { pt: "Canta, faz rap e dança. Fala coreano, inglês e chinês.", en: "Sings, raps and dances. Speaks Korean, English and Chinese." },
  rami: { pt: "Vocalista. Foi apresentada ao público com o nome HARAM.", en: "Vocalist. She was first introduced under the name HARAM." },
  rora: { pt: "Vocalista. O nome dela vem de “aurora”.", en: "Vocalist. Her name comes from “aurora”." },
  chiquita: { pt: "A maknae, a mais nova do grupo. Gosta de ser chamada de Canny.", en: "The maknae, the youngest. She likes to be called Canny." },
};

export const FACTS: { icon: IconName; title: Text; text: Text }[] = [
  { icon: "mic", title: { pt: "Sete integrantes", en: "Seven members" }, text: { pt: "Três da Coreia do Sul, duas do Japão e duas da Tailândia, na YG Entertainment.", en: "Three from South Korea, two from Japan and two from Thailand, at YG Entertainment." } },
  { icon: "calendar", title: { pt: "Estreia em duas partes", en: "A debut in two parts" }, text: { pt: "BATTER UP saiu em 27/11/2023, com seis. A estreia oficial com as sete foi em 01/04/2024.", en: "BATTER UP came out on Nov 27, 2023, with six members. The official debut with all seven was on Apr 1, 2024." } },
  { icon: "heartFull", title: { pt: "Os fãs são MONSTIEZ", en: "Fans are MONSTIEZ" }, text: { pt: "É “MONS”, de BABYMONSTER, com “TIES”, laços em inglês. O nome foi anunciado em julho de 2024.", en: "It joins “MONS”, from BABYMONSTER, and “TIES”. The name was announced in July 2024." } },
];

export const GLOSSARY: { term: string; text: Text }[] = [
  { term: "Comeback", text: { pt: "Lançamento novo, com MV e apresentações. Não quer dizer que o grupo tinha parado.", en: "A new release, with an M/V and performances. It does not mean the group had stopped." } },
  { term: "Era", text: { pt: "O período de cada lançamento, com visual e músicas próprias. O site é organizado por eras.", en: "The period of each release, with its own look and songs. This site is organized by era." } },
  { term: "Bias", text: { pt: "Sua integrante favorita. A que ameaça tirar esse lugar é a bias wrecker.", en: "Your favorite member. The one who threatens to take that place is the bias wrecker." } },
  { term: "Maknae", text: { pt: "A pessoa mais nova do grupo. No BABYMONSTER, é a CHIQUITA.", en: "The youngest person in the group. In BABYMONSTER, it is CHIQUITA." } },
  { term: "Trainee", text: { pt: "Quem treina na empresa antes de estrear.", en: "Someone who trains at the company before debuting." } },
  { term: "MV (M/V)", text: { pt: "O clipe oficial da música.", en: "The official music video." } },
  { term: "Performance video", text: { pt: "Vídeo focado na coreografia, sem história.", en: "A video about the choreography, with no story." } },
  { term: "Teaser", text: { pt: "Trecho ou foto divulgada antes do lançamento.", en: "A clip or photo released before the song." } },
  { term: "Music show", text: { pt: "Programa semanal da TV coreana, como M Countdown e Inkigayo, que premia uma música por semana. A vitória é chamada de win.", en: "A weekly Korean TV show, such as M Countdown or Inkigayo, that awards one song each week. That award is called a win." } },
  { term: "Fancam", text: { pt: "Gravação de uma apresentação que segue uma só integrante.", en: "A recording of a performance that follows a single member." } },
  { term: "Fanchant", text: { pt: "O que os fãs gritam juntos durante a música, geralmente os nomes das integrantes.", en: "What fans shout together during a song, usually the members' names." } },
  { term: "Lightstick", text: { pt: "O bastão de luz oficial do grupo, usado nos shows.", en: "The group's official light, used at concerts." } },
  { term: "Mini album / full album", text: { pt: "Mini álbum tem poucas faixas, como um EP. Full album é o álbum completo.", en: "A mini album has a few tracks, like an EP. A full album is the complete one." } },
  { term: "KST", text: { pt: "O horário da Coreia, 12 horas à frente de Brasília: meia-noite lá é meio-dia aqui.", en: "Korea Standard Time, 9 hours ahead of UTC." } },
];

/** Listed by YG on the group's official profile. */
export const OFFICIAL_ACCOUNTS: { name: string; url: string }[] = [
  { name: "YouTube", url: "https://www.youtube.com/@BABYMONSTER" },
  { name: "Instagram", url: "https://www.instagram.com/babymonster_ygofficial" },
  { name: "X", url: "https://twitter.com/YGBABYMONSTER_" },
  { name: "TikTok", url: "https://www.tiktok.com/@babymonster_yg_tiktok" },
  { name: "Facebook", url: "https://www.facebook.com/BABYMONSTER.ygofficial" },
  { name: "Weverse", url: "https://weverse.io/babymonster/" },
];

export const SUPPORT: { icon: IconName; title: Text; text: Text; links: { label: Text; url: string }[] }[] = [
  {
    icon: "play", title: { pt: "Veja no canal oficial", en: "Watch on the official channel" },
    text: { pt: "Os players aqui do site tocam o próprio vídeo do canal oficial. Cópias em outros canais não somam visualizações para o grupo.", en: "The players on this site play the official channel’s own video. Copies on other channels do not add views for the group." },
    links: [],
  },
  {
    icon: "headphones", title: { pt: "Ouça nas plataformas", en: "Stream the music" },
    text: { pt: "Siga o perfil oficial e coloque as músicas nas suas playlists.", en: "Follow the official profile and add the songs to your playlists." },
    links: [
      { label: { pt: "Spotify", en: "Spotify" }, url: "https://open.spotify.com/artist/1SIocsqdEefUTE6XKGUiVS" },
      { label: { pt: "Apple Music", en: "Apple Music" }, url: "https://music.apple.com/artist/1715981813" },
    ],
  },
  {
    icon: "vote", title: { pt: "Vote nas premiações", en: "Vote in award shows" },
    text: { pt: "A Central de Votações mostra o que está aberto, até quando e em qual app.", en: "Our vote center shows what is open, until when and in which app." },
    links: [{ label: { pt: "Ver votações", en: "See votes" }, url: "/votes" }],
  },
  {
    icon: "bag", title: { pt: "Compre em lojas oficiais", en: "Buy from official stores" },
    text: { pt: "Álbuns, produtos do grupo e o fã-clube MONSTIEZ MEMBERSHIP, que costuma dar acesso à pré-venda de shows.", en: "Albums, merch and the MONSTIEZ MEMBERSHIP fan club, which usually gives access to concert presales." },
    links: [
      { label: { pt: "Weverse Shop", en: "Weverse Shop" }, url: "https://shop.weverse.io/en/shop/USD/artists/172" },
      { label: { pt: "YG SELECT", en: "YG SELECT" }, url: "https://en.ygselect.com" },
    ],
  },
];

export const SOURCES: { name: string; url: string }[] = [
  { name: "YG Entertainment", url: "https://ygfamily.com/en/artists/babymonster/profile" },
  { name: "Korea JoongAng Daily", url: "https://www.koreajoongangdaily.com/entertainment/who-is-babymonster/12753948" },
  { name: "Soompi", url: "https://soompi.com/article/1677251wpp/watch-babymonster-announces-official-fandom-name" },
  { name: "Weverse Shop", url: "https://shop.weverse.io/en/shop/USD/artists/172" },
];
