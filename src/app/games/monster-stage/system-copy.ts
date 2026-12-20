import type { Locale } from "@/lib/i18n/config";

/**
 * Texts for the system features owned by programming (sound and save export/import), kept out of
 * copy.ts so story and interface texts stay in their own files. Always PT and EN together.
 */

type SystemCopy = {
  sound: {
    on: string;
    off: string;
    toggle: string;
    volume: string;
    title: string;
  };
  save: {
    open: string;
    title: string;
    close: string;
    exportTitle: string;
    exportHint: string;
    copyCode: string;
    copied: string;
    copyFailed: string;
    download: string;
    importTitle: string;
    importHint: string;
    pastePlaceholder: string;
    importCode: string;
    importFile: string;
    confirmTitle: string;
    confirmText: (agency: string, day: number) => string;
    confirmYes: string;
    imported: string;
    errors: Record<"empty" | "format" | "corrupt" | "newer" | "invalid", string>;
  };
};

const pt: SystemCopy = {
  sound: {
    on: "Som ligado",
    off: "Som desligado",
    toggle: "Ligar ou desligar o som",
    volume: "Volume",
    title: "Som",
  },
  save: {
    open: "Salvar / carregar",
    title: "Salvar e carregar",
    close: "Fechar",
    exportTitle: "Exportar seu jogo",
    exportHint: "Guarde este código ou o arquivo para continuar em outro navegador ou aparelho.",
    copyCode: "Copiar código",
    copied: "Código copiado!",
    copyFailed: "Não deu para copiar. Selecione o código e copie à mão.",
    download: "Baixar arquivo .json",
    importTitle: "Importar um jogo",
    importHint: "Cole um código ou escolha um arquivo .json exportado do Monster Stage. O jogo atual será substituído.",
    pastePlaceholder: "Cole o código aqui (começa com MS1-)",
    importCode: "Carregar código",
    importFile: "Escolher arquivo .json",
    confirmTitle: "Substituir o jogo atual?",
    confirmText: (agency, day) => `O jogo atual será trocado pelo da agência ${agency || "sem nome"} (dia ${day + 1}). Exporte antes se quiser guardar o atual.`,
    confirmYes: "Carregar",
    imported: "Jogo carregado!",
    errors: {
      empty: "Cole um código ou escolha um arquivo primeiro.",
      format: "Isso não parece um save do Monster Stage.",
      corrupt: "O código está incompleto ou danificado.",
      newer: "Este save é de uma versão mais nova do jogo. Recarregue a página para pegar a versão atual e tente de novo.",
      invalid: "O save está com dados inválidos e não pode ser carregado.",
    },
  },
};

const en: SystemCopy = {
  sound: {
    on: "Sound on",
    off: "Sound off",
    toggle: "Turn sound on or off",
    volume: "Volume",
    title: "Sound",
  },
  save: {
    open: "Save / load",
    title: "Save and load",
    close: "Close",
    exportTitle: "Export your game",
    exportHint: "Keep this code or the file to continue on another browser or device.",
    copyCode: "Copy code",
    copied: "Code copied!",
    copyFailed: "Couldn't copy. Select the code and copy it by hand.",
    download: "Download .json file",
    importTitle: "Import a game",
    importHint: "Paste a code or pick a .json file exported from Monster Stage. Your current game will be replaced.",
    pastePlaceholder: "Paste the code here (starts with MS1-)",
    importCode: "Load code",
    importFile: "Choose .json file",
    confirmTitle: "Replace the current game?",
    confirmText: (agency, day) => `Your current game will be replaced by the one from ${agency || "an unnamed agency"} (day ${day + 1}). Export first if you want to keep it.`,
    confirmYes: "Load",
    imported: "Game loaded!",
    errors: {
      empty: "Paste a code or choose a file first.",
      format: "This doesn't look like a Monster Stage save.",
      corrupt: "The code is incomplete or damaged.",
      newer: "This save is from a newer version of the game. Reload the page to get the latest version and try again.",
      invalid: "The save has invalid data and can't be loaded.",
    },
  },
};

export const getSystemCopy = (locale: Locale): SystemCopy => (locale === "pt-BR" ? pt : en);
