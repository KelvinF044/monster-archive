export type Text = { pt: string; en: string };
export type Source = { name: string; url: string };
export type Credits = { lyrics: string; music: string; arrangement: string; note?: Text };
export type ReleaseKind = "album" | "mini" | "single" | "live";

export type Song = {
  slug: string;
  title: string;
  /** How the name appears in official video titles, when it differs from the title. */
  videoName?: string;
  /** Video titles that use the same word for something else. */
  videoNot?: RegExp;
  about?: Text;
  credits?: Credits;
  /** Where the credits came from. */
  creditSources?: Source[];
};

export type Track = {
  title: string;
  /** Songs heard in this track (a medley has more than one); empty for covers. */
  songs: string[];
  length?: string;
  isTitle?: boolean;
  spotifyId?: string;
  /** Recording that kworb leaves out: id of its count in lib/charts/by-hand.ts. */
  handCountId?: string;
  /** Only when this recording has other writers or arrangers than the original. */
  arrangement?: string;
  /** Concert block that starts at this track, such as the encore. */
  block?: Text;
};

export type Release = {
  slug: string;
  title: string;
  kind: ReleaseKind;
  label: Text;
  market: "kr" | "jp";
  /** Official release date where it came out (Korea or Japan). */
  date: string;
  dates?: { date: string; label: Text }[];
  about: Text;
  tracks: Track[];
  editions?: Text[];
  /** Official video whose picture illustrates the release. We never copy the album covers. */
  videoId?: string;
  accent: string;
  links: { name: string; url: string }[];
  sources: Source[];
};

const wikipedia = (page: string): Source => ({ name: "Wikipedia", url: `https://en.wikipedia.org/wiki/${page}` });
const namu: Source = { name: "NamuWiki", url: "https://namu.moe/w/BABYMONSTER/%EC%9D%8C%EB%B0%98" };
const yg = (id: number): Source => ({ name: "YG Entertainment", url: `https://ygfamily.com/en/artists/babymonster/discography/${id}` });
const sony = (id: number): Source => ({ name: "Sony Music Japan", url: `https://www.sonymusic.co.jp/artist/BABYMONSTER/info/${id}` });
const fandom = (page: string): Source => ({ name: "Kpop Wiki", url: `https://kpop.fandom.com/wiki/${page}` });
const spotifyAlbum = (id: string) => ({ name: "Spotify", url: `https://open.spotify.com/album/${id}` });
const spotifyTrack = (id: string) => ({ name: "Spotify", url: `https://open.spotify.com/track/${id}` });
const appleMusic = (path: string) => ({ name: "Apple Music", url: `https://music.apple.com/us/album/${path}` });

const FIRST_MINI = [wikipedia("Babymons7er"), namu];
const FIRST_ALBUM = [wikipedia("Drip_(album)"), namu];
const SECOND_MINI = [wikipedia("We_Go_Up_(Babymonster_EP)"), namu];
const THIRD_MINI = [wikipedia("Choom_(EP)"), namu];

