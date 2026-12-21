import { CARD, emailPage, escape, FAINT, LINE, MUTED, SITE, solid, VIOLET } from "./email-layout.ts";
import { isMusicVideoPremiere, watchUrl, type OfficialVideo } from "./premieres.ts";

const when = (iso: string) => {
  const date = new Date(iso);
  const brt = date.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  const kst = date.toLocaleString("pt-BR", { timeZone: "Asia/Seoul", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  return `${brt} (Brasília) · ${kst} (Coreia)`;
};

const kindOf = (video: OfficialVideo) => video.previousPremiereAt ? "Horário mudou"
  : !video.premiereAt ? "Vídeo novo"
  : video.live ? "Ao vivo agendado"
  : isMusicVideoPremiere(video) ? "Estreia de MV agendada" : "Estreia agendada";

function card(video: OfficialVideo) {
  const link = watchUrl(video.videoId);
  return `<tr><td style="padding:0 0 10px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="${solid(CARD)}border:1px solid ${LINE};border-radius:14px">
      <tr><td style="padding:14px 16px">
        <div style="font-size:11px;font-weight:800;letter-spacing:1px;color:${video.premiereAt ? "#FCD34D" : "#A78BFA"}">${kindOf(video).toUpperCase()}</div>
        <div style="margin-top:4px;font-size:16px;line-height:1.35;font-weight:700;color:#FFFFFF">${escape(video.title)}</div>
        ${video.premiereAt ? `<div style="margin-top:4px;font-size:13px;line-height:1.5;color:#E9D5FF">${when(video.premiereAt)}</div>` : ""}
        ${video.previousPremiereAt ? `<div style="font-size:12px;line-height:1.5;color:${FAINT}">Antes: ${when(video.previousPremiereAt)}. Corrija o evento na Agenda.</div>` : ""}
        <div style="margin-top:8px;font-size:13px"><a href="${link}" style="color:#C4B5FD;font-weight:700">Ver no YouTube</a></div>
      </td></tr>
    </table>
  </td></tr>`;
}

/** E-mail sent as soon as the group's own channel has something new. */
export function renderOfficialAlert(videos: OfficialVideo[], draftSaved: boolean) {
  const [first] = [...videos].sort((a, b) => Number(Boolean(b.premiereAt)) - Number(Boolean(a.premiereAt)));
  const more = videos.length - 1;
  const subject = `${kindOf(first)} no canal oficial: ${first.title.slice(0, 90)}${more ? ` (+${more})` : ""}`;
  const button = (href: string, label: string) =>
    `<a href="${href}" style="display:inline-block;background-color:${VIOLET};color:#FFFFFF;padding:12px 20px;margin:0 8px 8px 0;border-radius:999px;font-size:14px;font-weight:800;text-decoration:none">${label}</a>`;
  return {
    subject,
    html: emailPage({
      preheader: `${escape(first.title)}. Nada foi publicado sem você.`,
      label: "CANAL OFICIAL",
      heading: videos.length === 1 ? kindOf(first) : `${videos.length} novidades no canal oficial`,
      intro: draftSaved ? "A estreia já entrou na Agenda como rascunho, com o horário do YouTube. Nada foi publicado sem você." : "Nada foi publicado sem você.",
      body: `${videos.map(card).join("")}
      <tr><td style="padding:12px 0 18px">${button(`${SITE}/admin/review?tab=videos`, "Revisar o vídeo →")}${draftSaved ? button(`${SITE}/admin/review?tab=agenda`, "Revisar o evento →") : ""}</td></tr>
      <tr><td style="padding:0 0 18px;font-size:12px;line-height:1.5;color:${MUTED}">Shorts não geram este aviso; eles esperam no fim da Revisão.</td></tr>
`,
      footer: "Você recebe este e-mail porque é admin do Monster Archive. Ele chega até 1 hora depois de o canal oficial publicar ou agendar um vídeo.",
    }),
  };
}