/** Every song with a page of its own. Credits are only written when two sources say the same. */
export const SONGS: Song[] = [
  {
    slug: "batter-up", title: "BATTER UP",
    about: { pt: "Hip-hop com batida forte e refrão que gruda. Foi o single de estreia, ainda com seis integrantes; a versão com as sete saiu no primeiro mini álbum.", en: "Hip-hop with a heavy beat and a hook that sticks. It was the debut single, still with six members; the version with all seven came on the first mini album." },
    credits: { lyrics: "Jared Lee, YG, ASA, Choi Hyun-suk, Lee Chan-hyuk, WHERE THE NOISE, BIGTONE", music: "Chaz Mishan, YG, DEE.P, Jared Lee, ASA", arrangement: "YG, DEE.P, Chaz Mishan" },
    creditSources: FIRST_MINI,
  },
  {
    slug: "stuck-in-the-middle", title: "Stuck In The Middle",
    about: { pt: "Balada pop sobre o primeiro amor e a despedida, levada no piano.", en: "A piano-led pop ballad about first love and saying goodbye." },
    credits: { lyrics: "Jared Lee, Dan Whittemore", music: "DEE.P, Jared Lee, Dan Whittemore", arrangement: "DEE.P" },
    creditSources: FIRST_MINI,
  },
  {
    slug: "sheesh", title: "SHEESH",
    about: { pt: "A faixa-título hip-hop da estreia oficial com as sete integrantes.", en: "The hip-hop title track of the official debut with all seven members." },
    credits: { lyrics: "CHOICE37, Sonny, LIL G, LP, Choi Hyun-suk, Sandra Wikström", music: "CHOICE37, LP, YG, Sonny, LIL G, Choi Hyun-suk, Sandra Wikström", arrangement: "LP, CHOICE37, YG, DEE.P" },
    creditSources: FIRST_MINI,
  },
  {
    slug: "like-that", title: "LIKE THAT",
    about: { pt: "Colaboração com o cantor e compositor Charlie Puth.", en: "A collaboration with singer-songwriter Charlie Puth." },
    credits: { lyrics: "Charlie Puth, Jacob Kasher Hindlin, CHOICE37, Jared Lee", music: "Charlie Puth, Jacob Kasher Hindlin", arrangement: "Charlie Puth, Count Baldor" },
    creditSources: FIRST_MINI,
  },
  {
    slug: "monsters-intro", title: "MONSTERS (Intro)",
    about: { pt: "A abertura do primeiro mini álbum, com 44 segundos.", en: "The opening of the first mini album, 44 seconds long." },
    credits: { lyrics: "Jared Lee", music: "ICE, DEE.P, Jared Lee", arrangement: "DEE.P, ICE" },
    creditSources: FIRST_MINI,
  },
  {
    slug: "dream", title: "DREAM", videoNot: /DREAM CONCERT/i,
    about: { pt: "A primeira música do grupo, lançada só no YouTube em maio de 2023, antes da estreia. Entrou depois no primeiro mini álbum.", en: "The group's first song, released only on YouTube in May 2023, before the debut. It later joined the first mini album." },
    credits: { lyrics: "Jared Lee, CHOICE37, Dan Whittemore, Sonny, LIL G", music: "Jared Lee, CHOICE37, Dan Whittemore, Sonny, HAE, LP, LIL G", arrangement: "CHOICE37, HAE, LP, Jared Lee, Dan Whittemore, Sonny" },
    creditSources: FIRST_MINI,
  },
  {
    slug: "forever", title: "FOREVER",
    about: { pt: "Dance-pop de verão com hip-hop e synth-pop dos anos 80. Saiu antes do álbum DRIP e depois entrou nele.", en: "Summer dance-pop with hip-hop and 80s synth-pop. It came out before the album DRIP and later joined it." },
    credits: { lyrics: "BLVSH, CHOICE37, Sonny, LIL G, LP, MASTA WU", music: "CHOICE37, LP, BLVSH, Sonny, LIL G", arrangement: "CHOICE37, LP, YG" },
    creditSources: [wikipedia("Forever_(Babymonster_song)"), namu],
  },
  {
    slug: "clik-clak", title: "CLIK CLAK",
    about: { pt: "Uma das duas faixas-título do primeiro álbum completo.", en: "One of the two title tracks of the first full album." },
    credits: { lyrics: "Malaynah, Ricky Luna, Rolando Luna, CHOICE37, MASTA WU", music: "Ricky Luna, Rolando Luna, Keith Bykoff", arrangement: "Ricky Luna" },
    creditSources: FIRST_ALBUM,
  },
  {
    slug: "drip", title: "DRIP",
    about: { pt: "Hip-hop no estilo da YG. G-DRAGON, do BIGBANG, assina a composição junto com a equipe.", en: "Hip-hop in YG's style. G-DRAGON of BIGBANG is one of the composers." },
    credits: { lyrics: "Sandra Wikström, YG, AiRPLAY, MASTA WU, CHOICE37, Sonny", music: "AiRPLAY, Illjun, Sandra Wikström, G-DRAGON", arrangement: "AiRPLAY, Illjun, YG" },
    creditSources: FIRST_ALBUM,
  },
  {
    slug: "love-maybe", title: "Love, Maybe",
    credits: { lyrics: "Sandra Wikström, CHOICE37, AiRPLAY", music: "AiRPLAY, Sandra Wikström, Ends", arrangement: "AiRPLAY, Ends" },
    creditSources: FIRST_ALBUM,
  },
  {
    slug: "really-like-you", title: "Really Like You",
    credits: { lyrics: "Ryan Bickley, Jonny Hockings, YG, MINO, BIGTONE", music: "AiRPLAY, Ryan Bickley, Jonny Hockings, Freedo, Ends", arrangement: "AiRPLAY, Ends" },
    creditSources: FIRST_ALBUM,
  },
  {
    slug: "billionaire", title: "BILLIONAIRE",
    credits: { lyrics: "Lauren Aquilina, CHOICE37, Sandra Wikström", music: "CHOICE37, LP, Lauren Aquilina, Sandra Wikström, Sonny, LIL G", arrangement: "CHOICE37, LP" },
    creditSources: FIRST_ALBUM,
  },
  {
    slug: "love-in-my-heart", title: "Love In My Heart",
    about: { pt: "Dance-pop com letra assinada também pela ASA e pela RUKA.", en: "Dance-pop, with ASA and RUKA among the lyricists." },
    credits: { lyrics: "WHERE THE NOISE, Jared Lee, YG, ASA, RUKA", music: "Kang Wook-jin, Diggy, Jared Lee", arrangement: "Kang Wook-jin, Diggy, YG" },
    creditSources: FIRST_ALBUM,
  },
  {
    slug: "woke-up-in-tokyo", title: "Woke Up In Tokyo",
    about: { pt: "Dueto da RUKA e da ASA, que também assinam a letra.", en: "A duet by RUKA and ASA, who are also among the lyricists." },
    credits: { lyrics: "Kyler Niko, WONDERFRAME, Ricky Luna, DABOYWAY, Jonathon Keyes, CHOICE37, RUKA, ASA", music: "Ricky Luna, Rolando Luna", arrangement: "Ricky Luna" },
    creditSources: FIRST_ALBUM,
  },
  {
    slug: "ghost", title: "Ghost",
    about: { pt: "Tema do filme japonês “Mieruko-chan” e a primeira música original do grupo feita para o Japão.", en: "Theme song of the Japanese film “Mieruko-chan” and the group's first original song made for Japan." },
    credits: { lyrics: "Hiyori Nara, SNNJ, Gratia, Yumika Kondo, TSINGTAO, Yukurino, Ryo Ito, ASA, CHOICE37, Sandra Wikström", music: "Hiyori Nara, SNNJ, Gratia, Yumika Kondo, TSINGTAO, Ryo Ito, Sandra Wikström", arrangement: "DEE.P, Lil Shark, J.DOOR, YG, AiRPLAY" },
    creditSources: [{ name: "UtaTen", url: "https://utaten.com/songWriter/66211/" }, namu],
  },
  {
    slug: "hot-sauce", title: "HOT SAUCE",
    about: { pt: "Dance com base de hip-hop que recria o old school dos anos 80 e usa a pimenta como imagem de atitude.", en: "A hip-hop-based dance track that recreates 80s old school and uses spicy food as a picture of attitude." },
    credits: { lyrics: "Lauren Aquilina, Lisa Pac, Max Walch", music: "P.K, DEE.P, Lauren Aquilina, Cubeatz", arrangement: "P.K, DEE.P" },
    creditSources: [{ name: "UtaTen", url: "https://utaten.com/lyric/ks25070404/" }, { name: "Kpop Official", url: "https://kpopofficial.com/album/babymonster-hot-sauce/" }],
  },
  {
    slug: "we-go-up", title: "WE GO UP",
    about: { pt: "Hip-hop dançante e faixa-título do segundo mini álbum. Deu ao grupo uma vitória no M Countdown.", en: "A hip-hop dance song and the title track of the second mini album. It won the group a trophy on M Countdown." },
    credits: { lyrics: "WHERE THE NOISE, Sandra Wikström, CHOICE37, Lauren Aquilina, YG", music: "Diggy, WHERE THE NOISE, Kang Wook-jin, Sandra Wikström, DEE.P, P.K", arrangement: "Diggy, Kang Wook-jin, DEE.P, P.K" },
    creditSources: SECOND_MINI,
  },
  {
    slug: "psycho", title: "PSYCHO",
    about: { pt: "Mistura de hip-hop e rock.", en: "A mix of hip-hop and rock." },
    credits: {
      lyrics: "Sandra Wikström, CHOICE37, YG, LP, LIL G, Sonny", music: "CHOICE37, LP, YG, P.K, DEE.P, Sandra Wikström, LIL G, Sonny", arrangement: "YG, P.K, DEE.P, CHOICE37",
      note: { pt: "Uma das fontes também cita LP no arranjo.", en: "One of the sources also lists LP for the arrangement." },
    },
    creditSources: SECOND_MINI,
  },
  {
    slug: "supa-dupa-luv", title: "SUPA DUPA LUV",
    about: { pt: "R&B com hip-hop.", en: "R&B with hip-hop." },
    credits: { lyrics: "Lauren Aquilina, CHOICE37", music: "CHOICE37, LP, Lauren Aquilina", arrangement: "CHOICE37, LP" },
    creditSources: SECOND_MINI,
  },
  {
    slug: "wild", title: "WILD",
    about: { pt: "Dance com country pop.", en: "Dance music with country pop." },
    credits: { lyrics: "Lauren Aquilina, AiRPLAY, YG, Kid Wine", music: "AiRPLAY, Lauren Aquilina, YG, Illjun", arrangement: "AiRPLAY, Illjun" },
    creditSources: [...SECOND_MINI, { name: "Shazam", url: "https://www.shazam.com/song/1843248277/wild" }],
  },
  {
    slug: "moon", title: "MOON",
    about: { pt: "R&B com trap do sul dos Estados Unidos. Abre o terceiro mini álbum.", en: "R&B with Southern-style trap. It opens the third mini album." },
    credits: { lyrics: "Jonna Hall, Lova Sönnerbo, CHOICE37, LIL G, Malaynah", music: "Oskar Widén, Oliver Ländin, Jonna Hall, Lova Sönnerbo, Malaynah, YG", arrangement: "Oskar Widén, Oliver Ländin, YG" },
    creditSources: THIRD_MINI,
  },
  {
    slug: "choom", title: "춤 (CHOOM)", videoName: "CHOOM",
    about: { pt: "“Choom” quer dizer “dança” em coreano. É a faixa-título do terceiro mini álbum e o nome da turnê mundial de 2026 e 2027.", en: "“Choom” means “dance” in Korean. It is the title track of the third mini album and the name of the 2026-27 world tour." },
    credits: { lyrics: "YG, Lauren Aquilina, CHOICE37, Jonna Hall, KIM MINGU (NiNE), Sandra Wikström, Malaynah", music: "YG, P.K, DEE.P, 2K, Jonna Hall, KIM MINGU (NiNE)", arrangement: "YG, P.K, DEE.P, 2K" },
    creditSources: THIRD_MINI,
  },
  {
    slug: "i-like-it", title: "I LIKE IT",
    about: { pt: "A faixa dançante do terceiro mini álbum.", en: "The dance track of the third mini album." },
    credits: { lyrics: "WHERE THE NOISE, YG, Jared Lee, Lauren Aquilina, Sandra Wikström", music: "Kang Wook-jin, Diggy, WHERE THE NOISE, Jared Lee, DEE.P, P.K, ME&MY, Sandra Wikström", arrangement: "DEE.P, P.K, Diggy, Kang Wook-jin" },
    creditSources: THIRD_MINI,
  },
  {
    slug: "locked-in", title: "LOCKED IN",
    about: { pt: "R&B pop que fecha o terceiro mini álbum.", en: "R&B pop that closes the third mini album." },
    credits: { lyrics: "Lauren Aquilina, Malaynah", music: "AiRPLAY, Lauren Aquilina, Ends", arrangement: "AiRPLAY, Ends" },
    creditSources: THIRD_MINI,
  },
  {
    slug: "sugar-honey-ice-tea", title: "SUGAR HONEY ICE TEA",
    about: { pt: "Dance acelerado com linha de baixo forte, feito para o verão coreano.", en: "An uptempo dance track with a strong bass line, made for the Korean summer." },
    credits: { lyrics: "Ebenezer Fabiyi, Bailey Flores, Rob Russell, Malaynah, Chaz Mishan, YG, CHOICE37", music: "Ebenezer Fabiyi, Bailey Flores, Chaz Mishan, Rob Russell, Malaynah, YG, DEE.P, P.K", arrangement: "YG, DEE.P, P.K" },
    creditSources: [{ name: "Kpop Official", url: "https://kpopofficial.com/album/babymonster-sugar-honey-ice-tea/" }, namu],
  },
  {
    slug: "deserve", title: "DESERVE",
    about: { pt: "Balada pop com melodias de sintetizador inspiradas no retrô.", en: "A pop ballad with retro-inspired synth melodies." },
    credits: { lyrics: "CHOICE37, Jared Lee, Sonny, Ned Houston, YG", music: "CHOICE37, LP, Jared Lee, Ned Houston, Sonny, LIL G", arrangement: "LP, CHOICE37" },
    creditSources: [yg(1672)],
  },
];

const ENCORE: Text = { pt: "Bis", en: "Encore" };
const live = (title: string, song: string, length?: string, spotifyId?: string): Track => ({ title, songs: [song], length, spotifyId });

/** Official releases, oldest first. Tracks, dates and types follow the YG Entertainment and Sony Music Japan pages. */
export const RELEASES: Release[] = [
  {
    slug: "batter-up", title: "BATTER UP", kind: "single", market: "kr", date: "2023-11-27", accent: "batter-up", videoId: "olDWm2veCrM",
    label: { pt: "Single de estreia", en: "Debut single" },
    about: { pt: "O primeiro lançamento do BABYMONSTER, com seis integrantes.", en: "BABYMONSTER's first release, with six members." },
    tracks: [{ title: "BATTER UP", songs: ["batter-up"], length: "3:08", isTitle: true, handCountId: "batter-up-original" }],
    links: [], sources: [yg(1578), fandom("Batter_Up")],
  },
  {
    slug: "stuck-in-the-middle", title: "Stuck In The Middle", kind: "single", market: "kr", date: "2024-02-01", accent: "stuck-in-the-middle", videoId: "GsV1i0QHi-o",
    label: { pt: "Single de pré-lançamento", en: "Pre-release single" },
    about: { pt: "Saiu dois meses antes do primeiro mini álbum.", en: "It came out two months before the first mini album." },
    tracks: [{ title: "Stuck In The Middle", songs: ["stuck-in-the-middle"], length: "4:06", isTitle: true, spotifyId: "1Ad4anaX6hJyfZvVDkrKQg" }],
    links: [spotifyTrack("1Ad4anaX6hJyfZvVDkrKQg")], sources: [yg(1591), fandom("Stuck_In_The_Middle")],
  },
  {
    slug: "babymons7er", title: "BABYMONS7ER", kind: "mini", market: "kr", date: "2024-04-01", accent: "sheesh", videoId: "2wA_b6YHjqQ",
    label: { pt: "1º mini álbum", en: "1st mini album" },
    about: { pt: "A estreia oficial com as sete. O 7 no lugar do T representa as sete integrantes.", en: "The official debut with all seven. The 7 in place of the T stands for the seven members." },
    tracks: [
      { title: "MONSTERS (Intro)", songs: ["monsters-intro"], length: "0:44", spotifyId: "2TDIYXFSaesHBw3ZtWpFev" },
      { title: "SHEESH", songs: ["sheesh"], length: "2:50", isTitle: true, spotifyId: "1njlnn8ZKHI77Pe9szIONR" },
      { title: "LIKE THAT", songs: ["like-that"], length: "2:48", spotifyId: "7GDgpad2BQVuDUzaxHFakc" },
      { title: "Stuck In The Middle (7 ver.)", songs: ["stuck-in-the-middle"], length: "4:06", spotifyId: "3RbulqgQKpX4OvvESysMI1" },
      { title: "BATTER UP (7 ver.)", songs: ["batter-up"], length: "3:08", spotifyId: "2MQmaHNnCCuisRHu551ZQq" },
      { title: "DREAM", songs: ["dream"], length: "3:03", spotifyId: "580sy6eZ6j0LrjvayPKD0k" },
      { title: "Stuck In The Middle (Remix)", songs: ["stuck-in-the-middle"], length: "3:19", spotifyId: "2fJgQ2gjt5boaD9sMqwMTw", arrangement: "LP, CHOICE37" },
    ],
    editions: [
      { pt: "Photobook Ver. (CD)", en: "Photobook Ver. (CD)" },
      { pt: "YG TAG ALBUM Ver. (cartão QR), uma para cada uma das sete integrantes", en: "YG TAG ALBUM Ver. (QR card), one for each of the seven members" },
    ],
    links: [spotifyAlbum("0eSbsl3j8jz96LC2NCLPc4")], sources: [yg(1594), sony(561392), wikipedia("Babymons7er"), namu],
  },
  {
    slug: "forever", title: "FOREVER", kind: "single", market: "kr", date: "2024-07-01", accent: "forever", videoId: "eJCHKjt0MPw",
    label: { pt: "Single digital", en: "Digital single" },
    about: { pt: "O single do verão coreano de 2024, que depois entrou no álbum DRIP.", en: "The single of the 2024 Korean summer, later included on the album DRIP." },
    tracks: [{ title: "FOREVER", songs: ["forever"], length: "3:33", isTitle: true, spotifyId: "6b6KXDbDn0s0Jepxm8a3nr" }],
    links: [spotifyTrack("6b6KXDbDn0s0Jepxm8a3nr")], sources: [yg(1606), wikipedia("Forever_(Babymonster_song)")],
  },
  {
    slug: "batter-up-jp", title: "BATTER UP -JP Ver.-", kind: "single", market: "jp", date: "2024-08-16", accent: "batter-up", videoId: "olDWm2veCrM",
    label: { pt: "1º single digital no Japão", en: "1st digital single in Japan" },
    about: { pt: "A versão em japonês do single de estreia.", en: "The Japanese version of the debut single." },
    tracks: [{ title: "BATTER UP -JP Ver.-", songs: ["batter-up"], length: "3:08", isTitle: true, spotifyId: "37Md0gjwNkqK7hwJEnTeNH" }],
    links: [spotifyTrack("37Md0gjwNkqK7hwJEnTeNH"), appleMusic("batter-up-jp-ver-single/1762582747")], sources: [namu, fandom("Batter_Up_-JP_Ver.")],
  },
  {
    slug: "drip", title: "DRIP", kind: "album", market: "kr", date: "2024-11-01", accent: "drip", videoId: "Zp-Jhuhq0bQ",
    label: { pt: "1º álbum completo", en: "1st full album" },
    about: { pt: "O primeiro álbum completo, com nove faixas e duas faixas-título: CLIK CLAK e DRIP.", en: "The first full album, with nine tracks and two title tracks: CLIK CLAK and DRIP." },
    tracks: [
      { title: "CLIK CLAK", songs: ["clik-clak"], length: "2:49", isTitle: true, spotifyId: "0Rq9lIn9fl4wiW9Tg72ifr" },
      { title: "DRIP", songs: ["drip"], length: "3:01", isTitle: true, spotifyId: "198zDKzyktXRG1PGpidY9h" },
      { title: "Love, Maybe", songs: ["love-maybe"], length: "3:08", spotifyId: "5Mysty4YeFTdu2Xm7O2yHM" },
      { title: "Really Like You", songs: ["really-like-you"], length: "3:18", spotifyId: "3entdIWiOuQfcXIkJEABsV" },
      { title: "BILLIONAIRE", songs: ["billionaire"], length: "2:37", spotifyId: "0QICKhP44TRnb4EurQ3tN9" },
      { title: "Love In My Heart", songs: ["love-in-my-heart"], length: "3:12", spotifyId: "7uGZIgNGAM4y7cyLj9SPlw" },
      { title: "Woke Up In Tokyo (RUKA & ASA)", songs: ["woke-up-in-tokyo"], length: "2:24", spotifyId: "2prYdDrdqzyZgk2PyXps1F" },
      { title: "FOREVER", songs: ["forever"], length: "3:33", spotifyId: "6b6KXDbDn0s0Jepxm8a3nr" },
      { title: "BATTER UP (Remix)", songs: ["batter-up"], length: "3:47", spotifyId: "0cbsrQokJdLSJSmIh2yIi7", arrangement: "DEE.P" },
    ],
    editions: [
      { pt: "ZIP LOCK Ver.", en: "ZIP LOCK Ver." },
      { pt: "BINDER Ver.", en: "BINDER Ver." },
      { pt: "JEWEL CASE Ver.", en: "JEWEL CASE Ver." },
      { pt: "YG TAG ALBUM Ver., uma para cada uma das sete integrantes", en: "YG TAG ALBUM Ver., one for each of the seven members" },
    ],
    links: [spotifyAlbum("6Lp82GTJXzgtIopT0g7N7k"), appleMusic("drip/1773262053")],
    sources: [yg(1615), { name: "Weverse Shop", url: "https://shop.weverse.io/shop/USD/artists/172/notices/7417" }, wikipedia("Drip_(album)"), namu],
  },
  {
    slug: "ghost", title: "Ghost", kind: "single", market: "jp", date: "2025-05-07", accent: "ghost",
    label: { pt: "Single digital do Japão, tema de filme", en: "Japanese digital single, film theme" },
    about: { pt: "Tema do filme japonês “Mieruko-chan” e a primeira música original do grupo para o Japão.", en: "Theme song of the Japanese film “Mieruko-chan” and the group's first original song for Japan." },
    tracks: [{ title: "Ghost", songs: ["ghost"], length: "3:02", isTitle: true, spotifyId: "37qlRGMmN1tStZS0elymXg" }],
    links: [spotifyTrack("37qlRGMmN1tStZS0elymXg"), appleMusic("ghost-single/1810613358")], sources: [sony(573595), fandom("Ghost_(BABYMONSTER)")],
  },
  {
    slug: "hot-sauce", title: "HOT SAUCE", kind: "single", market: "kr", date: "2025-07-01", accent: "hot-sauce", videoId: "xn8mQqz2xmM",
    label: { pt: "Single digital", en: "Digital single" },
    about: { pt: "O single do verão coreano de 2025, inspirado no hip-hop dos anos 80.", en: "The single of the 2025 Korean summer, inspired by 80s hip-hop." },
    tracks: [{ title: "HOT SAUCE", songs: ["hot-sauce"], length: "2:27", isTitle: true, spotifyId: "0zXGUUy3TtLH9Oo0FRgbB8" }],
    links: [spotifyTrack("0zXGUUy3TtLH9Oo0FRgbB8"), appleMusic("hot-sauce-single/1822714115")], sources: [yg(1628), fandom("Hot_Sauce_(BABYMONSTER)")],
  },
  {
    slug: "hello-monsters-in-japan", title: "HELLO MONSTERS IN JAPAN", kind: "live", market: "jp", date: "2025-09-14", accent: "sheesh",
    label: { pt: "Álbum ao vivo", en: "Live album" },
    dates: [
      { date: "2025-10-22", label: { pt: "CD", en: "CD" } },
      { date: "2025-10-28", label: { pt: "Blu-ray", en: "Blu-ray" } },
    ],
    about: { pt: "Gravado na K-Arena Yokohama em 13/04/2025, na primeira turnê mundial. O CD da edição limitada e o Blu-ray trazem também o bis.", en: "Recorded at K-Arena Yokohama on Apr 13, 2025, on the first world tour. The limited edition CD and the Blu-ray also include the encore." },
    tracks: [
      live("DRIP (Remix)", "drip", "3:17", "1bQJ6yV9pX39EAiQVVIn19"), live("BATTER UP", "batter-up", "3:50", "2Fv6ExytN2R2t7eulA0RH8"),
      live("CLIK CLAK", "clik-clak", "2:48", "7t52nyhDgvEjmrOjqkjxe5"), live("LIKE THAT", "like-that", "2:52", "3YtM4yX5TnyH4faW7AAZb4"),
      live("SHEESH", "sheesh", "2:53", "34EpRuC8cHDA7Bu1p7psAe"), live("Woke Up In Tokyo (RUKA & ASA)", "woke-up-in-tokyo", "2:27", "4Agq7rg61ozrRpHIJ79Bsm"),
      live("Love, Maybe", "love-maybe", "3:18", "4PrBX9DDuDlXlrEkarHmbR"), live("DREAM", "dream", "3:43", "2MqZsUDQ0uUh0Gb298ZYHu"),
      live("BILLIONAIRE", "billionaire", "2:39", "6bHm7vxU8xUrLFqzFF2wzZ"), live("Really Like You", "really-like-you", "3:22", "7ry3S9PuQILIWa6eerHmiY"),
      { title: "CLAP YOUR HANDS ～ Go Away (2NE1 Cover)", songs: [], length: "5:33", spotifyId: "2QUXe4UdzwuDUG7HMJwVYT" },
      live("FOREVER", "forever", "3:33", "02TOwv0p8ILEyMbPQB2WP4"), live("Love In My Heart", "love-in-my-heart", "3:49", "4lgUZTacVsjJQWygyiRXpd"),
      { ...live("SHEESH", "sheesh"), block: { pt: "Bis (só no CD limitado e no Blu-ray)", en: "Encore (limited CD and Blu-ray only)" } },
      live("BATTER UP (Remix)", "batter-up"), live("DRIP", "drip"), live("Love In My Heart", "love-in-my-heart"), live("Stuck In The Middle (Remix)", "stuck-in-the-middle"),
    ],
    editions: [
      { pt: "CD, edição limitada: 18 faixas", en: "CD, limited edition: 18 tracks" },
      { pt: "CD, edição comum: 13 faixas", en: "CD, standard edition: 13 tracks" },
      { pt: "Blu-ray, edição limitada e edição comum, com entrevista e câmera individual de cada integrante", en: "Blu-ray, limited and standard editions, with an interview and a solo camera for each member" },
    ],
    links: [spotifyAlbum("1HpYnZeul7WTVb7nl20pET"), appleMusic("2025-babymonster-1st-world-tour-hello-monsters-in-japan/1838609746")],
    sources: [sony(578108), wikipedia("Babymonster_discography")],
  },
  {
    slug: "we-go-up", title: "WE GO UP", kind: "mini", market: "kr", date: "2025-10-10", accent: "we-go-up", videoId: "wlHwjkYpSr0",
    label: { pt: "2º mini álbum", en: "2nd mini album" },
    about: { pt: "Quatro faixas que vão do hip-hop ao country pop. Três delas ganharam MV.", en: "Four tracks from hip-hop to country pop. Three of them got an M/V." },
    tracks: [
      { title: "WE GO UP", songs: ["we-go-up"], length: "3:06", isTitle: true, spotifyId: "49DTiFx70EuJLV7hDsCo6z" },
      { title: "PSYCHO", songs: ["psycho"], length: "3:15", spotifyId: "7jp2VW62Yt2bDOaRas3hR6" },
      { title: "SUPA DUPA LUV", songs: ["supa-dupa-luv"], length: "2:52", spotifyId: "5S0QxfYABBoLI4sMk2aCa2" },
      { title: "WILD", songs: ["wild"], length: "2:57", spotifyId: "4s31m7ZtBWsK3BfndIGP4E" },
    ],
    editions: [
      { pt: "Photobook em três versões: WE, GO e UP", en: "Photobook in three versions: WE, GO and UP" },
      { pt: "PATTERN Ver., seis versões individuais", en: "PATTERN Ver., six member versions" },
      { pt: "POSTCARD Ver.", en: "POSTCARD Ver." },
      { pt: "BEAM KEYRING Ver. (chaveiro com QR)", en: "BEAM KEYRING Ver. (keyring with QR)" },
    ],
    links: [spotifyAlbum("2Accppyz0p8XZaSSCIAuDK"), appleMusic("we-go-up-ep/1843247940")],
    sources: [yg(1644), { name: "OSEN", url: "https://www.osen.co.kr/article/G1112669522" }, fandom("We_Go_Up_(BABYMONSTER)"), wikipedia("We_Go_Up_(Babymonster_EP)"), namu],
  },
  {
    slug: "love-monsters-in-japan", title: "“LOVE MONSTERS” JAPAN FAN CONCERT 2025", kind: "live", market: "jp", date: "2026-03-25", accent: "love-in-my-heart",
    label: { pt: "Álbum ao vivo", en: "Live album" },
    about: { pt: "Gravado na Ariake Arena, em Tóquio, em 03/12/2025.", en: "Recorded at Ariake Arena, in Tokyo, on Dec 3, 2025." },
    tracks: [
      live("WE GO UP", "we-go-up"), live("SHEESH", "sheesh"), live("DRIP", "drip"), live("CLIK CLAK", "clik-clak"), live("Love, Maybe", "love-maybe"),
      live("Really Like You", "really-like-you"), live("WILD", "wild"), live("BILLIONAIRE", "billionaire"), live("PSYCHO", "psycho"), live("BATTER UP", "batter-up"),
      live("HOT SAUCE", "hot-sauce"), live("FOREVER", "forever"), live("SUPA DUPA LUV", "supa-dupa-luv"), live("Ghost", "ghost"), live("WE GO UP", "we-go-up"),
      live("BATTER UP (Remix)", "batter-up"), live("Love In My Heart", "love-in-my-heart"),
    ],
    editions: [
      { pt: "CD", en: "CD" },
      { pt: "Blu-ray, edição limitada e edição comum", en: "Blu-ray, limited and standard editions" },
    ],
    links: [], sources: [sony(586871), fandom("BABYMONSTER_%22Love_Monsters%22_Japan_Fan_Concert_2025")],
  },
  {
    slug: "choom", title: "춤 (CHOOM)", kind: "mini", market: "kr", date: "2026-05-04", accent: "choom", videoId: "x3eqqoZPV_E",
    label: { pt: "3º mini álbum", en: "3rd mini album" },
    about: { pt: "“Choom” quer dizer “dança” em coreano. O mini álbum dá nome à turnê mundial de 2026 e 2027.", en: "“Choom” means “dance” in Korean. The mini album gives its name to the 2026-27 world tour." },
    tracks: [
      { title: "MOON", songs: ["moon"], length: "2:46", spotifyId: "4ni36cZOQZldZGpHyLHFqX" },
      { title: "춤 (CHOOM)", songs: ["choom"], length: "2:58", isTitle: true, spotifyId: "4cox7ONwuCwUvfZ9fsGDVu" },
      { title: "I LIKE IT", songs: ["i-like-it"], length: "3:26", spotifyId: "7vKgGaEDN3shr8HBlCbIWg" },
      { title: "LOCKED IN", songs: ["locked-in"], length: "3:01", spotifyId: "1vvoCAUWVRBjCarEvB6Khd" },
    ],
    editions: [
      { pt: "CRIMSON, METALLIC e PRISM Ver.", en: "CRIMSON, METALLIC and PRISM Ver." },
      { pt: "JEWEL Ver., seis versões individuais", en: "JEWEL Ver., six member versions" },
      { pt: "PLUSH KEYRING Ver. (chaveiro de pelúcia), seis versões individuais", en: "PLUSH KEYRING Ver., six member versions" },
    ],
    links: [spotifyAlbum("1VmMG3mtIWHWm618Cwiku7"), appleMusic("%EC%B6%A4-choom-ep/1895588322")],
    sources: [yg(1656), sony(582307), wikipedia("Choom_(EP)"), namu],
  },
  {
    slug: "sugar-honey-ice-tea", title: "SUGAR HONEY ICE TEA", kind: "single", market: "kr", date: "2026-06-08", accent: "sugar-honey-ice-tea", videoId: "naoGk-Zjc1s",
    label: { pt: "Single digital", en: "Digital single" },
    about: { pt: "Saiu um mês depois do 춤 (CHOOM), para o verão coreano.", en: "It came out a month after 춤 (CHOOM), for the Korean summer." },
    tracks: [{ title: "SUGAR HONEY ICE TEA", songs: ["sugar-honey-ice-tea"], length: "2:58", isTitle: true, spotifyId: "16ck09A3j0tqvV6t3fW1DD" }],
    links: [spotifyTrack("16ck09A3j0tqvV6t3fW1DD"), appleMusic("sugar-honey-ice-tea-single/6774417988")], sources: [yg(1664), namu],
  },
  {
    slug: "deserve", title: "DESERVE", kind: "single", market: "kr", date: "2026-10-23", accent: "deserve", videoId: "oC6brLXQe4I",
    label: { pt: "Single digital", en: "Digital single" },
    about: { pt: "Uma balada pop, lançada quatro meses depois de SUGAR HONEY ICE TEA.", en: "A pop ballad, released four months after SUGAR HONEY ICE TEA." },
    tracks: [{ title: "DESERVE", songs: ["deserve"], length: "3:09", isTitle: true, spotifyId: "7It5Iy4mnJWMhESt7qfipt" }],
    links: [spotifyTrack("7It5Iy4mnJWMhESt7qfipt"), appleMusic("deserve-single/6823611519")], sources: [yg(1672), fandom("Deserve_(BABYMONSTER)")],
  },
  {
    slug: "choom-in-japan", title: "WORLD TOUR [춤 (CHOOM)] IN JAPAN", kind: "live", market: "jp", date: "2026-12-23", accent: "choom",
    label: { pt: "Álbum ao vivo", en: "Live album" },
    about: { pt: "Gravado na Kyocera Dome Osaka, no fim da parte japonesa da turnê, em setembro de 2026.", en: "Recorded at Kyocera Dome Osaka, at the end of the tour's Japanese leg, in September 2026." },
    tracks: [
      live("WE GO UP", "we-go-up"), live("춤 (CHOOM)", "choom"), live("BATTER UP", "batter-up"), live("DRIP", "drip"), live("MOON", "moon"), live("CLIK CLAK", "clik-clak"),
      live("SHEESH", "sheesh"), live("PSYCHO", "psycho"), { title: "Ballad Medley (Stuck In The Middle / Love, Maybe / DREAM)", songs: ["stuck-in-the-middle", "love-maybe", "dream"] },
      live("LOCKED IN", "locked-in"), live("Really Like You", "really-like-you"), live("BILLIONAIRE", "billionaire"), live("FOREVER", "forever"), live("WILD", "wild"),
      live("I LIKE IT", "i-like-it"), live("HOT SAUCE", "hot-sauce"), live("SUGAR HONEY ICE TEA", "sugar-honey-ice-tea"),
      { ...live("SUPA DUPA LUV", "supa-dupa-luv"), block: ENCORE }, live("Ghost", "ghost"), live("Love In My Heart", "love-in-my-heart"),
      live("BATTER UP (Remix)", "batter-up"), live("SHEESH (Remix)", "sheesh"), live("SUGAR HONEY ICE TEA (Remix)", "sugar-honey-ice-tea"),
    ],
    editions: [
      { pt: "CD: 23 faixas", en: "CD: 23 tracks" },
      { pt: "Blu-ray, edição limitada em duas versões (BLACK e WHITE) e edição comum: 26 músicas, com um segundo bis", en: "Blu-ray, limited edition in two versions (BLACK and WHITE) and standard edition: 26 songs, with a second encore" },
    ],
    links: [], sources: [sony(588065)],
  },
];
